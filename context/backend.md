# Backend workstream

M2 backend added: see docs/ingestion.md. PDF upload -> background job -> private normalized document verified with 42 tests. Sessions/jobs/documents are process-local and lost on restart. arXiv connector live verification remains outstanding. No M3 generation runs.

M0 exposes GET /health, /api/health, /api/feed only. App: `backend/app/main.py`; routes: `api/feed.py`; fixture service: `services/feed.py`; canonical types: `models/contracts.py`. See docs/api.md for all planned route contracts and ownership rules.

From root: create backend/.venv, install backend/requirements.txt, run `backend/.venv/bin/python -m uvicorn app.main:app --app-dir backend --reload`; tests: `backend/.venv/bin/python -m pytest -q backend/tests`. Export schemas with scripts/export_contracts.py and coordinate TypeScript regeneration after model changes. Fixed fixture paths work independently of working directory.

Next assignment: support M1 public fixture document lookup, then M2 retrieval/PDF normalization and jobs. Implement private session ownership before uploads; verify access on every child resource. Use approved APIs; prohibit unbounded fetches and unsafe internal-network URLs. No metrics endpoint until admin access control exists. JSON request logs omit bodies and query strings. No worker or persistence is implemented. Preserve contracts and update only backend context.
