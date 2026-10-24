# Architecture and boundaries

FeedForward supports the subject-agnostic journey Discover → Read → Understand → Explore → Ask → Revise → Remember. AI/ML examples do not constrain topic identifiers, concept types, relationships, sources, or document models.

M0 request path: React preview → Vite `/api` proxy → FastAPI route → validated immutable fixture records. The frontend does no retrieval, inference or private data access. Public source links are opened by the user; the API does not fetch external URLs. All responses carry truthful provenance. Pydantic is the source of truth for generated JSON Schema and TypeScript; planned OpenAPI is separate from runtime OpenAPI.

Future layers:

- Frontend: feed/reader, React Flow map, contextual chat, revision, PDF upload, optional local preferences.
- API: authorization, normalized queries, read models, job requests, bounded uploads and protected metrics.
- Ingestion: approved APIs/RSS, metadata extraction, source provenance, deduplication, safe bounded fetching and PyMuPDF extraction.
- AI: common provider interface; Gemma first, explicit Gemini fallback; section-aware prompts, level adaptation, structured graph/revision generation and schema/provenance validation.
- Data: Firestore when configured; local fixture development remains usable without cloud credentials. Private upload/session ownership is separate from public editorial posts.
- Observability: measured request/pipeline events, validation failures, durations, provider identifiers and usage when reported.

## Reliability and security

Separate generation from feed reads. Cache validated outputs by source version/hash, model, prompt version and level. Untrusted source text is data, not instructions. Preserve evidence, terminology, numerical units, benchmarks, comparisons and uncertainty. Never publish invalid graphs or ungrounded fabricated findings. Provide explicitly labeled preprocessed fallback content when providers fail. Timeless eligibility needs an educational relevance rationale and caveats about historical claims.

Before enabling ingestion, add allowlisted hosts, DNS/IP checks (including redirect targets), timeout/size limits, deduplication, respectful API/copyright policies and no automated Scholar scraping. Before enabling uploads, enforce signature/MIME/size limits, private session ownership, generated storage names, and no automatic publication. Keep secrets server-side and outside Git. Firebase authentication is optional for guest browsing, but privacy controls are mandatory for private documents. Model outputs are explanations, not independently verified facts.

## Jobs and future scaling

M0 defines job states only. M2 may use a bounded local worker with explicit restart-loss behavior and persistent status; do not call an in-memory task durable. Move to Cloud Tasks or Pub/Sub plus independent Cloud Run workers, durable job storage, idempotency keys, bounded retries/dead letters, timeouts, concurrency limits, backpressure and content-addressed caching when needed. Feed reads then scale independently from generation. Production recommendations and database indexes follow observed usage rather than M0 speculation.

## Observability

Implemented JSON events: startup (`posts_loaded`, `data_mode`), http_request (`request_id`, method, route template, status, duration_ms), validation_failure, api_error. Logs omit question/document bodies, query strings, tokens and raw exception details; request IDs correlate failures. Uvicorn lifecycle output remains its own logger. Turn off Uvicorn access logs when deploying to avoid query-string logging.

Later worker events: source_fetch, job_created, stage_completed, generation_completed, validation_failed and job_finished with job_id/document_id, duration, actual provider/model, bounded error code and available usage. Aggregate sources fetched, job totals/success rate/failures, average generation and feed latency, API errors, validation failures, processed documents, and model usage. Describe aggregation window and use null when unavailable. No metrics dashboard or live counters are fabricated in M0. Protect admin metrics before exposing them.

NotebookLM is a future source-bundle/copy-and-open workflow; automatic notebook creation or API integration is not claimed. Verify official demo submission rules during M7.
