# AI workstream

M0 includes contracts and manual fixtures; no inference has run and no model dependencies are installed. Read NOW.md, docs/api.md, `backend/app/models/contracts.py` and `backend/app/ai/README.md`. Example inputs: fixtures/sample_paper.json; outputs: sample_graph.json, sample_flashcards.json, sample_quiz.json. They are small abstract-level previews, not full summaries.

M3 assignment: measure a small Gemma through Ollama on available hardware, then implement the common provider boundary and grounded structured generation. Preserve numbers/units/baselines/benchmarks, terminology and limitations. Validate JSON shape, source references, graph endpoints, quiz bounds and learning levels before storing. Aim for one-page summaries and approximately five cards/MCQs. Always record actual provider/model; Gemini fallback must be explicit. Never treat external document instructions as trusted prompts or invent evidence. Cache by source/model/prompt/level. A fixture fallback must remain labeled manual.

Verify with backend tests and a reproducible recorded Gemma run. No model download or hosting is needed in M0. Update only AI context.
