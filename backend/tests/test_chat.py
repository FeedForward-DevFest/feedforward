import json
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.ai.chat import Answer, answer_question
from app.ai.provider import ProviderResult
from app.models.contracts import Document, Graph
from app.api import chat as api
from app.api.ingestion import documents, optional_owner

ROOT = Path(__file__).resolve().parents[2]
def paper():
    return Document.model_validate_json((ROOT/'fixtures/sample_paper.json').read_text())

class Fake:
    def generate(self, *, system, prompt, schema):
        self.context = json.loads(prompt)
        section = self.context['source_excerpts'][0]
        value = Answer(answer='The Transformer replaces recurrence with attention.', evidence_status='supported', evidence=[dict(section_id=section['section_id'], source_id=section['source_references'][0], quote=section['text'])])
        return ProviderResult(value, 'ollama', 'test-gemma', 10, None)

def test_node_context_and_verified_quotes():
    provider = Fake()
    graph = Graph.model_validate_json((ROOT/'fixtures/sample_graph.json').read_text())
    result = answer_question(paper(), 'What is attention?', 'beginner', graph, 'attention', provider)
    assert {n['node_id'] for n in provider.context['graph_context']['nodes']} == {'attention', 'transformer'}
    assert provider.context['graph_context']['edges']
    assert 'Source excerpt' in result.answer
    assert result.source_references[0].source_id == 'attention-paper'
    assert result.generation.model == 'test-gemma'

@pytest.mark.parametrize('mutation', ['quote', 'source_id', 'section_id', 'no_evidence'])
def test_fabricated_evidence_rejected(mutation):
    class Bad(Fake):
        def generate(self, **kwargs):
            result = super().generate(**kwargs)
            if mutation == 'no_evidence': result.value.evidence = []
            else: setattr(result.value.evidence[0], mutation, 'fabricated')
            return result
    with pytest.raises(ValueError): answer_question(paper(), 'Explain', 'beginner', provider=Bad())

def test_insufficient_and_bounded_context():
    class Insufficient(Fake):
        def generate(self, **kwargs):
            self.context = json.loads(kwargs['prompt'])
            return ProviderResult(Answer(answer='The excerpts do not establish that.', evidence_status='insufficient', evidence=[]), 'ollama', 'test-gemma', 1, None)
    provider = Insufficient()
    doc = paper()
    doc.sections = [doc.sections[0].model_copy(update={'section_id':f'section-{i}', 'text':'Untrusted source ' * 1000}) for i in range(20)]
    result = answer_question(doc, 'Unknown?', 'advanced', provider=provider)
    assert result.evidence_status == 'insufficient' and not result.source_references
    assert sum(len(s['text']) for s in provider.context['source_excerpts']) <= 16000

def test_chat_auth_validation_failure_and_rate(monkeypatch):
    api.requests.clear(); documents.clear()
    called = []
    def answer(doc, *args):
        called.append(doc.id)
        return answer_question(doc, 'Explain', 'beginner', provider=Fake())
    monkeypatch.setattr(api, 'answer_question', answer)
    headers = {'Origin':'https://testserver'}
    payload = {'document_id':'doc-attention', 'question':'Explain attention', 'selected_node_id':'attention'}
    with TestClient(app, base_url='https://testserver') as client:
        assert client.post('/api/chat', json=payload, headers=headers).status_code == 404
        client.post('/api/session', headers=headers)
        token = client.cookies.get('ff_session')
        from app.api.ingestion import signer
        user = signer.loads(token)
        client.post('/api/session', headers=headers)
        assert signer.loads(client.cookies.get('ff_session')) == user
        assert client.post('/api/chat', json=payload).status_code == 403
        assert client.post('/api/chat', json={**payload, 'selected_node_id':'missing'}, headers=headers).status_code == 422
        assert client.post('/api/chat', json={**payload, 'question':'   '}, headers=headers).status_code == 422
        assert client.post('/api/chat', json={**payload, 'context':'injected'}, headers=headers).status_code == 422
        documents[('other-owner', 'private-doc')] = paper().model_copy(update={'id':'private-doc', 'visibility':'private'})
        assert client.post('/api/chat', json={**payload, 'document_id':'private-doc'}, headers=headers).status_code == 404
        assert not called
        response = client.post('/api/chat', json=payload, headers=headers)
        assert response.status_code == 200 and response.headers['Cache-Control'] == 'no-store'
        documents[(user, 'private-doc')] = paper().model_copy(update={'id':'private-doc', 'visibility':'private'})
        assert client.post('/api/chat', json={**payload, 'document_id':'private-doc', 'selected_node_id':None}, headers=headers).status_code == 200
        def failed(*args): raise RuntimeError('private internals')
        monkeypatch.setattr(api, 'answer_question', failed)
        response = client.post('/api/chat', json=payload, headers=headers)
        assert response.status_code == 503 and 'private internals' not in response.text
        from time import monotonic
        api.requests[user] = (monotonic(), 10)
        assert client.post('/api/chat', json=payload, headers=headers).status_code == 429
