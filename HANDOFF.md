# Verified handoff

See [docs/HANDOFF.md](docs/HANDOFF.md) for the current concise status, commands, known issues, changed files and next tasks.

M1 feed and reader implemented and verified locally. Nine source-backed curated posts; official publisher links; public-only document API. No live ingestion or runtime AI generation. M0 fix: `3f58cee`. Resolve the M1 checkpoint with `git log -1 --format=%H -- docs/HANDOFF.md`. Remote publication remains pending authentication.
# M2 implementation update

See docs/ingestion.md for the new backend API workflow and limits. 42 backend tests and frontend build pass. Live arXiv verification remains pending. Private state is process-local, one worker only; restart clears it. M2 remains IN_PROGRESS until remaining acceptance checks finish.

