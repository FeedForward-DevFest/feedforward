[feedforward-architecture.md](https://github.com/user-attachments/files/33917020/feedforward-architecture.md)# FeedForward

**Discover. Understand. Remember.** Educational discovery for the GDG DevFest Education Path.

M6 implementation: responsive discovery feed and reader, nine curated posts,
private PDF/arXiv imports, generation controls with job progress, knowledge maps,
cited chat, flashcards/quizzes, a manual NotebookLM source handoff and protected
operations metrics. Guest onboarding, an interest-ranked view, Google login
integration (configuration required), a separate Upload page, and official RSS
publisher previews are included. AI supports Ollama or UF NaviGator Gemma 4.
Each of the nine curated articles also has a manually sourced deeper explanation
and a four-stage teaching diagram; these are not generated for private uploads.
Real model verification remains pending; see [integration notes](docs/integration.md).
The main feed remains curated. Private session data is memory-only; no
Firebase project or deployment has been configured.

[Uploading # FeedForward — Current Architecture

```mermaid
flowchart TB
    subgraph SOURCES[Research Sources]
        RSS[Selected Official RSS Feeds]
        ARXIV[arXiv Research Papers]
        PDF[User PDF Uploads]
        CURATED[Curated Article Catalog]
        DIRECTORY[Publisher Directory]
    end

    subgraph CLIENT[Frontend — React / TypeScript / Vite]
        FEED[Latest & Timeless Feed]
        READER[Article Reader]
        SEARCH[Search & Interests]
        LEARN[AI Chat / Knowledge Graph / Quizzes]
        ADMIN[Admin Metrics]
    end

    subgraph SERVER[Backend — FastAPI / Python]
        API[REST API]
        INGEST[Ingestion & PDF Extraction]
        ARTICLES[Article & Source Services]
        JOBS[AI Generation Jobs]
        METRICS[Pipeline Metrics]
    end

    subgraph MODELS[Gemma Inference — Configurable]
        NAV[UF NaviGator API]
        OLLAMA[Local Ollama]
    end

    subgraph STATE[Current Runtime State]
        MEM[In-Memory Articles / Jobs / Generated Artifacts]
        LOCAL[Browser Local Storage — Preferences]
    end

    subgraph OPTIONAL[Optional / Not Yet Fully Configured]
        FIREBASE[Firebase Auth / Firestore]
        CLOUD[Cloud Hosting & Persistent Storage]
    end

    RSS --> INGEST
    ARXIV --> INGEST
    PDF --> INGEST
    CURATED --> ARTICLES
    DIRECTORY -.-> INGEST
    INGEST --> ARTICLES
    ARTICLES --> MEM
    JOBS --> MEM
    JOBS --> NAV
    JOBS --> OLLAMA
    CLIENT -->|HTTP / JSON| API
    API --> ARTICLES
    API --> INGEST
    API --> JOBS
    API --> METRICS
    FEED --> READER
    READER --> LEARN
    SEARCH --> LOCAL
    API -.-> FIREBASE
    SERVER -.-> CLOUD

    classDef planned fill:#f9fafb,stroke:#9ca3af,stroke-dasharray:5 5,color:#374151;
    class FIREBASE,CLOUD planned;
```

<img width="772" height="592" alt="image" src="https://github.com/user-attachments/assets/d1d80a2e-f080-4af6-b9ea-16a5ace1e885" />


**Legend:** Solid arrows represent implemented data or request paths. Dashed arrows indicate candidate sources or optional/planned integrations. Gemma requires a configured provider and working credentials.

**Current limitations:** Publisher directory entries do not mean all publishers are automatically scraped. Runtime state is in memory, and deployment and Firebase setup require configuration.
feedforward-architecture.md…]()



## Start here

Future sessions: read [NOW.md](NOW.md), then your file in `context/` and [API contracts](docs/api.md). [PROJECT.md](PROJECT.md) preserves the full supplied kickoff specification. Stop at the assigned milestone.

## Local setup (macOS/Linux)

Prerequisites: Git; Node 24 LTS recommended (`nvm use` with nvm installed), Node >=22.12; Python >=3.12. Verified runtime details are recorded in HANDOFF.md. Install dependencies from the committed locks. No API keys, Google account, Ollama, or `.env` file is required for M0.

```bash
git clone https://github.com/FeedForward-DevFest/feedforward.git
cd feedforward
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
npm --prefix frontend ci
```

Backend, from the repository root:

```bash
backend/.venv/bin/python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload --no-access-log
```

Frontend, in a second terminal from the repository root:

```bash
npm --prefix frontend run dev
```

Open http://127.0.0.1:5173. Vite proxies `/api` to port 8000. Browse Latest/Timeless, filter the collection, and select an article to read its learning notes and original sources. Reader links use `#document=<id>`. API docs: http://127.0.0.1:8000/docs. Backend startup validates fixtures and public document references.

```bash
curl http://127.0.0.1:8000/health
curl 'http://127.0.0.1:8000/api/feed?mode=timeless&limit=1&offset=0'
```

Optional configuration: `.env.example` documents server environment variables (export them in your shell; no dotenv loader is installed). Frontend-only `VITE_API_BASE_URL` goes in `frontend/.env.local` if needed and is public. Never place secrets in `VITE_*`. Production builds require a configured API origin or same-origin `/api` routing; Vite's development proxy is not part of the static build.

The new login page works in local guest mode without setup. To enable Google
sign-in and cloud-synced interests, follow [Firebase setup and source policy](docs/auth-and-sources.md).
The supplied publisher CSV is a candidate directory; only two separately
verified official RSS feeds are live. No blanket scraping is enabled.

Windows: use `py -m venv backend/.venv` and replace `backend/.venv/bin/python` with `backend/.venv/Scripts/python.exe`; Windows startup has not been verified here.

## Verify

M4 adds the knowledge map to the article reader. Open the Attention Is All You Need
article in Timeless to explore the manual sample map. Select a concept to see its
definition, neighbors and citations, or ask a contextual question. M5 adds article
questions, flashcard reveal/navigation and scored quizzes. AI answers require a
running Ollama model; missing models display an explicit error. See docs/chat-revision.md.
Owner-scoped generated graphs are used when available; other
articles show source notes when no map exists.

With the frontend dev server running, run the browser checks:

```bash
# Install Chromium with `npx --prefix frontend playwright install chromium`,
# or point CHROMIUM_PATH at an existing Chromium installation.
CHROMIUM_PATH=/usr/bin/chromium npm --prefix frontend run test:map
```

```bash
backend/.venv/bin/python -m pytest -q backend/tests
backend/.venv/bin/python scripts/export_contracts.py --check
npm --prefix frontend run types:check
npm --prefix frontend run build
```

The Python models are canonical. To change a contract deliberately, edit `backend/app/models/contracts.py`, regenerate both artifacts, and run all checks:

```bash
backend/.venv/bin/python scripts/export_contracts.py
npm --prefix frontend run types:generate
```

Commit generated JSON Schema/OpenAPI, TypeScript, and lock files together. JSON Schema validates shape; Pydantic additionally validates graph/source references, quiz options, and job lifecycle. Run server validation before publishing model output.

## Structure

```text
context/       Four independent developer handoffs
contracts/     Generated JSON schemas + planned OpenAPI
frontend/      React, Vite, TypeScript, Tailwind, Lucide
backend/app/   API, models, fixture service, logging; future layer boundaries
backend/tests/ API and contract validation
fixtures/      Manual, source-backed example records
scripts/       Contract and frontend type generation
docs/          API semantics, architecture, deployment plan
.github/       Foundation CI workflow
```

React Flow, PyMuPDF, model providers and client-side Firebase integration are
implemented. Firestore/Auth setup, Firebase Hosting and Cloud Run remain deferred.
See [MILESTONES.md](MILESTONES.md)
for acceptance criteria and ownership. The repository is private; teammates
need collaborator or organization access before cloning.
