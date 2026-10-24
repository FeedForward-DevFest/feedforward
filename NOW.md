# Active context

- **Milestone:** M6 implementation complete; browser and live-provider acceptance remain pending. See docs/integration.md.
- **Owner:** Integration. User explicitly assigned M6 and requested UF NaviGator Gemma 4 support; live verification deferred by user choice.
- **Working code:** Feed/reader, PDF/arXiv import UI, job polling/reconnect, generation controls, summary/map/chat/revision refresh, NotebookLM source bundle, protected metrics API/dashboard.
- **Provider:** AI_PROVIDER=navigator selects UF Toolkit with NAVIGATOR_MODEL=gemma-4-31b-it and server-only NAVIGATOR_TOOLKIT_API_KEY. Ollama remains default. No key is committed or automatically loaded from .env.
- **Contracts:** Python canonical; navigator added to generation provenance and schemas/types regenerated. Related and metrics operations marked implemented.
- **Verified here:** 62 backend tests, 17 contract checks, generated types, production build. Integration test uses the real routes/provider adapter with external inference simulated.
- **Pending:** New browser integration suite plus existing map/learning suites were not run; local server launch approval was declined. Real Gemma/UF API access and live arXiv import remain unverified.
- **Limits:** Single-process, memory-only private data/jobs/cache/metrics. Admin bearer secret required (minimum 32 characters); no Firebase login or deployment. NotebookLM is a manual handoff, not an API integration.
- **Next:** Configure the chosen provider, start backend/Vite, run browser suites and scripts/evaluate_gemma.py plus scripts/evaluate_chat.py. Complete M6 acceptance before M7 demo/submission.
