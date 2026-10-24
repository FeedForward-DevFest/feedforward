# Active context

- **Milestone:** M0 — IN_PROGRESS; foundation implemented, verification/push checkpoint pending.
- **Task / owner:** Shared foundation and integration; finish clean-checkout verification and commit/push only. Do not start M1.
- **Sources:** `backend/app/main.py`, `backend/app/api/feed.py`, `backend/app/services/feed.py`, `frontend/src/App.tsx`.
- **Contracts:** `backend/app/models/contracts.py` is canonical; export with `scripts/export_contracts.py`, then `npm --prefix frontend run types:generate`. Semantics: `docs/api.md`.
- **Verified checkpoint:** 37 backend tests, frontend build, contract drift checks and browser/proxy smoke passed locally. Clean-checkout and push verification are pending.
- **Scope:** Health and seeded feed only; future routes have design contracts and are absent at runtime. All fixtures are manual, not model output. No credentials required.
- **Blockers:** None for local implementation; remote push still to verify. GitHub connector cannot see this repo; authenticated Git/gh can.
- **Next action:** Finish M0 verification and push. After M0 sign-off, the next assigned task is M1 responsive feed and reader, starting with `context/frontend.md`.
