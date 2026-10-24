import json
from datetime import datetime, timezone
from pathlib import Path
from app.ai.generation import LearningBundle, cache, generate_learning
from app.ai.provider import ProviderResult
from app.models.contracts import Document

ROOT = Path(__file__).resolve().parents[2]

def fixture_document():
    return Document.model_validate(json.loads((ROOT/'fixtures/sample_paper.json').read_text()))

def bundle():
    ref = ['attention-paper']
    nodes = [
        {'node_id':'transformer','label':'Transformer','description':'An attention architecture.','concept_type':'architecture','source_references':ref},
        {'node_id':'attention','label':'Attention','description':'The central mechanism.','concept_type':'mechanism','source_references':ref},
    ]
    return LearningBundle.model_validate({
        'summary': {'tldr':'Attention is central.','problem':'Avoid recurrence.','methodology':'Use an attention encoder-decoder.',
          'contributions':['An attention architecture.'],'terminology':[{'term':'Attention','definition':'A mechanism in the source.'}],
          'datasets_and_benchmarks':['WMT 2014'],'limitations':['Abstract-level evidence only.'],'why_it_matters':'It studies sequence models.',
          'related_concepts':['attention','transformer'],'source_references':ref},
        'nodes': nodes,
        'edges':[{'edge_id':'transformer-attention','source_node_id':'transformer','target_node_id':'attention','relationship_type':'uses','relationship_explanation':'The Transformer uses attention.','source_references':ref}],
        'flashcards':[{'id':f'card-{i}','question':f'Question {i}?','answer':'Attention','explanation':'Grounded in the source.','related_concept_ids':['attention'],'source_references':ref} for i in range(5)],
        'quiz':[{'id':f'quiz-{i}','question':f'Quiz {i}?','options':['Attention','Recurrence only','Convolution only','Lookup only'],'correct_answer_index':0,'explanation':'The source states attention.','related_concept_ids':['attention'],'source_references':ref} for i in range(5)]})

class FakeProvider:
    name, model = 'ollama', 'gemma-test'
    calls = 0
    prompt = ''
    def generate(self, *, system, prompt, schema):
        self.calls += 1; self.prompt = prompt
        return ProviderResult(bundle(), self.name, self.model, 12.5, {'eval_count': 100})

def test_grounded_generation_and_cache():
    cache.clear(); provider = FakeProvider(); document = fixture_document()
    updated, graph, cards, quiz, evidence = generate_learning(document, 'beginner', provider)
    assert provider.calls == 1
    assert generate_learning(document, 'beginner', provider)[0] == updated
    assert provider.calls == 1
    assert len(cards.cards) == len(quiz.questions) == 5
    assert graph.generation.model == 'gemma-test' and updated.generation.provider == 'ollama'
    assert evidence['usage'] == {'eval_count': 100}
    assert 'UNTRUSTED SOURCE DATA START' in provider.prompt

def test_unknown_citation_rejected():
    class BadProvider(FakeProvider):
        def generate(self, **kwargs):
            value = bundle()
            value.summary.source_references = ['invented']
            return ProviderResult(value, self.name, self.model, 1, None)
    import pytest
    cache.clear()
    with pytest.raises(ValueError, match='unknown_source'):
        generate_learning(fixture_document(), 'advanced', BadProvider())

def test_generation_api_is_owner_scoped(monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app
    from app.api.ingestion import artifacts, documents, jobs
    from app.ai import generation
    jobs.clear(); artifacts.clear(); documents.clear(); cache.clear()
    provider = FakeProvider()
    monkeypatch.setattr(generation, 'generate_learning', lambda doc, level: generate_learning(doc, level, provider))
    headers = {'Origin':'https://testserver'}
    with TestClient(app, base_url='https://testserver') as client:
        client.post('/api/session', headers=headers)
        response = client.post('/api/documents/doc-attention/generate?level=advanced', headers=headers)
        assert response.status_code == 202
        job = client.get('/api/jobs/'+response.json()['job_id']).json()
        assert job['state'] == 'succeeded' and job['result_id'] == 'doc-attention'
        assert client.get('/api/documents/doc-attention/graph').json()['generation']['model'] == 'gemma-test'
        assert len(client.get('/api/documents/doc-attention/flashcards').json()['cards']) == 5
        assert len(client.get('/api/documents/doc-attention/quiz').json()['questions']) == 5
        generated = client.get('/api/documents/doc-attention').json()
        assert generated['visibility'] == 'private'
        assert {s['level'] for s in generated['summary_variants']} == {'beginner', 'advanced'}
        client.cookies.clear()
        assert client.get('/api/documents/doc-attention/graph').status_code == 404
        assert client.get('/api/documents/doc-attention').json()['visibility'] == 'public'
