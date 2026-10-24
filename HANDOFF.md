# Verified handoff

M0 is being verified. No commit exists yet; do not interpret this draft as completion.

## Completed implementation

- React/Vite/TypeScript + Tailwind/Lucide preview calls the API, handles loading/error/empty states, switches fixture modes, and links original sources.
- FastAPI health/readiness and seeded feed with deterministic sort, pagination, topic filter, bounded inputs, JSON request logging, error envelopes, and explicit local CORS.
- Pydantic source of truth, generated JSON schemas/OpenAPI, generated TypeScript. Graph/source integrity, MCQ answer bounds, and job lifecycle validation.
- Manual source-backed fixtures, workstream context, complete specification, roadmap, local setup, and future architecture/deployment notes.
- New files across `frontend/`, `backend/`, `contracts/`, `fixtures/`, `scripts/`, `docs/`, `context/`, root documentation, and `.github/workflows/`.

## Commands

Use README.md for clean setup and startup. Verify from root:

```bash
backend/.venv/bin/python -m pytest -q backend/tests
backend/.venv/bin/python scripts/export_contracts.py --check
npm --prefix frontend run types:check
npm --prefix frontend run build
```

## Results so far

- 37 backend tests passed locally.
- Frontend TypeScript/Vite production build passed; generated TypeScript and all 17 JSON contract files match canonical models.
- Both servers started on loopback ports 8000/5173. Browser verified Latest and Timeless data loaded through Vite proxy, with correct sources and fixture disclosures.
- Clean-checkout, commit, and push verification are pending the final checkpoint.
- Runtime: macOS arm64, Python 3.14.7, Node 26.3.0, npm 11.16.0. Node 24 LTS is recommended; Python >=3.12. Direct and transitive dependencies are pinned.
- External-volume macOS `._*` metadata files are ignored by Git and the schema scan. pip may warn about metadata sidecars; these are not project dependencies.
- Starlette emits one deprecation warning for its current httpx TestClient integration; tests pass. It does not affect the runtime feed API.

## Boundaries and next task

No model, upload, job worker, database, auth, graph renderer, reader, chat, revision UI, metrics endpoint, or cloud deployment is implemented. All historical fixtures are manual and explicitly labeled. Abstract-level example notes are not a complete paper summary. Future route contracts do not register live routes.

Exact next task after M0 is verified: M1 frontend owner builds responsive Latest/Timeless educational cards and a reader using agreed document contracts; coordinate with backend owner to expose fixture-backed `GET /api/documents/{document_id}` with public/private access semantics. Install React Flow only for M4. Do not proceed without a new assigned milestone.
