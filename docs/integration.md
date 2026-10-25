# M6 integration and operations

The home page imports a private PDF or an arXiv metadata/abstract record,
extracts source-only keywords, and automatically requests a beginner overview
and learning activities after extraction. The reader can regenerate at another
level. If the model is unavailable, extraction still opens the document and the
reader offers a retry; no generated summary is claimed. The source-only terms
are stored on the owner-scoped document for related-reading suggestions.
Private uploads never enter the public feed. Failed jobs display safe errors;
an interrupted poll can reconnect using **Check progress**.

The nine curated feed posts now show images or diagrams from their original
publisher pages, with image credit links. They remain curated snapshots, not
live image scraping. If a remote image is unavailable, its card remains usable.

## NotebookLM handoff

`GET /api/documents/{document_id}/related` returns deduplicated HTTPS URLs from
the document source catalog and up to four public curated articles sharing
keywords, with ownership checked first. It does not discover new papers or
claim a fresh network validation. Private upload placeholder URLs, local
addresses and credential-bearing URLs are excluded. The reader prepares a
copyable/downloadable study brief with the easy overview, keywords, caveats,
original article link and suggested prompt. Add that brief as a NotebookLM text
source and add the article URL (or original PDF) as a second source. NotebookLM
does not receive content automatically; no notebook is created via API.

## UF NaviGator Gemma 4

UF's model inventory lists `gemma-4-31b-it` for Toolkit use:
https://docs.ai.it.ufl.edu/docs/navigator_models/
The documented REST endpoint is:
https://docs.ai.it.ufl.edu/docs/navigator_toolkit/getting_started/quickstart/

Configure these **backend-only** environment variables:

```sh
export AI_PROVIDER=navigator
export NAVIGATOR_BASE_URL=https://api.ai.it.ufl.edu/v1
export NAVIGATOR_MODEL=gemma-4-31b-it
# Set NAVIGATOR_TOOLKIT_API_KEY securely in your backend environment.
```

If your UF model page specifies a newer gateway, set `NAVIGATOR_BASE_URL` to
its API base including `/v1` (not the UI URL or model-page UUID). The adapter
uses `/chat/completions`, rejects incomplete/non-JSON/invalid schema output,
and records `navigator` and the configured model as provenance. It does not
silently fall back to another model. Source and citation validation from M3/M5
still applies. JSON schema is supplied in the system prompt because the UF
quickstart does not establish model-specific structured-output support.

Ollama remains the default when `AI_PROVIDER` is absent. No API keys are included
in the frontend, logs or metrics. `.env` files are ignored by Git but are **not
loaded automatically**; export variables into the backend process.

Live Gemma evaluation is pending by user choice; no Toolkit credentials were
provided and no live inference is claimed. With credentials configured:

```sh
backend/.venv/bin/python scripts/evaluate_gemma.py
backend/.venv/bin/python scripts/evaluate_chat.py
```

## Protected operations dashboard

Set `ADMIN_METRICS_TOKEN` to a random secret of at least 32 characters in the
backend environment. Open `/#admin` or the **Operations** footer link and enter
the token. It is held only in page memory; **Clear token** clears both token and
displayed measurements. `GET /api/admin/metrics` requires a bearer token,
compares it in constant time, sends `Cache-Control: no-store`, and denies access
when configuration is absent. This is local/demo admin authentication, not
Firebase Authentication. Use HTTPS for hosted access.

Counters use a lock and cover one server process since startup:

- Processing jobs count attempts actually started; successful deduplication
  does not add another job. Retries after failure count as new attempts.
- Success rate is successes divided by all terminal attempts; no terminal
  attempts yields `null`.
- Sources fetched count successful arXiv retrieval/normalization, not fixtures
  or uploads. Document completions count extraction and generation separately.
- Average generation latency covers successfully parsed provider responses for
  chat and generation, excluding cache hits. Usage sums numeric usage reported
  by those calls, grouped by provider/model/field. No usage yields `null`.
- Feed latency measures real feed requests. API errors count HTTP 5xx responses.
  Validation failures count request validation, extraction and semantic output
  validation failures. These counters contain no prompts, source text or IDs.

## Verification

```sh
backend/.venv/bin/python -m pytest -q backend/tests
backend/.venv/bin/python scripts/export_contracts.py --check
npm --prefix frontend run types:check
npm --prefix frontend run build
```

`backend/tests/test_integration.py` exercises PDF upload → job → generation →
reader → graph → cited node chat → revision → metrics with the actual routes and
NaviGator adapter. Only the external HTTP inference response is simulated. It
also checks failed generation, ownership, admin denial and local cookie flags.

Browser smoke: start the backend with `AI_PROVIDER=navigator`, **without a
Toolkit key**, and a test `ADMIN_METRICS_TOKEN` of at least 32 characters. Start
Vite, then run (pass the same test admin token to the test process):

```sh
npm --prefix frontend run test:integration
npm --prefix frontend run test:map
npm --prefix frontend run test:learning
```

Install Playwright Chromium or set `CHROMIUM_PATH` to an existing browser. The
integration browser suite uses real API/proxy/cookies with no intercepted API
responses, and deliberately tests missing-provider error handling. Existing
map/learning suites additionally exercise simulated generated artifacts.

## Deployment boundary

Use one backend worker. Private documents, signed sessions, cached generation,
jobs and metrics are process-local and clear on restart. Durability, Firebase
login and production queues are outside M6. Local loopback HTTP uses HttpOnly
SameSite cookies without Secure; HTTPS and non-loopback hosts retain Secure.
Configured CORS origins allow credentialed GET/POST requests. Production should
use same-origin routing; truly cross-site frontend/API cookie deployment is not
supported by the Strict SameSite session design.

M6 live acceptance still requires a real model evaluation and live arXiv check.
M7 deployment, video and submission are not included in this change.
