# Deployment plan (not performed in M0)

Local startup is the verified priority; see README.md. No Firebase project, service account, model server or Cloud Run service is required for the foundation.

Later: build the frontend with `npm ci && npm run build` inside frontend/, serve frontend/dist via Firebase Hosting with an SPA fallback. Route `/api/**` to Cloud Run **before** the SPA rewrite, or set a public VITE_API_BASE_URL at build time and configure exact allowed origins. Vite's proxy works only in development; preview/static hosting needs explicit API routing.

Containerize the backend with a supported pinned Python runtime, install backend/requirements.txt, copy backend/ and fixtures/ preserving relative paths, and bind uvicorn to 0.0.0.0 on Cloud Run's PORT. Disable raw access logs, use structured Cloud Logging, run as a non-root user, and set resource/concurrency/time budgets. Runtime readiness must not claim model readiness unless checked. Use dedicated service accounts and Secret Manager for credentials; never put secrets in frontend variables or Git.

Configure Firestore and Firebase Auth only when their milestones require them. Authorize private document and child-resource access server-side. Check admin claims for metrics. Use restrictive Firestore/security rules; never deploy test-mode public data access. Durable generation workers and storage should survive instance restarts and scale independently of API reads. Run a real smoke test after deployment and document the exact URL and commit; no deployed URL is claimed by M0.

Fallback for submission: stable local demo with a validated preprocessed paper and measured Gemma run. Add cloud hosting only after submission-safe learning flow works. Check the official hackathon rules before final demo editing/submission.
