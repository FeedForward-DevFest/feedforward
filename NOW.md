# Active context

- **Milestone:** M5 chat/revision implemented and verified with 52 tests and Chromium UI checks. Real Gemma inference awaits blob-storage egress; see docs/chat-revision.md.
- **Owner:** Graph / interactive learning.
- **Working:** Nine curated posts (six Latest, three Timeless), topic/text filters, responsive cards, in-app reader, public document API, citations and caveats.
- **Sources:** frontend/src/App.tsx, frontend/src/styles.css, frontend/src/services/api.ts, backend/app/api/feed.py, backend/app/services/feed.py, fixtures/.
- **Contracts:** Python remains canonical. No model shape changes; planned OpenAPI now marks document GET implemented.
- **Checks:** 45 backend tests, frontend build, contract/type drift checks; M4 browser selection, keyboard navigation, citations, question drafts, generated/fixture labels, invalid/absent graphs and mobile layout checks passed.
- **Boundary:** Curated snapshots, no live source ingestion or model inference. External sources are untrusted; private documents return 404.
- **Next:** Apply the saved model blob-host network addition and run scripts/evaluate_chat.py. M6 needs explicit assignment. Chat connects both article and node questions; flashcards/quizzes support reveal, scoring and reset.
