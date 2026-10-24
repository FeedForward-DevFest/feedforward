# API contract v0.1

Canonical models: `backend/app/models/contracts.py`. `contracts/*.schema.json` and frontend types are generated. `contracts/openapi.planned.json` is the complete machine-readable design, with `x-implemented` on every operation. Runtime `/openapi.json` and `/docs` expose only working endpoints. Unimplemented routes return 404, not fabricated success.

## Implemented in M0–M3

| Route | Request | Response |
| --- | --- | --- |
| GET /health | none | HealthResponse, 200 |
| GET /api/health | none | Same health/readiness alias |
| GET /api/feed | mode=latest (latest/timeless); optional topic; limit=20 (1–50); offset=0 (nonnegative) | FeedResponse, 200 |
| GET /api/documents/{document_id} | validated document ID; public curated content only | Document, 200; missing/private = 404 |
| GET /api/topics/search | query and pagination | SearchResponse, 200 |
| POST /api/topics/generate | topic and level; owner session | Job, 202 |
| GET /api/jobs/{job_id} | owner-scoped job ID | Job, 200 |
| POST /api/documents/upload | PDF up to 10 MiB; owner session | Job, 202 |
| POST /api/documents/{document_id}/generate | level; owner session | Job, 202 |
| GET /api/documents/{document_id}/graph | owner-scoped generated artifact | Graph, 200 |
| GET /api/documents/{document_id}/flashcards | owner-scoped generated artifact | Flashcards, 200 |
| GET /api/documents/{document_id}/quiz | owner-scoped generated artifact | Quiz, 200 |

Feed filters by exact topic ID and mode, sorts by publication date descending then ID descending, and paginates after filtering. `total` counts matching records before slicing. `next_offset` is null at the end; out-of-range offsets/unknown topics yield an empty list. Feed returns public editorial fixtures only, with `data_mode=fixtures`. Startup validates all served records; health implies successful fixture loading, not readiness of any future model or cloud service.

Invalid parameters return 422 with `ErrorResponse`: `{"error":{"code":"invalid_request","message":"..."},"request_id":"..."}`. Unknown routes return 404; unexpected runtime errors return 500 without internals. Responses have X-Request-ID. M0 supports explicit localhost CORS origins; no credentials or auth are used.

## Planned; not implemented

| Route | Request | Success response | Target |
| --- | --- | --- | --- |
| POST /api/chat | ChatRequest: document_id, question, optional selected_node_id, level | ChatResponse, 200 | M5 |
| GET /api/documents/{document_id}/related | document ID | RelatedResponse, 200 | M6 |
| GET /api/admin/metrics | admin bearer token | MetricsResponse, 200 | M6 |

Search returns existing matching public content first, with no implicit retrieval/generation; generation is a separate explicit request. Normalize query whitespace/case and rank title/topic matches ahead of summary matches. Request generation creates a queued job; it does not block feed delivery. POST retries must use deduplication before inference is enabled. Contract changes for idempotency should be coordinated before M2 implementation.

IDs are lowercase alphanumeric, hyphen or underscore, 1–80 characters, starting alphanumeric. Document IDs stay stable across learning artifacts. Dates use YYYY-MM-DD; job timestamps must be timezone-aware RFC 3339 in chronological order. Job transitions: queued → running → succeeded|failed. Active stages are retrieval/extraction/generation/validation; success requires result_id and completion time; failure requires a safe error code/message. `result_id` identifies the normalized document. Retry creates a new job. Store owner/session and internal diagnostics privately, outside Job responses.

Future private access: server-issued signed HttpOnly Secure SameSite session cookie `ff_session` (guest sessions allowed), or verified account credentials when added. Uploads and jobs require ownership. Public curated documents allow unauthenticated reads; private documents and **all** graph/revision/related/chat child operations verify ownership and return 404 for missing or unauthorized documents. Never put private uploads in the feed. State-changing cookie-authenticated routes must validate origin/CSRF and apply size/rate limits before enabling them. Admin metrics require a verified Firebase bearer ID token with an admin claim; missing/invalid token = 401, insufficient role = 403. Deny by default. M0 exposes no admin metrics.

Upload errors: 413 over limit, 415 unsupported type/signature, 422 invalid/encrypted/empty/scanned PDF. Async extraction failures appear in Job.error; no public filesystem paths. No OCR commitment. Chat retrieves selected-node neighbors and supporting excerpts on the server; do not trust client-supplied context. Unknown node for the document is 422. Answer includes evidence_status, citations, and actual model identity, acknowledging insufficient evidence.

## Validation and compatibility

JSON Schema covers types, bounds and required fields. Pydantic validators additionally enforce unique IDs, resolving source IDs, graph endpoints, quiz options and job-state invariants; these cross-field checks cannot be inferred from generated TypeScript alone. Validate again on the server before publishing. Related concept IDs must be checked against the document graph at integration time. Uploaded documents default private in future ingestion code; the shared response deliberately requires explicit visibility.

Summary variants cover beginner/intermediate/advanced through separate records. Original source catalog entries include stable IDs, legitimate URLs and locators; nested claims reference that catalog. Numerical findings retain metric, unit, benchmark, baseline and context. Provider metadata distinguishes manual fixtures, Ollama and Gemini; no provider fallback is hidden. Fixtures may be smaller than eventual learning outputs. Metrics use nullable unavailable values (never made-up zeros); job success rate is successful terminal jobs / all terminal jobs in the recorded window, null when there are none.
