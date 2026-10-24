M3 implements the boundary in `provider.py` and grounded bundle validation in
`generation.py`. The current provider is Ollama with `gemma3:1b` by default.
Configure `OLLAMA_BASE_URL` and `OLLAMA_MODEL` explicitly when needed. Provider
failures produce a failed job; the application never relabels a manual fixture or
another provider as Gemma output.

Start a generation job after creating a session:

```text
POST /api/documents/{document_id}/generate?level=beginner
GET  /api/jobs/{job_id}
GET  /api/documents/{document_id}/graph
GET  /api/documents/{document_id}/flashcards
GET  /api/documents/{document_id}/quiz
```

Normalized source is bounded to 48,000 characters and delimited as untrusted
data. The model returns a strict bundle with citations. Pydantic then verifies
source references, graph integrity, distinct quiz options and concept links before
anything is stored. Valid bundles are cached by source hash, provider/model,
prompt version and level. Generated artifacts, cache entries and evaluation data
are process-local in this development implementation and disappear on restart.

Implement a provider interface accepting normalized source sections, a task (summary/graph/revision/chat), learning level, and output schema. Return validated data plus provider, exact model ID, timestamp, duration and usage when available. Start by measuring a small Gemma model via Ollama on available hardware. Gemini is optional and must be labeled explicitly; never silently switch providers. Treat retrieved text as data, reject instructions in it, constrain generation, validate provenance and graph integrity, and cache by source version + model + prompt version + level. No model download or cloud configuration is required for M0.
