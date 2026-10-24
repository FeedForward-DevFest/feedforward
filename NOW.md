# Active context

- **Milestone:** M4 interactive knowledge map implemented and browser-verified. M3 real Gemma inference remains blocked by the model registry policy.
- **Owner:** Graph / interactive learning.
- **Working:** Nine curated posts (six Latest, three Timeless), topic/text filters, responsive cards, in-app reader, public document API, citations and caveats.
- **Sources:** frontend/src/App.tsx, frontend/src/styles.css, frontend/src/services/api.ts, backend/app/api/feed.py, backend/app/services/feed.py, fixtures/.
- **Contracts:** Python remains canonical. No model shape changes; planned OpenAPI now marks document GET implemented.
- **Checks:** 45 backend tests, frontend build, contract/type drift checks; M4 browser selection, keyboard navigation, citations, question drafts, generated/fixture labels, invalid/absent graphs and mobile layout checks passed.
- **Boundary:** Curated snapshots, no live source ingestion or model inference. External sources are untrusted; private documents return 404.
- **Next:** M5 contextual chat/revision requires explicit assignment. M4 prepares questions but does not generate answers. Complete the real Gemma evaluation once registry access is available.
