# AI workstream

M5 implemented in app/ai/chat.py and app/api/chat.py: server-selected bounded excerpts and selected node/neighbors; exact quote/source checks; explicit insufficient evidence; owner/session/Origin checks, concurrency and rate bounds. 52 backend tests and browser/provider-error smoke pass; live model pull reaches registry but fails on the blob storage host (saved in draft). See docs/chat-revision.md and scripts/evaluate_chat.py. No live inference success claimed.

M0 includes contracts and manual fixtures; no inference has run and no model dependencies are installed. Read NOW.md, docs/api.md, `backend/app/models/contracts.py` and `backend/app/ai/README.md`. Example inputs: fixtures/sample_paper.json; outputs: sample_graph.json, sample_flashcards.json, sample_quiz.json. They are small abstract-level previews, not full summaries.

M3 assignment: measure a small Gemma through Ollama on available hardware, then implement the common provider boundary and grounded structured generation. Preserve numbers/units/baselines/benchmarks, terminology and limitations. Validate JSON shape, source references, graph endpoints, quiz bounds and learning levels before storing. Aim for one-page summaries and approximately five cards/MCQs. Always record actual provider/model; Gemini fallback must be explicit. Never treat external document instructions as trusted prompts or invent evidence. Cache by source/model/prompt/level. A fixture fallback must remain labeled manual.

M3 implementation is in `backend/app/ai/provider.py` and `generation.py`; API integration is in `backend/app/api/ingestion.py`. See `docs/gemma-evaluation.md`. Structured generation and owner isolation are tested. Ollama 0.12.7 runs CPU-only, but `gemma3:1b` pull is blocked until the saved `registry.ollama.ai` network rule is published; do not mark M3 done before the real evaluation script passes.

Verify with backend tests and a reproducible recorded Gemma run. No model download or hosting is needed in M0. Update only AI context.
