# Verified handoff

M0 remains `IN_PROGRESS`: the implementation and clean-checkout verification pass, but the corrective dependency-lock commit must still be pushed from an environment authenticated to the private GitHub repository.

## Completed implementation

- React/Vite/TypeScript + Tailwind/Lucide preview calls the API, handles loading/error/empty states, switches fixture modes, and links original sources.
- FastAPI health/readiness and seeded feed with deterministic sort, pagination, topic filter, bounded inputs, JSON request logging, error envelopes, and explicit local CORS.
- Pydantic source of truth, generated JSON schemas/OpenAPI, generated TypeScript. Graph/source integrity, MCQ answer bounds, and job lifecycle validation.
- Manual source-backed fixtures, workstream context, complete specification, roadmap, local setup, and future architecture/deployment notes.
- Corrected the unavailable `annotated-types==0.8.0` pin to the installable `0.7.0` release.

## Commands

Use README.md for clean setup and startup. Verify from root:

```bash
backend/.venv/bin/python -m pytest -q backend/tests
backend/.venv/bin/python scripts/export_contracts.py --check
npm --prefix frontend run types:check
npm --prefix frontend run build
```

## Verification results

- Isolated clean checkout: Python 3.12, Node 24.22.1, npm 11.19.1.
- Pinned Python and npm installs succeeded; npm reported 0 vulnerabilities.
- 37 backend tests passed with one known Starlette/httpx TestClient deprecation warning.
- All 17 JSON contracts and generated TypeScript match the canonical Pydantic models.
- TypeScript/Vite production build passed.
- FastAPI health/feed and Vite-to-FastAPI proxy smoke tests passed on loopback ports 8000/5173.
- Baseline foundation commit: `de20f5b`. Corrective verification commit: pending this handoff update.
- Remote publication blocker: private GitHub authentication is unavailable here (`git ls-remote` cannot read credentials; `gh` is not installed). The locally cached `origin/main` and `HEAD` both point to `de20f5b`.
- External-volume macOS `._*` metadata files are ignored by Git and the schema scan. pip may warn about metadata sidecars; these are not project dependencies.

## Boundaries and next task

No model, upload, job worker, database, auth, graph renderer, reader, chat, revision UI, metrics endpoint, or cloud deployment is implemented. All historical fixtures are manual and explicitly labeled. Abstract-level example notes are not a complete paper summary. Future route contracts do not register live routes.

Next three tasks:

1. Commit and push the dependency-lock and handoff correction from an authenticated environment; record the resulting SHA here.
2. Mark M0 `DONE` only after the push is confirmed.
3. Assign M1, then have the frontend owner build the responsive Latest/Timeless cards and reader while coordinating the fixture-backed document route with backend.

Do not start M1 without a new assigned milestone. Install React Flow only for M4.
