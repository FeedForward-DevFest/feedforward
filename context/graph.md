# Graph / interactive learning workstream

M5 replaces question-copy drafts with ChatPanel for node questions, plus reader document questions and Revision flashcard/quiz UI. Test with `npm --prefix frontend run test:learning` and `test:map`, setting CHROMIUM_PATH if needed. UI answers in these suites are intercepted; revision sample remains explicitly manual. See docs/chat-revision.md for current limits.

M4 completed: `frontend/src/components/KnowledgeMap.tsx` adapts existing Graph contracts to React Flow. Reader mounts it per document. Loads owner-scoped generated graph first; only the public Attention sample falls back to the imported, manual fixture. Other articles show source notes and retry. Validates node/edge/source identities before rendering. Concept list provides keyboard access; node/neighbor selection, tooltips, relationship explanations, citations and editable/copyable question drafts work. Chat answers remain M5.

Verification: `CHROMIUM_PATH=/usr/bin/chromium npm --prefix frontend run test:map` with Vite running passes. Generated responses are intercepted in this UI suite; no real model inference is claimed. Build and 45 backend tests pass.

M0 defines Graph/Node/Edge, Flashcards and Quiz in backend/app/models/contracts.py; JSON schemas are under contracts/ and frontend types are generated. See docs/api.md, fixtures/sample_graph.json and the revision fixtures. Graph uses node_id, edge_id, source_node_id, target_node_id; adapt these to React Flow's id/source/target in the UI layer without changing the contract.

M4 assignment: install React Flow, lay out nodes, display labels and definitions, select/highlight neighbors, and show relationship explanations. Use valid manual fixture output until M3 generation is ready. Graph positions are presentation state, not model-generated code. Reject dangling edges/duplicate IDs and provide a readable list fallback if graph generation fails. Keep source references visible.

M5 joint assignment: source-grounded node questions and flashcard/MCQ interactions with scores and explanations. Correct answers use zero-based indices into exactly four options. The M0 fixture has one card/question for schema validation; the MVP targets about five each. Coordinate with AI/frontend owners; do not overwrite their context.
