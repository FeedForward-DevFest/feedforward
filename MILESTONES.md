# Milestone roadmap

Allowed statuses: TODO, IN_PROGRESS, BLOCKED, DONE. Mark DONE only after verifying acceptance. Owners are workstreams until teammates are assigned. Submission deadline: **October 24, 2026, 9:30 PM America/New_York**.

## M0 — Project Foundation

**Owner:** Shared foundation / integration. **Dependencies:** Existing private repository. **Status: IN_PROGRESS**

- [x] Inspect private remote and connect local Git without replacing history.
- [x] Scaffold React/Vite/TypeScript and FastAPI monorepo.
- [x] Add health/readiness and validated seeded feed, JSON logging.
- [x] Add shared schemas, typed models, provenance-aware example fixtures.
- [x] Document all planned routes without implementing them.
- [x] Add permanent specification, short session/workstream context, setup and architecture notes.
- [x] Verify frontend build and backend smoke tests from a clean checkout.
- [ ] Commit and push all verified changes; record handoff.

**Acceptance:** Frontend and backend start from a clean checkout; sample feed is valid; build/tests pass; changes committed and pushed. **Verification:** Clean Python 3.12/Node 24 checkout passed pinned installs, 37 backend tests, 17 contract checks, generated TypeScript check, frontend build, backend health/feed smoke, and Vite proxy smoke. Corrective commit `3f58cee` exists locally; push remains pending because this environment lacks private-remote credentials.

## M1 — Latest and Timeless Feed

**Owner:** Frontend. **Dependencies:** M0; coordinate document read API with backend. **Status: DONE** (local acceptance; publication blocked).

- [x] Responsive social-inspired cards, navigation, reader, source metadata, difficulty and dates.
- [x] Verify guests can browse both modes and open an educational post.

**Acceptance:** Both feed modes and one reader function. **Verification:** 40 backend tests, build, contract/type checks and browser feed/reader/filter checks passed. Nine curated posts; no automatic ingestion. User explicitly assigned M1 despite pending M0 publication.

## M2 — Ingestion and PDF Upload

**Owner:** Backend. **Dependencies:** M0 contracts; private-session ownership. **Status: IN_PROGRESS**

- [ ] Research metadata connector, approved retrieval, source normalization/deduplication.
- [ ] PDF size/type validation, PyMuPDF extraction, section normalization and private storage.
- [ ] Processing jobs and errors for oversized/encrypted/scanned PDFs.

**Acceptance:** A supported paper or PDF becomes a normalized document. **Verification:** Not run.

## M3 — Gemma Learning Engine

**Owner:** AI. **Dependencies:** M0 contracts; normalized document fixture or M2 output. **Status: BLOCKED**

- [ ] Evaluate small Gemma on available hardware via Ollama (runtime verified CPU-only; model registry blocked pending environment publication).
- [x] Source-grounded summaries by level, structured graph, approximately five flashcards and five MCQs.
- [x] Output/provenance validation, honest model metadata, caching and fallback behavior.

**Acceptance:** A sample paper produces valid source-backed learning content with demonstrable Gemma processing. **Verification:** Provider and API integration tests pass with a deterministic provider double; genuine model evaluation remains blocked by registry egress.

## M4 — Interactive Knowledge Map

**Owner:** Graph / interactive learning. **Dependencies:** M0 graph fixture; M3 for live generation. **Status: DONE** (fixture-backed acceptance).

- [x] React Flow nodes/edges, hover definitions, node selection and neighbor highlighting.
- [x] Explanation panel, relationship explanations, question draft action, generation fallback. AI answers remain M5.

**Acceptance:** Users can explore relationships in a sample paper. **Verification:** Playwright against Chromium passed selection, keyboard navigation, citations, question drafting, generated provenance, invalid graph fallback, absent graph and mobile layout. 45 backend tests, contract/type checks and frontend build pass. Generated graph browser coverage uses an intercepted API response; real Gemma inference remains unverified.

## M5 — Contextual Chat and Revision

**Owner:** AI + graph / interactive learning. **Dependencies:** M3, M4 and document access. **Status: BLOCKED** (implementation verified; live Gemma acceptance awaits model download).

- [x] Source-grounded document/node chat with neighboring context, validated quotations and explicit uncertainty; provider-double tests pass.
- [x] Flashcards, four-option MCQs, answer explanations and results; Chromium exercises pass.

**Acceptance:** Users can ask a contextual question and complete revision. **Verification:** 52 backend tests, type/contract checks, frontend build and map/revision/chat browser suites pass. Real browser session/proxy/provider-failure smoke passes. Real Gemma answers remain blocked by blob-storage proxy 403; see docs/chat-revision.md.

## M6 — Integration and Observability

**Owner:** All. **Dependencies:** M1–M5. **Status: IN_PROGRESS** (local implementation/browser checks complete; live provider and Firebase setup pending).

- [x] Connect PDF/arXiv import, job polling, generation, reader, map, chat and revision; show recoverable errors.
- [x] Source-catalog bundle and manual NotebookLM handoff; exclude private upload placeholder links.
- [x] Actual pipeline/request/model metrics, deny-by-default admin API and dashboard.
- [x] UF NaviGator Gemma 4 provider adapter with explicit model provenance and contract regeneration.
- [x] Automatically request beginner learning content after import; persist source-only keywords and suggest public curated related articles.
- [x] Show credited publisher images/diagrams on curated feed cards and prepare a NotebookLM study brief for manual import.
- [x] Add dedicated Upload, Sources, Login, Settings and two-step interest onboarding; local guest mode and an interest-ranked curated view.
- [x] Add optional Firebase Google/anonymous authentication and owner-only Firestore profile rules; live cloud setup awaits a team Firebase project.
- [x] Import the supplied 166-source CSV as an unverified candidate directory; preview only two separately checked official RSS publishers with original links and images when available.
- [x] Give each of the nine curated public articles a more detailed source-linked editorial explanation and one responsive, accessible concept-flow diagram; preserve the separate generated knowledge map.
- [x] API integration tests, backend suite, contract/type checks and frontend build.
- [x] Run browser suites against local servers (map, learning and integration passed with system Chrome and isolated localhost servers).
- [ ] Verify real Gemma generation/chat and live arXiv import (Toolkit credentials not supplied; user requested live verification remain pending).
- [ ] Configure Firebase project/authorized domains/Firestore rules and verify live Google login and profile sync.

**Acceptance:** Complete user flow works without blocking failures in the test environment. **Verification:** 64 backend tests, 19 contract checks, generated types, build and three real-browser suites pass; guest onboarding and live RSS preview were directly checked. External AI inference, Firebase Google login, Firestore sync and live arXiv acceptance are not claimed. See docs/integration.md and docs/auth-and-sources.md.

## M7 — Demo and Submission

**Owner:** All. **Dependencies:** Verified submission-safe experience. **Status: TODO**

- [ ] Stable deployment or reliable local demo; final repository checks.
- [ ] Confirm official video/submission rules; prepare video, architecture explanation and package.
- [ ] Submit before the deadline and retain confirmation.

**Acceptance:** All required materials prepared, verified, and submitted on time. **Verification:** Not run; submission rules not yet checked.

## Deadline checkpoints

**A / submission-safe:** Latest/Timeless, one source-backed reader/summary, interactive map and node explanations, flashcards or MCQs, genuine Gemma processing. Preprocessed source-backed content is allowed. **B / extended:** General PDF upload, live chat, related discovery, dynamic graphs, NotebookLM handoff, admin dashboard and personalization only when A is stable. M0 does not implement either checkpoint in full.
