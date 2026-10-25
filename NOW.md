# Active context

- **Milestone:** M6 integration extension: automatic beginner generation after import, source-only keywords and related reading, credited article images, prepared NotebookLM study brief. Browser automation and live-provider acceptance remain pending. See docs/integration.md.
- **Owner:** Integration. User explicitly assigned M6 and requested UF NaviGator Gemma 4 support; live verification deferred by user choice.
- **Working code:** Feed/reader with nine credited publisher visuals, PDF/arXiv import with source-only keywords and automatic beginner generation, job polling/reconnect, manual generation controls, summary/map/chat/revision refresh, keyword-ranked related reading, NotebookLM study brief, protected metrics API/dashboard.
- **Provider:** AI_PROVIDER=navigator selects UF Toolkit with NAVIGATOR_MODEL=gemma-4-31b-it and server-only NAVIGATOR_TOOLKIT_API_KEY. Ollama remains default. No key is committed or automatically loaded from .env.
- **Contracts:** Python canonical; navigator added to generation provenance and schemas/types regenerated. Related and metrics operations marked implemented.
- **Verified here:** 62 backend tests, 17 contract checks, generated types, production build; direct browser preview of feed images and study brief. Integration test uses the real routes/provider adapter with external inference simulated.
- **Pending:** Automated browser integration suite could not launch Chrome in this sandbox. Real Gemma/UF API access and live arXiv import remain unverified.
- **Limits:** Single-process, memory-only private data/jobs/cache/metrics. Admin bearer secret required (minimum 32 characters); no Firebase login or deployment. NotebookLM is a manual handoff, not an API integration.
- **Next:** Run browser suites on a local machine with Playwright Chromium, run live Gemma evaluations with a server-only key, and prepare M7 demo/submission.
