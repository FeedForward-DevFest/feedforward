import copy
import json
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from jsonschema import Draft202012Validator, FormatChecker
from pydantic import ValidationError
from app.main import app
from app.models.contracts import Document, Post, Graph, Quiz, Flashcards, Job
from app.services.feed import get_feed, load_posts

ROOT = Path(__file__).resolve().parents[2]
def fixture(name):
    return json.loads((ROOT / 'fixtures' / name).read_text())

def validate_schema(name, value):
    schema = json.loads((ROOT / 'contracts' / f'{name}.schema.json').read_text())
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema, format_checker=FormatChecker()).validate(value)

@pytest.fixture
def client():
    with TestClient(app) as client:
        yield client

@pytest.mark.parametrize('path', ['/health', '/api/health'])
def test_health(client, path):
    response = client.get(path)
    assert response.status_code == 200
    assert response.json()['data_mode'] == 'fixtures'
    assert response.headers['x-request-id']
    validate_schema('health', response.json())

@pytest.mark.parametrize('mode', ['latest', 'timeless'])
def test_feed(client, mode):
    response = client.get('/api/feed', params={'mode':mode})
    assert response.status_code == 200
    validate_schema('feed', response.json())
    assert response.json()['items']
    assert all(p['mode'] == mode for p in response.json()['items'])
    assert all(p['generation']['provider'] == 'manual' for p in response.json()['items'])

def test_feed_pagination_and_filter(client):
    assert client.get('/api/feed?topic=language-models').json()['total'] == 1
    assert client.get('/api/feed?topic=mathematics').json()['items'] == []
    assert client.get('/api/feed?offset=999').json()['items'] == []
    posts = load_posts()
    sample = next(p for p in posts if p.mode == 'latest')
    # A second same-mode item exercises next_offset across page boundaries.
    second = sample.model_copy(update={'id':'post-second'})
    page1 = get_feed([sample, second], 'latest', None, 1, 0)
    page2 = get_feed([sample, second], 'latest', None, 1, page1.next_offset)
    assert page1.total == 2 and page1.next_offset == 1
    assert page2.items[0].id == 'post-second' and page2.next_offset is None

@pytest.mark.parametrize('query', ['mode=unknown', 'limit=0', 'limit=51', 'offset=-1', 'limit=hello', 'topic=bad%20topic'])
def test_invalid_feed_parameters(client, query):
    response = client.get('/api/feed?' + query)
    assert response.status_code == 422
    assert response.json()['error']['code'] == 'invalid_request'
    assert response.json()['request_id'] == response.headers['x-request-id']
    validate_schema('error', response.json())

def test_future_routes_are_not_advertised(client):
    paths = client.get('/openapi.json').json()['paths']
    assert set(paths) == {'/health', '/api/health', '/api/feed', '/api/source-catalog', '/api/source-previews', '/api/documents/{document_id}', '/api/session', '/api/jobs/{job_id}', '/api/documents/upload', '/api/topics/search', '/api/topics/generate', '/api/documents/{document_id}/generate', '/api/documents/{document_id}/graph', '/api/documents/{document_id}/flashcards', '/api/documents/{document_id}/quiz', '/api/chat', '/api/documents/{document_id}/related', '/api/admin/metrics'}
    assert paths['/api/feed']['get']['responses']['422']['content']['application/json']['schema']['$ref'].endswith('/ErrorResponse')
    for path in ['/api/documents/missing', '/api/jobs/job-example']:
        response = client.get(path)
        assert response.status_code == 404
        validate_schema('error', response.json())
    assert client.post('/api/chat', json={}).status_code == 422

def test_cors_is_explicit(client):
    assert client.get('/health', headers={'origin':'http://localhost:5173'}).headers['access-control-allow-origin'] == 'http://localhost:5173'
    assert 'access-control-allow-origin' not in client.get('/health', headers={'origin':'https://untrusted.example'}).headers

@pytest.mark.parametrize('name,schema,model', [('sample_paper.json','document',Document), ('sample_graph.json','graph',Graph), ('sample_quiz.json','quiz',Quiz), ('sample_flashcards.json','flashcards',Flashcards), ('sample_job.json','job',Job)])
def test_fixtures_match_contracts(name, schema, model):
    data = fixture(name)
    model.model_validate(data)
    validate_schema(schema, data)

def test_fixture_cross_references():
    documents = [Document.model_validate(fixture('sample_paper.json'))] + [Document.model_validate(d) for d in fixture('sample_additional_documents.json')]
    docs = {d.id: d for d in documents}
    assert len(docs) == len(documents)
    posts = load_posts()
    assert len({p.id for p in posts}) == len(posts)
    for p in posts:
        validate_schema('post', p.model_dump(mode='json'))
        assert p.document_id in docs and docs[p.document_id].visibility == 'public'
        assert set(p.source_ids) <= {s.source_id for s in docs[p.document_id].source_references}
    graph = Graph.model_validate(fixture('sample_graph.json'))
    assert graph.document_id in docs
    node_ids = {n.node_id for n in graph.nodes}
    for file, key in [('sample_quiz.json','questions'), ('sample_flashcards.json','cards')]:
        data = fixture(file)
        assert data['document_id'] == graph.document_id
        for item in data[key]:
            assert set(item['related_concept_ids']) <= node_ids

@pytest.mark.parametrize('mutation', ['dangling_edge','duplicate_node','unknown_source','duplicate_edge'])
def test_invalid_graph_rejected(mutation):
    data = fixture('sample_graph.json')
    if mutation == 'dangling_edge': data['edges'][0]['target_node_id'] = 'missing'
    elif mutation == 'duplicate_node': data['nodes'].append(copy.deepcopy(data['nodes'][0]))
    elif mutation == 'duplicate_edge': data['edges'].append(copy.deepcopy(data['edges'][0]))
    else: data['nodes'][0]['source_references'] = ['missing-source']
    with pytest.raises(ValidationError): Graph.model_validate(data)

@pytest.mark.parametrize('mutation', ['bad_index','three_options','duplicate_options','unknown_source'])
def test_invalid_quiz_rejected(mutation):
    data = fixture('sample_quiz.json')
    question = data['questions'][0]
    if mutation == 'bad_index': question['correct_answer_index'] = 4
    elif mutation == 'three_options': question['options'].pop()
    elif mutation == 'duplicate_options': question['options'][1] = question['options'][0]
    else: question['source_references'] = ['missing-source']
    with pytest.raises(ValidationError): Quiz.model_validate(data)

@pytest.mark.parametrize('mutation', ['incomplete_success','queued_result','reversed_dates','naive_date'])
def test_invalid_job_rejected(mutation):
    data = fixture('sample_job.json')
    if mutation == 'incomplete_success': data['state'] = 'succeeded'
    elif mutation == 'queued_result': data['result_id'] = 'doc-attention'
    elif mutation == 'naive_date': data['created_at'] = '2026-10-24T18:00:00'
    else: data.update(state='running', stage='generation', started_at='2026-10-23T18:00:00Z')
    with pytest.raises(ValidationError): Job.model_validate(data)

@pytest.mark.parametrize('state', ['running','succeeded','failed'])
def test_valid_job_lifecycle(state):
    data = fixture('sample_job.json')
    data.update(state=state, stage={'running':'generation','succeeded':'complete','failed':'failed'}[state], started_at='2026-10-24T18:01:00Z')
    if state != 'running': data['completed_at'] = '2026-10-24T18:02:00Z'
    if state == 'succeeded': data['result_id'] = 'doc-attention'
    if state == 'failed': data['error'] = {'code':'generation_failed', 'message':'Provider unavailable'}
    Job.model_validate(data)
    validate_schema('job', data)

def test_timeless_requires_relevance():
    post = next(p for p in fixture('sample_posts.json') if p['mode'] == 'timeless')
    post['learning_content']['enduring_relevance'] = None
    with pytest.raises(ValidationError): Post.model_validate(post)

def test_all_schema_files_are_valid():
    for path in (ROOT/'contracts').glob('*.schema.json'):
        if path.name.startswith('._'):  # macOS metadata sidecars on external volumes
            continue
        Draft202012Validator.check_schema(json.loads(path.read_text()))

def test_planned_openapi_references_and_scope():
    spec = json.loads((ROOT/'contracts'/'openapi.planned.json').read_text())
    def walk(value):
        if isinstance(value, dict):
            if '$ref' in value:
                assert value['$ref'].startswith('#/')
                target = spec
                for key in value['$ref'][2:].split('/'): target = target[key]
            for v in value.values(): walk(v)
        elif isinstance(value, list):
            for v in value: walk(v)
    walk(spec)
    assert spec['paths']['/api/admin/metrics']['get']['security'] == [{'adminBearer':[]}]
    assert sum(op['x-implemented'] for methods in spec['paths'].values() for op in methods.values()) == 17

def test_every_feed_post_opens_public_reader(client):
    assert len(load_posts()) >= 9
    domains = set()
    for mode in ['latest', 'timeless']:
        posts = client.get('/api/feed', params={'mode': mode}).json()['items']
        assert len(posts) >= 3
        for post in posts:
            response = client.get('/api/documents/' + post['document_id'])
            assert response.status_code == 200
            validate_schema('document', response.json())
            assert response.json()['sections']
            domains.update(s['url'].split('/')[2] for s in post['sources'])
    assert len(domains) >= 5

def test_private_document_never_disclosed(client):
    original = client.app.state.documents['doc-attention']
    client.app.state.documents['doc-attention'] = original.model_copy(update={'visibility': 'private'})
    response = client.get('/api/documents/doc-attention')
    assert response.status_code == 404
    assert response.json()['error'] == {'code': 'not_found', 'message': 'Route not found'}
    assert original.title not in response.text

def test_invalid_document_id(client):
    assert client.get('/api/documents/BAD!').status_code == 422
