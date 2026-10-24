# Verified handoff

## M6 integration checkpoint (current)

See [docs/integration.md](docs/integration.md) and [context/integration.md](context/integration.md).
M6 connects imports, job progress and generation to the reader, adds a manual
NotebookLM source handoff and protected operations metrics, and supports UF
NaviGator Gemma 4 through the provider boundary. 62 backend tests, 17 contract
checks, generated type checks and production build pass. External inference is
simulated in integration tests. Browser suites were not run because local
server launch approval was declined. Live Gemma evaluation remains pending by
user choice; live arXiv retrieval is also unverified. M6 is IN_PROGRESS until
those acceptance checks run. Earlier notes below are historical checkpoints.

See [docs/HANDOFF.md](docs/HANDOFF.md) for the current concise status, commands, known issues, changed files and next tasks.

M1 feed and reader implemented and verified locally. Nine source-backed curated posts; official publisher links; public-only document API. No live ingestion or runtime AI generation. M0 fix: `3f58cee`. Resolve the M1 checkpoint with `git log -1 --format=%H -- docs/HANDOFF.md`. Remote publication remains pending authentication.
# M2 implementation update

## M5 implementation checkpoint

Chat endpoint and reader/node questions, flashcard navigation, scored quizzes and explanations are implemented. 52 backend tests, both Chromium suites, contracts/types and build pass. Live browser session/proxy reaches the endpoint and displays the missing-model error. Ollama upgraded to checksum-verified 0.40.11; download now reaches the registry but its blob redirect host returns proxy 403. Exact egress addition and updated runtime setup saved in environment draft. M5 live acceptance remains blocked; docs/chat-revision.md has reproduction steps.

## M4 verified

Reader now includes a React Flow knowledge map, selected concept/neighbor highlighting, definitions, relationship explanations, source citations and a study-question draft action. Public Attention fixture provides the labeled manual fallback; other articles show readable source notes when no graph exists. M5 chat answers remain deferred. Browser suite: `CHROMIUM_PATH=/usr/bin/chromium npm --prefix frontend run test:map` with dev servers running. All browser scenarios, 45 backend tests, contracts/types and build pass. Real Gemma generation remains blocked separately.

See docs/ingestion.md for the new backend API workflow and limits. 42 backend tests and frontend build pass. Live arXiv verification remains pending. Private state is process-local, one worker only; restart clears it. M2 remains IN_PROGRESS until remaining acceptance checks finish.

# M3 implementation update

The Ollama provider, grounded structured learning bundle, validation/cache layer,
generation job and owner-scoped graph/flashcard/quiz endpoints are implemented.
See docs/gemma-evaluation.md. A real Gemma run remains blocked by registry egress;
the required domain is saved in the environment configuration draft.

