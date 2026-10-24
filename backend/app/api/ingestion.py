"""Private, bounded in-process ingestion. State expires on server restart."""
import secrets
from datetime import datetime, timezone
from hashlib import sha256
from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, Response
from itsdangerous import URLSafeTimedSerializer, BadSignature
from app.ingestion.pdf import MAX_BYTES, normalize_pdf
from app.models.contracts import Job

router = APIRouter()
signer = URLSafeTimedSerializer(secrets.token_hex(32))
jobs = {}
documents = {}

def owner(request):
    try:
        return signer.loads(request.cookies.get('ff_session', ''), max_age=86400)
    except BadSignature:
        raise HTTPException(404)

def origin_check(request):
    allowed = {'http://localhost:5173', 'http://127.0.0.1:5173', str(request.base_url).rstrip('/')}
    if request.headers.get('origin') not in allowed:
        raise HTTPException(403)

@router.post('/api/session')
def session(request: Request, response: Response):
    origin_check(request)
    token = signer.dumps(secrets.token_hex(32))
    response.set_cookie('ff_session', token, httponly=True, secure=True, samesite='strict', max_age=86400)
    response.headers['Cache-Control'] = 'no-store'
    return {'expires_in': 86400}

def process(key, data):
    entry = jobs[key]
    job = entry['job']
    job.state, job.stage, job.started_at = 'running', 'extraction', datetime.now(timezone.utc)
    try:
        if isinstance(data, str):
            from app.ingestion.research import retrieve
            job.stage = 'retrieval'
            doc = retrieve(data)
        else:
            doc = normalize_pdf(data)
        job.stage = 'validation'
        documents[(entry['owner'], doc.id)] = doc
        job.result_id, job.state, job.stage = doc.id, 'succeeded', 'complete'
    except ValueError as exc:
        from app.models.contracts import ErrorDetail
        job.state, job.stage = 'failed', 'failed'
        known = {'pdf_too_large', 'invalid_pdf', 'encrypted_pdf', 'page_limit', 'text_limit', 'scanned_or_empty_pdf', 'unsafe_source', 'source_too_large', 'invalid_source', 'paper_not_found'}
        job.error = ErrorDetail(code=str(exc) if str(exc) in known else 'invalid_document', message='Ingestion failed. Check the source or supply an unencrypted text PDF within documented limits.')
    except Exception:
        from app.models.contracts import ErrorDetail
        job.state, job.stage = 'failed', 'failed'
        job.error = ErrorDetail(code='processing_failed', message='PDF processing failed.')
    job.completed_at = datetime.now(timezone.utc)

@router.post('/api/documents/upload', response_model=Job, status_code=202)
async def upload(request: Request, tasks: BackgroundTasks):
    origin_check(request)
    user = owner(request)
    # Bound the entire multipart body before parsing or spooling it.
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > MAX_BYTES + 65536:
            raise HTTPException(413)
    request._body = bytes(body)
    async with request.form(max_files=1, max_fields=0) as form:
        file = form.get('file')
        if not file or not hasattr(file, 'read') or file.content_type != 'application/pdf':
            raise HTTPException(415)
        data = await file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413)
    if not data.startswith(b'%PDF-'):
        raise HTTPException(415)
    key = sha256((user + sha256(data).hexdigest()).encode()).hexdigest()
    if key in jobs and jobs[key]['job'].state != 'failed':
        return jobs[key]['job']
    if len(jobs) >= 100 or sum(e['owner'] == user for e in jobs.values()) >= 10:
        raise HTTPException(429)
    job = Job(job_id=key, input_type='pdf', input_reference='Private PDF upload', state='queued', stage='queued',
              created_at=datetime.now(timezone.utc), started_at=None, completed_at=None, error=None, result_id=None)
    jobs[key] = {'owner': user, 'job': job}
    tasks.add_task(process, key, data)
    return job.model_copy(deep=True)

@router.get('/api/jobs/{job_id}', response_model=Job)
def get_job(job_id: str, request: Request, response: Response):
    user = owner(request)
    entry = jobs.get(job_id)
    if not entry or entry['owner'] != user:
        raise HTTPException(404)
    response.headers['Cache-Control'] = 'no-store'
    return entry['job']

from app.models.contracts import GenerateRequest, SearchResponse
from fastapi import Query

@router.post('/api/topics/generate', response_model=Job, status_code=202)
def ingest_topic(body: GenerateRequest, request: Request, tasks: BackgroundTasks):
    origin_check(request)
    user = owner(request)
    topic = ' '.join(body.topic.split()).casefold()
    if len(topic) < 2:
        raise HTTPException(422)
    key = sha256((user + ':' + topic).encode()).hexdigest()
    if key in jobs and jobs[key]['job'].state != 'failed':
        return jobs[key]['job']
    if len(jobs) >= 100 or sum(e['owner'] == user for e in jobs.values()) >= 10:
        raise HTTPException(429)
    job = Job(job_id=key, input_type='topic', input_reference=topic, state='queued', stage='queued', created_at=datetime.now(timezone.utc), started_at=None, completed_at=None, error=None, result_id=None)
    jobs[key] = {'owner': user, 'job': job}
    tasks.add_task(process, key, topic)
    return job.model_copy(deep=True)

@router.get('/api/topics/search', response_model=SearchResponse)
def search(request: Request, q: str = Query(min_length=2, max_length=200), limit: int = Query(20, ge=1, le=50), offset: int = Query(0, ge=0)):
    query = ' '.join(q.split()).casefold()
    if len(query) < 2:
        raise HTTPException(422)
    def rank(p):
        return 2 if query in p.headline.casefold() or any(query in t for t in p.topic_ids) else int(query in p.summary.casefold())
    matches = sorted((p for p in request.app.state.posts if rank(p)), key=lambda p: (-rank(p), p.id))
    return dict(query=query, items=matches[offset:offset+limit], total=len(matches), limit=limit, offset=offset, next_offset=offset+limit if offset+limit < len(matches) else None)
