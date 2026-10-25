import os
from contextlib import asynccontextmanager
from time import perf_counter
from uuid import uuid4
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException
from app.api.feed import router
from app.models.contracts import ErrorResponse
from app.observability.logging import log_event
from app.services.feed import load_posts, load_documents
from app.observability.metrics import metrics

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.posts = load_posts()  # Fail startup on corrupt fixtures; health then implies readiness.
    app.state.documents = load_documents()
    for post in app.state.posts:
        document = app.state.documents.get(post.document_id)
        if document is None or document.visibility != 'public':
            raise ValueError('Feed posts must resolve to public documents')
        if not set(post.source_ids).issubset({s.source_id for s in document.source_references}):
            raise ValueError('Feed citations must resolve to document sources')
    log_event("startup", data_mode="fixtures", posts_loaded=len(app.state.posts))
    yield

app = FastAPI(title="FeedForward API", version="0.1.0", lifespan=lifespan,
              responses={422: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
              description="Health, curated educational feed and public document reader. Planned routes: contracts/openapi.planned.json.")
app.add_middleware(CORSMiddleware, allow_origins=[s.strip() for s in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if s.strip()], allow_methods=["GET", "POST"], allow_headers=["Content-Type", "Authorization"], allow_credentials=True)
app.include_router(router)
from app.api.ingestion import router as ingestion_router
app.include_router(ingestion_router)
from app.api.chat import router as chat_router
app.include_router(chat_router)
from app.api.integration import router as integration_router
app.include_router(integration_router)
from app.api.discovery import router as discovery_router
app.include_router(discovery_router)

def error_response(request: Request, status: int, code: str, message: str):
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message}, "request_id": getattr(request.state, "request_id", "unavailable")})

@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    metrics.increment('validation_failures')
    log_event("validation_failure", request_id=request.state.request_id)
    return error_response(request, 422, "invalid_request", "Request parameters failed validation. See /docs for accepted values.")

@app.exception_handler(HTTPException)
async def http_error(request: Request, exc: HTTPException):
    response = error_response(request, exc.status_code, "not_found" if exc.status_code == 404 else "http_error", "Route not found" if exc.status_code == 404 else "Request could not be completed")
    response.headers.update(exc.headers or {})
    return response

@app.middleware("http")
async def request_log(request: Request, call_next):
    request.state.request_id = str(uuid4())
    start = perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        log_event("api_error", request_id=request.state.request_id, error_code="internal_error")
        response = error_response(request, 500, "internal_error", "An unexpected server error occurred")
    response.headers["X-Request-ID"] = request.state.request_id
    route = request.scope.get("route")
    metrics.request(route.path if route else 'unmatched', response.status_code, (perf_counter()-start)*1000)
    log_event("http_request", request_id=request.state.request_id, method=request.method,
              route=route.path if route else "unmatched", status_code=response.status_code,
              duration_ms=round((perf_counter()-start)*1000, 2))
    return response
