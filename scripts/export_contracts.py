"""Run with backend/.venv/bin/python scripts/export_contracts.py [--check]."""
import json
import sys
from pathlib import Path
from pydantic import create_model

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from app.models import contracts as c

MODELS = {"post": c.Post, "document": c.Document, "graph": c.Graph, "quiz": c.Quiz,
          "flashcards": c.Flashcards, "job": c.Job, "feed": c.FeedResponse,
          "health": c.HealthResponse, "error": c.ErrorResponse, "search": c.SearchResponse,
          "generate-request": c.GenerateRequest, "chat-request": c.ChatRequest,
          "chat-response": c.ChatResponse, "related": c.RelatedResponse, "metrics": c.MetricsResponse,
          "source-catalog": c.SourceCatalogResponse, "source-preview": c.SourcePreviewResponse}
Bundle = create_model("Contracts", __base__=c.Contract, **{model.__name__: (model, ...) for model in MODELS.values()})
bundle = Bundle.model_json_schema()
outputs = {f"{name}.schema.json": {"$schema": "https://json-schema.org/draft/2020-12/schema", **model.model_json_schema()} for name, model in MODELS.items()}
outputs["models.schema.json"] = {"$schema": "https://json-schema.org/draft/2020-12/schema", **bundle}

def replace_refs(value):
    if isinstance(value, dict):
        return {k: (v.replace("#/$defs/", "#/components/schemas/") if k == "$ref" else replace_refs(v)) for k, v in value.items()}
    if isinstance(value, list):
        return [replace_refs(v) for v in value]
    return value

def ref(model):
    return {"$ref": "#/components/schemas/" + model.__name__}

def param(name, schema, location="query", required=False):
    return {"name": name, "in": location, "required": required, "schema": schema}

paging = [param("limit", {"type": "integer", "minimum": 1, "maximum": 50, "default": 20}), param("offset", {"type": "integer", "minimum": 0, "default": 0})]
identifier = {"type": "string", "pattern": "^[a-z0-9][a-z0-9_-]{0,79}$"}
paths = {}
def route(path, method, response, *, implemented=False, parameters=None, body=None, status="200", auth=None):
    op = {"summary": ("IMPLEMENTED: " if implemented else "PLANNED: ") + response.__name__,
          "x-implemented": implemented, "responses": {status: {"description": "Success", "content": {"application/json": {"schema": ref(response)}}}}}
    for error in ["404", "422", "500"] + (["401", "403"] if auth else []):
        op["responses"][error] = {"description": "Error", "content": {"application/json": {"schema": ref(c.ErrorResponse)}}}
    if parameters: op["parameters"] = parameters
    if body: op["requestBody"] = body
    if auth: op["security"] = [{auth: []}]
    paths.setdefault(path, {})[method] = op

def json_body(model):
    return {"required": True, "content": {"application/json": {"schema": ref(model)}}}

route("/health", "get", c.HealthResponse, implemented=True)
route("/api/health", "get", c.HealthResponse, implemented=True)
route("/api/feed", "get", c.FeedResponse, implemented=True, parameters=[param("mode", {"type": "string", "enum": ["latest", "timeless"], "default": "latest"}), param("topic", identifier), *paging])
route("/api/source-catalog", "get", c.SourceCatalogResponse, implemented=True)
route("/api/source-previews", "get", c.SourcePreviewResponse, implemented=True)
route("/api/topics/search", "get", c.SearchResponse, parameters=[param("q", {"type":"string", "minLength":2, "maxLength":200}, required=True), *paging])
route("/api/topics/generate", "post", c.Job, body=json_body(c.GenerateRequest), status="202", auth="session")
route("/api/jobs/{job_id}", "get", c.Job, parameters=[param("job_id", identifier, "path", True)], auth="session")
for suffix, model in [("", c.Document), ("/graph", c.Graph), ("/flashcards", c.Flashcards), ("/quiz", c.Quiz), ("/related", c.RelatedResponse)]:
    route("/api/documents/{document_id}" + suffix, "get", model, implemented=(suffix == ''), parameters=[param("document_id", identifier, "path", True)])
route("/api/documents/upload", "post", c.Job, status="202", auth="session", body={"required":True, "content":{"multipart/form-data":{"schema":{"type":"object", "additionalProperties":False, "required":["file"], "properties":{"file":{"type":"string", "format":"binary", "description":"PDF only, max 10 MiB; validate signature and extraction server-side. Private to session."}}}}}})
route("/api/documents/{document_id}/generate", "post", c.Job, status="202", auth="session",
      parameters=[param("document_id", identifier, "path", True), param("level", {"type":"string", "enum":["beginner","intermediate","advanced"], "default":"beginner"})])
route("/api/chat", "post", c.ChatResponse, implemented=True, body=json_body(c.ChatRequest), auth="session")
route("/api/admin/metrics", "get", c.MetricsResponse, implemented=True, auth="adminBearer")
paths['/api/documents/{document_id}/related']['get']['x-implemented'] = True
paths['/api/documents/{document_id}/related']['get']['summary'] = 'IMPLEMENTED: RelatedResponse'
for implemented_path in ['/api/topics/search', '/api/topics/generate', '/api/jobs/{job_id}', '/api/documents/upload', '/api/documents/{document_id}/generate', '/api/documents/{document_id}/graph', '/api/documents/{document_id}/flashcards', '/api/documents/{document_id}/quiz']:
    for operation in paths[implemented_path].values():
        operation['x-implemented'] = True
        operation['summary'] = operation['summary'].replace('PLANNED:', 'IMPLEMENTED:')
for path, methods in paths.items():
    if path.startswith("/api/documents/{"):
        for op in methods.values():
            op["description"] = "Public curated documents allow guests. Private documents and all child resources require an owner session; unauthorized/missing documents return 404."
    if path == "/api/documents/upload":
        for code in ["413", "415", "422"]:
            methods["post"]["responses"][code] = {"description":"Upload rejected", "content":{"application/json":{"schema":ref(c.ErrorResponse)}}}
outputs["openapi.planned.json"] = {"openapi":"3.1.0", "info":{"title":"FeedForward v1 contracts", "version":"0.1.0", "description":"Runtime /openapi.json lists implemented endpoints. See docs/api.md for authorization, validation, and job semantics."}, "paths": paths, "components":{"schemas":replace_refs(bundle["$defs"]), "securitySchemes":{"session":{"type":"apiKey", "in":"cookie", "name":"ff_session", "description":"Server-issued signed HttpOnly session; private data is process-local."},"adminBearer":{"type":"http", "scheme":"bearer", "description":"Server-only ADMIN_METRICS_TOKEN, minimum 32 characters. Firebase Auth does not grant admin access."}}}}
for name, data in outputs.items():
    path = ROOT / "contracts" / name
    content = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        if not path.exists() or path.read_text() != content:
            raise SystemExit(f"Stale contract: {path.relative_to(ROOT)}")
    else: path.write_text(content)
print(f"{'Checked' if '--check' in sys.argv else 'Exported'} {len(outputs)} contract files.")
