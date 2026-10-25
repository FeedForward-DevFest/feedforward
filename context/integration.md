# Integration workstream — M6

Read NOW.md, docs/integration.md, docs/api.md and docs/auth-and-sources.md.
The M6 experience/discovery extension adds two Python-canonical public source
routes, generated schema/types, a candidate catalog copied from the supplied
CSV, and two explicit official-RSS connectors. CSV rows are untrusted data, not
scrape authorization. The backend fetches neither private uploads nor arbitrary
CSV URLs for discovery. The frontend displays RSS provenance and source links.

The existing PDF/arXiv → automatic beginner generation, source-only keywords,
related reading, NotebookLM brief, protected metrics, and UF NaviGator adapter
remain. Firebase authentication/preferences are client-side and optional; PDF
ownership stays on the backend's signed cookie. No Firebase project or live
Gemma key was supplied. See docs/HANDOFF.md for actual test results and next
three tasks; do not claim live Firebase or model acceptance.
