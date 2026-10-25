"""M6 flow with the actual API and provider adapter; only external inference is mocked."""
from json import loads, dumps
import httpx
import pymupdf
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.api import ingestion
from app.ai import generation
from app.ai.provider import NavigatorProvider
from app.observability.metrics import metrics
from test_generation import bundle


@pytest.fixture(autouse=True)
def reset(monkeypatch):
    ingestion.jobs.clear(); ingestion.documents.clear(); ingestion.artifacts.clear()
    generation.cache.clear(); metrics.reset()
    monkeypatch.setenv('ADMIN_METRICS_TOKEN', 'test-only-admin-token-' + 'a' * 32)
    monkeypatch.setenv('AI_PROVIDER', 'navigator')
    monkeypatch.setenv('NAVIGATOR_TOOLKIT_API_KEY', 'test-only-provider-key')


def auth():
    return {'Authorization': 'Bearer test-only-admin-token-' + 'a' * 32}


def mock_inference(url, *, json: dict, headers, timeout):
    assert url == 'https://api.ai.it.ufl.edu/v1/chat/completions'
    assert headers['Authorization'] == 'Bearer test-only-provider-key'
    assert json['model'] == 'gemma-4-31b-it'
    prompt = json['messages'][1]['content']
    if 'UNTRUSTED SOURCE DATA START' in prompt:
        value = bundle().model_dump_json().replace('attention-paper', 'source-pdf')
    else:
        context = loads(prompt)
        section = context['source_excerpts'][0]
        value = dumps({'answer': 'The source describes attention.', 'evidence_status': 'supported',
                 'evidence': [{'section_id': section['section_id'], 'source_id': section['source_references'][0], 'quote': section['text'][:30]}]})
    return httpx.Response(200, request=httpx.Request('POST', url), json={
        'choices': [{'finish_reason': 'stop', 'message': {'content': value}}],
        'usage': {'prompt_tokens': 10, 'completion_tokens': 20, 'total_tokens': 30}})


def test_upload_generate_read_chat_revision_metrics(monkeypatch):
    monkeypatch.setattr(httpx, 'post', mock_inference)
    origin = {'Origin': 'https://testserver'}
    with TestClient(app, base_url='https://testserver') as client:
        client.post('/api/session', headers=origin)
        with pymupdf.open() as pdf:
            pdf.new_page().insert_text((72, 72), 'Attention connects representations. The Transformer uses attention.')
            content = pdf.tobytes()
        response = client.post('/api/documents/upload', headers=origin, files={'file': ('paper.pdf', content, 'application/pdf')})
        assert response.status_code == 202
        job = client.get('/api/jobs/' + response.json()['job_id']).json()
        assert job['state'] == 'succeeded'
        doc = job['result_id']
        extracted = client.get(f'/api/documents/{doc}').json()
        assert {'attention', 'transformer'} <= set(extracted['keywords'])
        related = client.get(f'/api/documents/{doc}/related').json()['items']
        assert any(r['url'] == 'https://arxiv.org/abs/1706.03762' for r in related)
        assert all('example.invalid' not in r['url'] for r in related)
        response = client.post(f'/api/documents/{doc}/generate', headers=origin)
        job_id = response.json()['job_id']
        assert client.get('/api/jobs/' + job_id).json()['state'] == 'succeeded'
        assert client.get(f'/api/documents/{doc}').json()['generation']['provider'] == 'navigator'
        assert client.get(f'/api/documents/{doc}/graph').json()['generation']['model'] == 'gemma-4-31b-it'
        assert len(client.get(f'/api/documents/{doc}/flashcards').json()['cards']) == 5
        assert len(client.get(f'/api/documents/{doc}/quiz').json()['questions']) == 5
        answer = client.post('/api/chat', headers=origin, json={'document_id': doc, 'question': 'Explain attention', 'selected_node_id': 'attention'})
        assert answer.status_code == 200, answer.text
        assert answer.json()['evidence_status'] == 'supported'
        # Deduplicated requests must not inflate job or provider counters.
        client.post(f'/api/documents/{doc}/generate', headers=origin)
        client.get('/api/feed')
        result = client.get('/api/admin/metrics', headers=auth())
        assert result.headers['cache-control'] == 'no-store'
        data = result.json()
        assert data['processing_jobs'] == data['documents_processed'] == 2
        assert data['job_success_rate'] == 1
        assert data['average_generation_ms'] is not None
        assert data['average_feed_latency_ms'] is not None
        assert data['model_usage']['navigator/gemma-4-31b-it/total_tokens'] == 60
        assert doc not in result.text and 'test-only-provider-key' not in result.text
        client.cookies.clear()
        for path in [f'/api/documents/{doc}', f'/api/documents/{doc}/related', f'/api/documents/{doc}/graph', '/api/jobs/' + job_id]:
            assert client.get(path).status_code == 404


def test_metrics_auth_and_no_invented_measurements(monkeypatch):
    with TestClient(app) as client:
        assert client.get('/api/admin/metrics').status_code == 401
        assert client.get('/api/admin/metrics', headers={'Authorization': 'Bearer wrong'}).status_code == 401
        data = client.get('/api/admin/metrics', headers=auth()).json()
        assert data['processing_jobs'] == 0
        assert data['job_success_rate'] is None
        assert data['average_generation_ms'] is None
        assert data['average_feed_latency_ms'] is None
        assert data['model_usage'] is None
        monkeypatch.delenv('ADMIN_METRICS_TOKEN')
        assert client.get('/api/admin/metrics', headers=auth()).status_code == 503


def test_generation_failure_is_visible_and_counted(monkeypatch):
    monkeypatch.delenv('NAVIGATOR_TOOLKIT_API_KEY')
    with TestClient(app, base_url='https://testserver') as client:
        origin = {'Origin': 'https://testserver'}
        client.post('/api/session', headers=origin)
        response = client.post('/api/documents/doc-attention/generate', headers=origin)
        job = client.get('/api/jobs/' + response.json()['job_id']).json()
        assert job['state'] == 'failed'
        assert job['error']['code'] == 'navigator_not_configured'
        data = client.get('/api/admin/metrics', headers=auth()).json()
        assert data['failed_jobs'] == 1 and data['job_success_rate'] == 0
        assert data['model_usage'] is None
        assert client.get('/api/documents/doc-attention').json()['generation']['provider'] == 'manual'


def test_related_catalog_and_private_placeholder_filter():
    from app.api.integration import public_source_url
    for url in ['https://example.invalid/private-upload', 'http://arxiv.org/a', 'https://127.0.0.1/x', 'https://user:pass@example.com/a']:
        assert not public_source_url(url)
    with TestClient(app) as client:
        doc = client.get('/api/documents/doc-attention').json()
        resources = client.get('/api/documents/doc-attention/related').json()['items']
        assert resources
        assert {s['url'] for s in doc['source_references']} <= {r['url'] for r in resources}
        assert all(r['url'].startswith('https://') for r in resources)
        assert client.get('/api/documents/missing/related').status_code == 404


@pytest.mark.parametrize('base,secure', [('http://127.0.0.1', False), ('http://localhost', False), ('https://testserver', True), ('http://public.example', True)])
def test_session_cookie_transport(base, secure):
    with TestClient(app, base_url=base) as client:
        response = client.post('/api/session', headers={'Origin': base})
        assert ('; Secure' in response.headers['set-cookie']) == secure
        assert 'HttpOnly' in response.headers['set-cookie']


def test_configured_origin_preflight_and_write(monkeypatch):
    monkeypatch.setenv('CORS_ORIGINS', 'https://learning.example')
    with TestClient(app, base_url='https://testserver') as client:
        assert client.post('/api/session', headers={'Origin': 'https://learning.example'}).status_code == 200
        assert client.post('/api/session', headers={'Origin': 'https://evil.example'}).status_code == 403
        preflight = client.options('/api/session', headers={'Origin': 'http://localhost:5173', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'Content-Type'})
        assert preflight.status_code == 200
        assert preflight.headers['access-control-allow-credentials'] == 'true'


def test_navigator_invalid_json_rejected(monkeypatch):
    def invalid(url, **kwargs):
        return httpx.Response(200, request=httpx.Request('POST', url), json={'choices': [{'finish_reason': 'stop', 'message': {'content': 'not json'}}]})
    monkeypatch.setattr(httpx, 'post', invalid)
    with pytest.raises(RuntimeError, match='navigator_generation_failed'):
        NavigatorProvider().generate(system='test', prompt='test', schema=generation.LearningBundle)
    assert metrics.snapshot().model_usage is None
