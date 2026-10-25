"""Source catalog handoff and deny-by-default operational metrics."""
import ipaddress
import os
import secrets
from hashlib import sha256
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.api.ingestion import documents, optional_owner
from app.ingestion.keywords import extract_keywords
from app.models.contracts import MetricsResponse, RelatedResponse
from app.observability.metrics import metrics

router = APIRouter()
bearer = HTTPBearer(auto_error=False)


def public_source_url(url):
    """Only export real web source links; uploaded-PDF placeholders stay private."""
    parsed = urlsplit(str(url))
    host = (parsed.hostname or '').lower()
    if parsed.scheme != 'https' or parsed.username or parsed.password or not host:
        return False
    if host == 'localhost' or host.endswith(('.invalid', '.localhost', '.local')) or '.' not in host:
        return False
    try:
        return ipaddress.ip_address(host).is_global
    except ValueError:
        return True


@router.get('/api/documents/{document_id}/related', response_model=RelatedResponse)
def related(document_id: str, request: Request, response: Response):
    user = optional_owner(request)
    doc = documents.get((user, document_id)) if user else None
    if doc is None:
        doc = request.app.state.documents.get(document_id)
        if doc is None or doc.visibility != 'public':
            raise HTTPException(404)
    response.headers['Cache-Control'] = 'no-store'
    # Reuse catalog provenance, never model-invented URLs or implicit web retrieval.
    items, seen = [], set()
    for source in doc.source_references:
        url = str(source.url)
        if url in seen or not public_source_url(url):
            continue
        seen.add(url)
        items.append(dict(id='resource-' + sha256(url.encode()).hexdigest()[:20],
                          title=source.title, url=url, kind='article',
                          source='Document source catalog · ' + source.locator))
    # Suggest only already-curated public posts. The private document's text and
    # keywords never enter the shared feed or another session's result.
    query_terms = set(doc.keywords or extract_keywords(doc.title, doc.sections))
    ranked = []
    for post in request.app.state.posts:
        if post.document_id == doc.id:
            continue
        candidate = request.app.state.documents[post.document_id]
        terms = set(candidate.keywords or extract_keywords(candidate.title, candidate.sections))
        overlap = query_terms & terms
        if overlap:
            ranked.append((len(overlap), post, sorted(overlap)))
    ranked.sort(key=lambda row: (-row[0], row[1].id))
    for _, post, shared in ranked[:4]:
        source = post.sources[0]
        url = str(source.url)
        if url in seen or not public_source_url(url):
            continue
        seen.add(url)
        items.append(dict(id='resource-' + sha256(url.encode()).hexdigest()[:20],
                          title=post.headline, url=url, kind='article',
                          source='Suggested from shared keywords: ' + ', '.join(shared[:3])))
    return RelatedResponse(document_id=doc.id, items=items)


def require_admin(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    expected = os.getenv('ADMIN_METRICS_TOKEN', '')
    if len(expected) < 32:
        raise HTTPException(503, detail='Admin metrics are not configured.')
    if credentials is None or not secrets.compare_digest(credentials.credentials.encode(), expected.encode()):
        raise HTTPException(401, headers={'WWW-Authenticate': 'Bearer'})


@router.get('/api/admin/metrics', response_model=MetricsResponse, dependencies=[Depends(require_admin)])
def admin_metrics(response: Response):
    response.headers['Cache-Control'] = 'no-store'
    return metrics.snapshot()
