from typing import Annotated
from fastapi import APIRouter, HTTPException, Path, Query, Request
from app.models.contracts import Document, FeedResponse, HealthResponse, Mode
from app.services.feed import get_feed

router = APIRouter()

@router.get("/health", response_model=HealthResponse, tags=["health"])
@router.get("/api/health", response_model=HealthResponse, tags=["health"])
def health():
    return HealthResponse(status="ok", service="feedforward-api", version="0.1.0", data_mode="fixtures")

@router.get("/api/feed", response_model=FeedResponse, tags=["feed"])
def feed(request: Request, mode: Mode = "latest",
         topic: Annotated[str | None, Query(pattern=r"^[a-z0-9][a-z0-9_-]{0,79}$")] = None,
         limit: Annotated[int, Query(ge=1, le=50)] = 20,
         offset: Annotated[int, Query(ge=0)] = 0):
    return get_feed(request.app.state.posts, mode, topic, limit, offset)

@router.get('/api/documents/{document_id}', response_model=Document, tags=['documents'])
def document(request: Request, document_id: Annotated[str, Path(pattern=r'^[a-z0-9][a-z0-9_-]{0,79}$')]):
    from app.api.ingestion import documents, optional_owner
    user = optional_owner(request)
    owned_item = documents.get((user, document_id)) if user else None
    item = owned_item
    if item is None:
        item = request.app.state.documents.get(document_id)
    if item is None:
        raise HTTPException(status_code=404)
    if item.visibility == 'private' and owned_item is not None:
        from fastapi.responses import JSONResponse
        return JSONResponse(item.model_dump(mode='json'), headers={'Cache-Control': 'no-store'})
    if item.visibility != 'public':
        raise HTTPException(status_code=404)
    return item
