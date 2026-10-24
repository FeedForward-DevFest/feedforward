# Graph / interactive learning workstream

M0 defines Graph/Node/Edge, Flashcards and Quiz in backend/app/models/contracts.py; JSON schemas are under contracts/ and frontend types are generated. See docs/api.md, fixtures/sample_graph.json and the revision fixtures. Graph uses node_id, edge_id, source_node_id, target_node_id; adapt these to React Flow's id/source/target in the UI layer without changing the contract.

M4 assignment: install React Flow, lay out nodes, display labels and definitions, select/highlight neighbors, and show relationship explanations. Use valid manual fixture output until M3 generation is ready. Graph positions are presentation state, not model-generated code. Reject dangling edges/duplicate IDs and provide a readable list fallback if graph generation fails. Keep source references visible.

M5 joint assignment: source-grounded node questions and flashcard/MCQ interactions with scores and explanations. Correct answers use zero-based indices into exactly four options. The M0 fixture has one card/question for schema validation; the MVP targets about five each. Coordinate with AI/frontend owners; do not overwrite their context.
