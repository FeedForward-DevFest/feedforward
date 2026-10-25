# Integration workstream — M6

Read NOW.md and docs/integration.md. The user assigned M6 and identified UF
NaviGator Gemma 4; they explicitly chose to leave live verification pending.

Backend: api/integration.py provides related-source catalog and protected admin
metrics. observability/metrics.py keeps thread-safe counters. Instrumentation
is in main.py, api/ingestion.py, api/chat.py and ai/provider.py. NavigatorProvider
uses UF's documented chat-completions interface; get_provider selects it or
Ollama. Python contracts now accept navigator provenance.

Frontend: Processing handles upload/import, automatic beginner generation and bounded job polling;
DeepDive provides a copyable/downloadable NotebookLM study brief (overview,
keywords, caveats, article URL and prompt) for manual import; AdminMetrics uses an
in-memory bearer token and real counters. App wires those into feed and reader.

Curated feed: nine posts use credited images/diagrams from publisher pages.
Source-only keywords are stored on imported documents and rank up to four
public related articles; private uploads never appear in the public feed.

Checks: 62 backend tests and production build pass, as do 17 contract checks and
generated TypeScript consistency. Tests cover private ownership, missing keys,
cookie flags, admin auth, provider JSON validation and the complete API flow
using simulated inference. This session viewed feed images and the study brief
in the browser. Automated Playwright could not launch Chrome in this sandbox;
its suite has been updated but is not claimed passing.

Next: provide Toolkit credentials in the server environment; verify the API
base from the user's authenticated UF model page if it differs from the public
quickstart; run real generation/chat evaluations and live arXiv import. Start
Vite/API to run all three browser suites. M6 stays IN_PROGRESS until acceptance.
M7 is unassigned. No durable storage, Firebase login or deployment was added.
