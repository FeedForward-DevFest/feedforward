from typing import Annotated
from fastapi import APIRouter, Query, Request
from app.models.contracts import FeedResponse, HealthResponse, Mode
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
