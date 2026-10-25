"""Session-scoped chat with bounded concurrent model requests."""
from pathlib import Path
from threading import BoundedSemaphore, Lock
from time import monotonic
from fastapi import APIRouter, HTTPException, Request, Response
from app.api.ingestion import artifacts, documents, owner, origin_check
from app.ai.chat import answer_question
from app.models.contracts import ChatRequest, ChatResponse, Graph
from app.observability.metrics import metrics

router = APIRouter()
slots = BoundedSemaphore(2)
rate_lock = Lock()
requests = {}

@router.post('/api/chat', response_model=ChatResponse)
def chat(body: ChatRequest, request: Request, response: Response):
    origin_check(request)
    user = owner(request)
    doc = documents.get((user, body.document_id))
    if doc is None:
        doc = request.app.state.documents.get(body.document_id)
        if doc is None or doc.visibility != 'public':
            raise HTTPException(404)
    if not body.question.strip():
        raise HTTPException(422)
    graph = artifacts.get((user, doc.id), {}).get('graph')
    if graph is None and doc.visibility == 'public' and doc.id == 'doc-attention':
        graph = Graph.model_validate_json((Path(__file__).resolve().parents[3]/'fixtures/sample_graph.json').read_text())
    if body.selected_node_id and (graph is None or body.selected_node_id not in {n.node_id for n in graph.nodes}):
        raise HTTPException(422)
    with rate_lock:
        now = monotonic()
        for key in list(requests):
            if now - requests[key][0] >= 60:
                del requests[key]
        start, count = requests.get(user, (now, 0))
        if count >= 10 or (user not in requests and len(requests) >= 1024):
            raise HTTPException(429)
        requests[user] = (start, count + 1)
    if not slots.acquire(blocking=False):
        raise HTTPException(429)
    try:
        result = answer_question(doc, body.question.strip(), body.level, graph, body.selected_node_id)
    except RuntimeError:
        raise HTTPException(503) from None
    except ValueError:
        metrics.increment('validation_failures')
        raise HTTPException(502) from None
    finally:
        slots.release()
    response.headers['Cache-Control'] = 'no-store'
    return result
