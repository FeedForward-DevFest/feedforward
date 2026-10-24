# Active context

- **Milestone:** M3 learning engine implemented with an Ollama/Gemma provider, grounded structured bundles, owner-scoped artifact APIs, provenance validation and source/model/level caching. Real Gemma model pull is blocked until the saved Ollama registry network rule is published.
- **Owner:** Frontend / M1 integration.
- **Working:** Nine curated posts (six Latest, three Timeless), topic/text filters, responsive cards, in-app reader, public document API, citations and caveats.
- **Sources:** frontend/src/App.tsx, frontend/src/styles.css, frontend/src/services/api.ts, backend/app/api/feed.py, backend/app/services/feed.py, fixtures/.
- **Contracts:** Python remains canonical. No model shape changes; planned OpenAPI now marks document GET implemented.
- **Checks:** 40 backend tests, frontend build, contract/type drift checks; browser feed/reader/filter checks.
- **Boundary:** Curated snapshots, no live source ingestion or model inference. External sources are untrusted; private documents return 404.
- **Next:** Publish local commits when GitHub authentication is available; next milestone M2 official-source ingestion, followed by M3 generation. Do not begin unassigned later milestones.
