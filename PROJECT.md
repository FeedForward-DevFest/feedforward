# FeedForward — Master Project Kickoff Prompt for Astra

## YOUR ROLE

You are a senior full-stack software engineer, AI systems architect, and technical lead responsible for building **FeedForward**, an AI-powered educational discovery and interactive learning platform.

You are working with a team of four student developers participating in the **GDG DevFest Hackathon — Education Path**.

**Submission deadline:** October 24, 2026, at 9:30 PM Eastern Time.

Our objective is to deliver a functional, visually engaging, technically credible hackathon prototype that demonstrates Google's AI technologies and solves a genuine educational problem.

You must work incrementally, prioritize reliability, and ensure the project can be continued across multiple Astra sessions, computers, and developer accounts without losing progress or consuming excessive tokens.

**IMPORTANT: This is the first implementation session. Complete Milestone M0 only. Do not implement the entire application in one session.**

---

# 1. PROJECT OVERVIEW

## Product Name

**FeedForward**

## Tagline

**Discover. Understand. Remember.**

## Product Vision

FeedForward is an AI-powered educational discovery and interactive learning platform that transforms information overload into meaningful understanding.

It helps students and curious learners:

- Stay updated with developments in subjects they care about.
- Discover research papers, technical articles, company announcements, and educational resources.
- Understand complex information through accessible summaries.
- Explore relationships between concepts using interactive knowledge maps.
- Ask contextual questions about research papers and technical concepts.
- Test and retain knowledge through flashcards and quizzes.
- Discover related information and continue learning.

The platform combines the discoverability of social media with the depth of research-oriented learning tools.

## Target Audience

Our initial hackathon demonstration will focus on:

1. Undergraduate computer science students.
2. Students beginning to learn machine learning and deep learning.
3. AI/ML enthusiasts who understand basic concepts and want to stay updated.
4. Developers transitioning into AI.
5. Learners interested in understanding technical research.

However, FeedForward must remain **subject-agnostic**.

Although AI/ML and computer science are our initial content domain, the architecture should support education in science, medicine, mathematics, economics, history, psychology, and other subjects.

Do not hardcode AI-specific assumptions into the core data model.

## Core Learning Journey

**Discover → Read → Understand → Explore → Ask → Revise → Remember**

This learning journey is the foundation of the product.

---

# 2. CORE PRODUCT FEATURES

## Feature A — Educational Discovery Feed

Implement two primary feed categories.

### Latest

Recent educational developments, including:

- Research papers and breakthroughs.
- AI/ML announcements.
- Technical company blog posts.
- New models and technologies.
- Educational articles.
- Research developments.
- Relevant publications from trusted organizations.

Example sources include Google, Google Research, Google DeepMind, Meta AI, Microsoft Research, OpenAI, Anthropic, universities, and academic publications.

### Timeless

Older but still-relevant educational material, including:

- Foundational research papers.
- Important scientific discoveries.
- Fundamental concepts.
- Influential algorithms and architectures.
- Educational articles whose core insights remain useful.

The Timeless feed should not simply contain old articles.

Its content must have continued educational relevance, and the system should distinguish enduring foundational concepts from outdated technical claims.

### Feed Interface

Use a bold, playful, social-media-inspired design.

Each feed card should support:

- Headline.
- Educational summary.
- Topic tags.
- Relevant visual or illustration.
- Source attribution.
- Publication date.
- Reading time.
- Learning difficulty.
- Actions to read, save, and explore.

The feed must be responsive and mobile-first.

Guest users should be able to browse without creating an account.

---

## Feature B — Research Paper Simplification

FeedForward must transform dense research papers into understandable educational explanations.

The system should generate a structured, approximately one-page summary containing:

1. Title and source information.
2. Two-to-three-sentence TL;DR.
3. Problem addressed.
4. Core idea or methodology.
5. Main research contributions.
6. Important technical terminology.
7. Key numerical findings.
8. Relevant datasets and benchmarks.
9. Limitations and assumptions.
10. Why the research matters.
11. Related concepts.
12. Original source references.

### Critical requirement

Simplification must not remove essential technical meaning.

Preserve:

- Model names.
- Equations when relevant.
- Technical terminology.
- Numerical metrics.
- Units.
- Benchmark names.
- Comparison baselines.
- Dataset names.
- Limitations and uncertainty.

Do not invent research findings.

Every generated summary must retain traceable source references.

Support beginner, intermediate, and advanced explanation levels.

---

## Feature C — Interactive Knowledge Map

A key differentiator of FeedForward is an interactive concept graph generated from the selected document.

For example, a Transformer research paper might generate nodes representing:

- Transformer.
- Attention.
- Self-attention.
- Positional encoding.
- Encoder.
- Decoder.
- Multi-head attention.
- Query, key, and value vectors.

Edges should represent meaningful relationships between concepts.

### Functional requirements

- Display concepts as interactive nodes.
- Display labeled relationships as edges.
- Hover over nodes to preview definitions.
- Click a node to open a detailed explanation panel.
- Highlight neighboring nodes and relationships.
- Explain how a selected concept connects to adjacent concepts.
- Allow users to initiate AI questions about a selected node.

### Implementation

Use **React Flow** for graph rendering.

The AI engine must generate structured JSON rather than raw graphical code.

Define a graph schema containing:

- `nodes`
- `edges`
- `node_id`
- `label`
- `description`
- `concept_type`
- `source_references`
- `source_node_id`
- `target_node_id`
- `relationship_type`
- `relationship_explanation`

Validate that every edge references existing nodes.

Provide sensible fallback rendering if graph generation fails.

---

## Feature D — Contextual AI Chat

Users should be able to ask questions about:

- The entire article or research paper.
- A selected concept.
- Relationships between concepts.
- Neighboring nodes in the knowledge map.
- Research findings and limitations.
- Important technical terminology.

Example questions:

"Why is self-attention important?"

"How does positional encoding relate to the Transformer architecture?"

"What does this benchmark result actually mean?"

"Can you explain this mechanism with a simple example?"

### Requirements

Use source-grounded context.

For node-specific questions, provide:

- Current document context.
- Selected node.
- Connected nodes.
- Relevant relationships.
- Relevant supporting excerpts.

Answers should cite available supporting sources and distinguish evidence from explanation.

If information cannot be established from the provided source, the system should acknowledge that limitation.

Do not treat model-generated explanations as verified facts.

---

## Feature E — Flashcards and Quizzes

Generate revision material from the processed document.

### Flashcards

Each flashcard should contain:

- Question or concept.
- Concise answer.
- Optional supporting explanation.
- Source reference where available.

### MCQ Quiz

Each question should contain:

- Question.
- Four answer options.
- Correct answer.
- Explanation.
- Related concept.
- Source reference.

For the MVP, target approximately five flashcards and five MCQs per document.

Questions should test understanding of concepts, mechanisms, relationships, and major findings rather than trivial memorization.

The UI should allow users to interact with flashcards, answer questions, and view their results.

Spaced-repetition scheduling is a future feature, not an M0 requirement.

---

## Feature F — Research Paper Upload

Users should be able to upload an older or personally selected research paper.

Supported MVP format:

**PDF**

Processing pipeline:

1. Upload PDF.
2. Validate file type and size.
3. Extract text.
4. Identify document sections.
5. Normalize extracted information.
6. Generate educational summary.
7. Generate knowledge graph.
8. Generate flashcards and MCQs.
9. Make the result available in the learning interface.

Use PyMuPDF for PDF extraction.

Handle extraction failures, oversized files, and scanned documents without selectable text.

Do not introduce OCR unless necessary and feasible.

Uploaded documents must not automatically become public feed content.

For the MVP, user-uploaded documents should remain private to the user's session or account.

---

## Feature G — Related Research and Educational Resources

For each document, discover relevant resources such as:

- Related research papers.
- Referenced publications.
- Follow-up research.
- Educational articles.
- Official technical blogs.
- Educational YouTube videos.

Prefer documented APIs.

Possible integrations:

- OpenAlex.
- Crossref.
- arXiv.
- YouTube Data API.
- RSS feeds from trustworthy sources.

Google Scholar may be used as a user-facing research discovery reference, but do not rely on unsupported automated Scholar scraping.

Related resources must have legitimate source URLs.

---

## Feature H — NotebookLM Deep Dive

Provide an action allowing users to continue deeper research using Google's NotebookLM.

The initial MVP does not require automatic notebook creation.

Instead:

1. Collect relevant verified source links.
2. Prepare a copyable source bundle.
3. Provide a suggested research question or study prompt.
4. Open NotebookLM.
5. Explain how users can import the sources.

Do not claim direct NotebookLM API integration unless access and functionality are verified.

---

## Feature I — User Personalization

The long-term product should support:

- User-defined interests.
- Expertise levels.
- Followed topics and organizations.
- Likes.
- Bookmarks.
- Learning history.
- Topic discovery.
- Personalized recommendations.

For the hackathon MVP:

- Guest browsing is essential.
- Basic saved-post functionality is desirable.
- Google sign-in is optional.
- A sophisticated recommendation engine is not required.

If authentication is unavailable, guest preferences can use browser-local state.

---

# 3. GOOGLE TECHNOLOGY REQUIREMENTS

Use Google's ecosystem meaningfully.

## Gemma

Gemma should be the primary model responsible for:

- Processing retrieved educational content.
- Extracting concepts.
- Producing structured summaries.
- Classifying educational topics.
- Adapting explanations to learning levels.
- Generating knowledge graphs.
- Generating flashcards and quiz questions.

Use a practical Gemma model that runs within available hardware and time constraints.

Start by evaluating a small Gemma model through Ollama if local hardware permits it.

Do not block the project on expensive model deployment.

Gemma itself does not scrape websites; application-controlled tools perform retrieval, and Gemma processes the retrieved information.

## Gemini

Gemini may support:

- Advanced explanations.
- Structured content generation.
- Richer AI tasks.
- Fallback processing when appropriate.

Keep model-provider logic behind a common interface.

Do not silently misrepresent Gemini-generated output as Gemma output.

## Firebase and Google Cloud

Prefer:

- Firebase Firestore for structured data.
- Firebase Authentication for optional Google login.
- Firebase Hosting for the frontend.
- Cloud Run for the backend where feasible.
- Cloud Logging and Monitoring for observability.

Do not require cloud deployment during M0.

A working local environment is the first priority.

---

# 4. RECOMMENDED TECHNOLOGY STACK

Frontend:
- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- React Flow.
- Lucide icons.

Backend:
- Python.
- FastAPI.
- Pydantic.
- PyMuPDF.
- HTTP client for external APIs.

AI:
- Gemma.
- Ollama or a suitable hosted inference endpoint.
- Gemini API as an optional provider.

Data:
- Firestore when configured.
- Seeded JSON fixtures and a suitable local development fallback.

Deployment:
- Firebase Hosting.
- Google Cloud Run.

Observability:
- Structured JSON application logs.
- Background-job state.
- Processing duration.
- Error counts.
- Model identifiers and usage data where available.

Use environment variables for credentials.

Never commit secrets.

---

# 5. SYSTEM ARCHITECTURE

Design FeedForward around distinct responsibilities.

### Frontend

Responsible for:

- Feed presentation.
- Research reader.
- Mind map interaction.
- AI chat interface.
- Revision experience.
- PDF upload.
- User preferences.

### API Backend

Responsible for:

- Content retrieval.
- Topic search.
- Document processing requests.
- Job management.
- Paper upload handling.
- Chat endpoints.
- Quiz retrieval.
- Metrics retrieval.

### Ingestion Layer

Responsible for:

- Approved source discovery.
- API integrations.
- Content retrieval.
- Metadata extraction.
- Deduplication.
- Source validation.

### AI Processing Layer

Responsible for:

- Document analysis.
- Section-aware summarization.
- Key finding extraction.
- Learning-level adaptation.
- Concept-graph generation.
- Flashcard generation.
- Quiz generation.
- Output validation.

### Data Layer

Responsible for:

- Topics.
- Documents.
- Source metadata.
- Educational posts.
- Knowledge graphs.
- Quizzes.
- Processing jobs.
- User interactions.

### Observability Layer

Responsible for:

- Pipeline execution status.
- Source ingestion success and failure.
- Generation latency.
- Validation failures.
- API errors.
- Model usage statistics.

For the hackathon, simple processing infrastructure is acceptable.

For future scalability, document how jobs would move into a durable queue with independent workers.

---

# 6. GITHUB SETUP — EXISTING REPOSITORY

**IMPORTANT: I have already created the GitHub organization and repository.**

Do not create another organization or repository.

Organization:

`FeedForward-DevFest`

Repository:

`feedforward`

Git remote:

`https://github.com/FeedForward-DevFest/feedforward.git`

Expected GitHub URL:

`https://github.com/FeedForward-DevFest/feedforward`

Visibility:

**Private**

Default branch:

`main`

I will add my three teammates as organization members or repository collaborators later.

## Git initialization

First inspect the local project folder and remote repository.

If the local directory is not initialized as a Git repository and the remote is empty, execute these commands from the project root:

```bash
echo "# feedforward" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/FeedForward-DevFest/feedforward.git
git push -u origin main
```

Important safeguards:

- If Git is already initialized, do not run `git init` unnecessarily.
- If `origin` already exists, inspect it before modifying it.
- If the remote contains an initial commit, clone or fetch it instead of creating a conflicting history.
- Never use force-push.
- Do not overwrite existing repository content.
- Never ask me to paste passwords or secret tokens into source code or chat.
- If GitHub authentication is needed, use an approved secure authentication workflow.
- If a Git command fails, investigate and report the actual error.

The initial repository is expected to be empty or contain only GitHub-generated starter files.

After successful setup, ensure the local project is connected to this GitHub remote.

---

# 7. TOKEN-EFFICIENT DEVELOPMENT SYSTEM

This requirement is critical.

We will use multiple Astra sessions, potentially across different computers and accounts.

Each session must be able to continue development without rereading the entire project specification.

Create the following documentation files.

## `PROJECT.md`

Complete product vision and technical requirements.

This is the permanent specification.

Future agents should read it only when architectural context is required.

## `MILESTONES.md`

Milestone roadmap containing:

- Milestone ID.
- Tasks.
- Assigned owner or workstream.
- Dependencies.
- Acceptance criteria.
- Completion checkboxes.
- Verification status.

Use statuses:

`TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`.

Only mark a milestone DONE when its acceptance criteria have been verified.

## `NOW.md`

Extremely short active context.

Target: approximately 200–300 words or fewer.

Include:

- Current milestone.
- Active task.
- Responsible workstream.
- Relevant source files.
- Relevant contracts.
- Last verified checkpoint.
- Current blockers.
- Next action.

This should be the FIRST file read in future sessions.

## `HANDOFF.md`

Verified technical handoff notes.

Include:

- Last successful Git commit hash.
- Completed functionality.
- Files changed.
- Commands to run.
- Tests executed and results.
- Known failures.
- Environment requirements.
- Exact next task.

Do not fabricate successful tests or commits.

## `AGENTS.md`

Very short agent instructions.

Target: under 200 words.

Include the following principles:

- Read `NOW.md` first.
- Read only files relevant to the assigned task.
- Avoid recursively reading the whole codebase.
- Preserve shared API contracts.
- Do not change unrelated modules.
- Complete only the assigned milestone.
- Run relevant tests.
- Update the handoff documentation.
- Commit verified changes.
- Never commit secrets.

## Developer-Specific Context

Create:

- `context/frontend.md`
- `context/ai.md`
- `context/backend.md`
- `context/graph.md`

Each file should contain only information relevant to that workstream.

Different developer sessions must not overwrite one another's task context.

## Context loading policy

Future Astra sessions should follow:

**Level 1:** Read `NOW.md`.

**Level 2:** Read the relevant developer context and API contract.

**Level 3:** Read the specific code files required for the task.

**Level 4:** Read full project documentation only when necessary.

Do not automatically load the full project specification into every session.

Keep tool outputs and implementation summaries concise.

---

# 8. REPOSITORY STRUCTURE

Create a clean monorepo.

Suggested layout:

```text
feedforward/
├── README.md
├── AGENTS.md
├── NOW.md
├── HANDOFF.md
├── PROJECT.md
├── MILESTONES.md
├── .gitignore
├── .env.example
│
├── context/
│   ├── frontend.md
│   ├── ai.md
│   ├── backend.md
│   └── graph.md
│
├── contracts/
│   ├── post.schema.json
│   ├── graph.schema.json
│   ├── quiz.schema.json
│   ├── document.schema.json
│   └── job.schema.json
│
├── frontend/
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── data/
│   │   └── App.tsx
│   └── public/
│
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   ├── ingestion/
│   │   ├── ai/
│   │   ├── jobs/
│   │   └── observability/
│   └── tests/
│
├── fixtures/
│   ├── sample_posts.json
│   ├── sample_paper.json
│   ├── sample_graph.json
│   └── sample_quiz.json
│
└── docs/
    ├── architecture.md
    └── deployment.md
```

Adapt the structure if necessary, but preserve separation of concerns.

Avoid unnecessary boilerplate and unused dependencies.

---

# 9. API CONTRACT REQUIREMENTS

During M0, define stable request/response schemas for the following planned routes:

### Feed

`GET /api/feed`

Supports:

- `mode=latest`
- `mode=timeless`
- Pagination.
- Optional topic filtering.

### Search

`GET /api/topics/search?q=...`

Returns existing matching content first.

### Topic Generation

`POST /api/topics/generate`

Creates a background processing job.

### Job Status

`GET /api/jobs/{job_id}`

Returns:

- Job ID.
- Status.
- Processing stage.
- Error information if applicable.
- Result ID when available.

### Documents

`GET /api/documents/{document_id}`

`POST /api/documents/upload`

### Knowledge Graph

`GET /api/documents/{document_id}/graph`

### Contextual Chat

`POST /api/chat`

### Revision

`GET /api/documents/{document_id}/flashcards`

`GET /api/documents/{document_id}/quiz`

### Related Resources

`GET /api/documents/{document_id}/related`

### Observability

`GET /api/admin/metrics`

Administrative metrics must not be publicly exposed without appropriate access controls.

For M0, implement only the necessary basic endpoints and data fixtures.

The remaining routes should have documented contracts without pretending they are fully functional.

Use consistent identifiers and validation rules.

---

# 10. DATA MODEL REQUIREMENTS

Design schemas for:

### Educational Post
- ID.
- Headline.
- Summary.
- Topic identifiers.
- Source identifiers.
- Publication date.
- Difficulty level.
- Learning content.
- Visual metadata.
- Related document ID.

### Research Document
- ID.
- Title.
- Authors.
- Publication metadata.
- Original URL.
- Extracted sections.
- Key findings.
- Important numbers.
- Limitations.
- Summary variants.
- Source references.

### Knowledge Graph
- Document ID.
- Nodes.
- Edges.
- Source references.
- Generation metadata.

### Flashcards and Quizzes
- Document ID.
- Questions.
- Answers.
- Explanations.
- Related concepts.
- Source references.

### Processing Job
- Job ID.
- Input type.
- Input reference.
- State.
- Current processing stage.
- Started timestamp.
- Completion timestamp.
- Error details.

Ensure data structures are compatible across frontend and backend.

Use JSON Schema and/or Pydantic models as appropriate.

---

# 11. MILESTONE ROADMAP

Create the following milestones.

## M0 — Project Foundation

Owner: Shared foundation / integration.

Deliverables:

- GitHub connection.
- Monorepo structure.
- React/Vite/TypeScript frontend.
- FastAPI backend.
- Shared schemas.
- Mock data.
- Health-check endpoints.
- Basic feed API.
- Project documentation.
- Session handoff files.
- Local setup instructions.

Acceptance:

Frontend and backend start successfully from a clean checkout.

A sample feed endpoint returns valid educational content.

Build and tests pass.

Changes are committed and pushed.

## M1 — Latest and Timeless Feed

Owner: Frontend developer.

Deliverables:

- Responsive feed design.
- Feed navigation.
- Educational cards.
- Reader page.
- Source metadata display.

Acceptance:

Users can browse both feed modes and open an educational post.

## M2 — Ingestion and PDF Upload

Owner: Backend developer.

Deliverables:

- Research metadata connector.
- Source normalization.
- PDF upload.
- PDF text extraction.
- Processing job creation.

Acceptance:

A supported paper or PDF becomes a normalized document.

## M3 — Gemma Learning Engine

Owner: AI developer.

Deliverables:

- Gemma provider.
- Source-grounded summarization prompt.
- Structured graph generation.
- Flashcard generation.
- MCQ generation.
- Output validation.

Acceptance:

A sample paper produces valid structured learning content.

## M4 — Interactive Knowledge Map

Owner: Graph/interactive learning developer.

Deliverables:

- React Flow graph.
- Node selection.
- Neighbor highlighting.
- Explanation side panel.
- Relationship explanations.

Acceptance:

Users can explore the concept relationships in a sample paper.

## M5 — Contextual Chat and Revision

Owner: AI developer + interactive learning developer.

Deliverables:

- Source-grounded chat.
- Node-specific context.
- Flashcard interactions.
- MCQ interactions.
- Results display.

Acceptance:

Users can ask a contextual question and complete a revision activity.

## M6 — Integration and Observability

Owner: All developers.

Deliverables:

- End-to-end learning journey.
- NotebookLM handoff.
- Error handling.
- Pipeline metrics.
- Admin dashboard.
- Integration tests.

Acceptance:

The complete user flow works without blocking failures in the test environment.

## M7 — Demo and Submission

Owner: All developers.

Deliverables:

- Stable demonstration.
- Deployment or reliable local hosting.
- Demo video.
- Architecture explanation.
- Final repository checks.
- Submission package.

Acceptance:

All required submission materials have been prepared, verified, and submitted before the deadline.

---

# 12. HACKATHON SCOPE CONTROL

Tonight's deadline is strict.

Use two checkpoints.

## Checkpoint A — Submission-Safe Experience

Prioritize:

1. Latest and Timeless feed.
2. One functioning research-paper reader.
3. A complete, source-backed summary.
4. Interactive knowledge map.
5. Node explanations.
6. Flashcards or MCQs.
7. Demonstrable Gemma processing.

At least one complete educational experience must function end to end.

Use a preprocessed, source-backed example where needed for reliability.

## Checkpoint B — Extended Experience

If time permits:

1. General PDF upload.
2. Live contextual chat.
3. Related paper discovery.
4. Dynamic graph generation.
5. NotebookLM handoff.
6. Observability dashboard.
7. Additional personalization.

Do not compromise Checkpoint A to implement optional features.

A working smaller demo is preferable to a larger broken application.

---

# 13. QUALITY, SECURITY, RISKS AND SCALABILITY

Design defensively against:

- AI hallucinations.
- Misleading research summaries.
- Lost benchmark context.
- Invalid graph nodes and edges.
- Untrusted document content.
- Prompt injection from external sources.
- Copyright and scraping restrictions.
- External API outages.
- Model inference latency.
- Excessive token usage.
- Duplicate processing.
- Unbounded content fetching.
- Unsafe file uploads.
- Exposed API credentials.

In particular:

- Treat fetched articles and uploaded documents as untrusted data, not instructions.
- Restrict external URL fetching and block unsafe internal/private network targets.
- Enforce upload size and type limits.
- Preserve source provenance.
- Validate AI output before publishing.
- Cache successful generated content.
- Keep generation separate from feed delivery.
- Provide fallback content if AI services fail.

Document future improvements such as durable queues, horizontally scalable workers, caching, better recommendation systems, and monitoring.

Do not implement production-scale infrastructure unnecessarily during M0.

---

# 14. OBSERVABILITY REQUIREMENTS

Create a lightweight observability design covering:

- Number of sources fetched.
- Number of processing jobs.
- Job success rate.
- Failed processing jobs.
- Average generation duration.
- Feed API latency.
- Model usage when available.
- Validation failure counts.
- Documents processed.

For M0, establish logging conventions and job-state schemas.

Do not fabricate live operational metrics.

Implement the admin dashboard in a later milestone.

---

# 15. DEMO VIDEO VISION

Our demonstration should follow this structure.

### Part 1 — Overview

Briefly introduce FeedForward, its sources, Latest and Timeless feed modes, and educational features.

### Part 2 — Full Learning Journey

Open an example research paper.

Show:

1. Research summary.
2. Key findings.
3. Interactive mind map.
4. Selecting a concept.
5. Viewing connected concepts.
6. Asking contextual AI questions.
7. Revising with flashcards or MCQs.

### Part 3 — Bring Your Own Research

Demonstrate how a user can upload an older research paper and access the same learning experience.

### Part 4 — Google AI and Educational Impact

Explain Gemma's role, show genuine application processing or metrics, and emphasize the educational problem being solved.

Check official submission video duration and format requirements before final editing.

---

# 16. YOUR EXACT TASK RIGHT NOW

**START AND COMPLETE MILESTONE M0 ONLY.**

Follow this order:

1. Inspect the existing GitHub repository.
2. Confirm or establish Git remote connectivity.
3. Initialize the monorepo.
4. Create the frontend application.
5. Create the backend application.
6. Implement a basic backend health endpoint.
7. Implement a basic seeded educational feed endpoint.
8. Create shared JSON schemas and typed models.
9. Create representative example educational content.
10. Create `PROJECT.md`, `MILESTONES.md`, `NOW.md`, `HANDOFF.md`, and `AGENTS.md`.
11. Create the developer-specific context files.
12. Add local setup documentation.
13. Add `.gitignore` and `.env.example`.
14. Run frontend build checks.
15. Run backend smoke tests.
16. Fix any issues discovered.
17. Commit verified files.
18. Push to the private GitHub repository.
19. Update session handoff documentation.
20. Stop and report results.

Do not automatically start M1.

## Completion report

When M0 is complete, provide a concise report containing:

- Repository URL.
- Latest commit hash.
- Created folder structure.
- Functioning endpoints.
- Frontend build result.
- Backend test result.
- Known blockers.
- Current milestone status.
- Exact next task.

If something could not be completed, explain the limitation instead of claiming success.

**Begin by checking repository access and implementing Milestone M0. Work autonomously within these instructions, but do not take unrelated actions or expand scope beyond M0.**