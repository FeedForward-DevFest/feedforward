# M5 chat and revision

The reader offers document questions, concept questions from the map, flashcard
reveal/navigation, and four-option quizzes with answer explanations, scores and
reset. The existing Attention fixtures provide a labeled one-card/one-question
editorial preview when generated exercises are absent. Generated sets support
multiple cards/questions. No model-generated answer is fabricated on failure.

`POST /api/chat` accepts the existing ChatRequest contract. Create a session using
`POST /api/session` first (existing valid sessions retain ownership). Both requests
require an allowed Origin. The same-origin Vite proxy is the supported browser
route. Sessions use Secure/HttpOnly/SameSite cookies; private documents and
artifacts remain scoped to their owner. Unauthorized/missing documents return 404;
unknown selected nodes and blank questions return 422. The public Attention map
is available as server-side node context; clients cannot submit their own context.

Retrieval ranks normalized source sections by question terms and graph citations.
It sends at most eight excerpts/16,000 text characters and bounded selected-node,
neighbor and relationship context. Source text is explicitly untrusted. Returned
evidence must reference an included section/source and quote exact supplied text.
Supported/partial answers need evidence; insufficient answers may omit it.
Quotations and canonical citation links are shown alongside the answer and actual
provider/model identity. These checks establish citation integrity, not semantic
truth or immunity to prompt injection; users should inspect sources.

The process permits two concurrent chat calls and ten requests per session per
minute, with a bounded rate-limit table. Errors return 429 for load, 503 for an
unavailable provider, and 502 for invalid evidence. Responses are no-store; chat
questions/answers are not logged or persisted. Current UI presents the latest
question/answer, not a conversational memory. Sessions and other M2/M3 state remain
process-local. No Gemini or manual-answer fallback is performed.

Verification: 52 backend tests, contract/type checks, frontend build, and Chromium
map/learning suites pass. Browser suites intercept AI responses; a separate real
browser smoke verified session issuance and the live provider-unavailable error.

Ollama 0.40.11 was checksum-verified and started on CPU. The registry manifest now
works, but the blob redirect host
`dd20bb891979d25aebc8bec07b2b3bbc.r2.cloudflarestorage.com` returns proxy 403.
Its exact hostname and updated Ollama setup/start steps are saved in the environment
draft. Live inference remains unverified. After applying network access and pulling
`gemma3:1b`, run:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11435 backend/.venv/bin/python scripts/evaluate_chat.py
CHROMIUM_PATH=/usr/bin/chromium npm --prefix frontend run test:learning
CHROMIUM_PATH=/usr/bin/chromium npm --prefix frontend run test:map
```

The current evaluation server uses port 11435; saved future startup uses 11434.
