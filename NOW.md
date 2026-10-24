# Active context

- **Milestone:** M0 — IN_PROGRESS; foundation, clean-checkout verification, and corrective commit complete; push checkpoint pending.
- **Task / owner:** Shared foundation and integration; push the local M0 commits through `HEAD` (including verified correction `3f58cee`). Do not start M1.
- **Sources:** `backend/app/main.py`, `backend/app/api/feed.py`, `backend/app/services/feed.py`, `frontend/src/App.tsx`.
- **Contracts:** `backend/app/models/contracts.py` is canonical; export with `scripts/export_contracts.py`, then `npm --prefix frontend run types:generate`. Semantics: `docs/api.md`.
- **Verified checkpoint:** From an isolated clean checkout on Python 3.12 and Node 24: pinned installs, 37 backend tests, 17 contract drift checks, generated TypeScript check, frontend build, backend smoke, and Vite proxy smoke passed. `annotated-types` was corrected from unavailable 0.8.0 to 0.7.0.
- **Scope:** Health and seeded feed only; future routes have design contracts and are absent at runtime. All fixtures are manual, not model output. No credentials required.
- **Blockers:** This environment cannot authenticate to the private GitHub remote; `git ls-remote` fails for lack of credentials and `gh` is not installed.
- **Next action:** Push the local M0 commits through `HEAD` from an authenticated environment. After M0 sign-off, the next assigned task is M1 responsive feed and reader, starting with `context/frontend.md`.
