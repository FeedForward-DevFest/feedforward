# Frontend workstream

M1 adds a responsive three/two/one-column educational feed and in-app document reader. Entry: App.tsx; requests: services/api.ts; styling: styles.css. Read NOW.md and docs/api.md first.

Latest/Timeless show nine curated records total. Text search and topic filters apply to the loaded collection. Reader deep links use #document=<id>, support browser navigation, restore feed focus/scroll, and show notes, limitations, and original sources. Dates display month/year because one source supplies month precision only. No live ingestion, model calls, preference persistence, or later learning tools.

Public GET /api/documents/{document_id} resolves fixtures; missing/private documents return 404. Startup checks every post has a public document and resolving sources. Pydantic model shapes are unchanged; OpenAPI implementation flags regenerated.

Verification: 40 backend tests, frontend build, schema/type drift checks, browser Latest/Timeless, reader, return focus and search empty state. Git publication remains blocked by missing private-repository credentials.

Next: M2 official-source ingestion and refresh; broader subject coverage; M3 level-adapted generation after explicit assignment.
