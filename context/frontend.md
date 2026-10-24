# Frontend workstream

M0 provides a small working preview, not the M1 feed/reader deliverable. Read NOW.md, docs/api.md and generated `frontend/src/types/contracts.ts`. Entry: `App.tsx`; HTTP: `services/api.ts`; theme: `styles.css`; dev proxy: `vite.config.ts`.

React/Vite/TypeScript, Tailwind and Lucide are installed. No React Flow until M4. Use `npm --prefix frontend ci`, `run dev`, `run build`, `run types:check`. API is port 8000; Vite is 5173. No API keys in VITE variables. Regenerate types from Python models instead of editing generated TS. Loading, cancellation, retry, empty state and fixture disclosures already exist.

Next assignment (M1): create responsive educational cards and a reader with source metadata, dates, reading time, difficulty, and Latest/Timeless navigation. Coordinate fixture document endpoint with backend. Guest browsing remains required; browser-local saves are optional. Preserve historical caveats, provenance, accessibility and mobile layout. Do not claim AI output or implement later milestones. Update this file only for frontend work; do not overwrite other owners' context.
