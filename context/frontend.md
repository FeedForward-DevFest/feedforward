# Frontend workstream

Read NOW.md, then docs/api.md and docs/auth-and-sources.md for the current M6
experience/discovery extension. App.tsx keeps the existing feed/reader and adds
hash-routed Login, Interests, Settings, Upload and Sources pages. Login supports
local guest without setup; Firebase Google/anonymous login activates only with
public web config and has not been live-tested. Identity/preferences live in
services/identity.ts; Firestore rules are owner-only. Onboarding caps fields and
related topics at five each. “For you” reorders the nine curated posts; it does
not add new posts. SourceDiscovery shows publisher RSS previews and an unverified
candidate directory without claiming all sources are scraped. The prior reader,
upload, map, chat, revision and NotebookLM features remain. EditorialGuide adds
three explanatory paragraphs, one four-stage accessible flow diagram, a takeaway,
a caveat and the original-source link to each of the nine curated public readers.
Its manually checked content lives in `src/content/editorialGuides.ts`; it never
pretends to describe a private upload or live RSS preview. Run `test:editorial`
against the local Vite/API servers for all-nine and mobile coverage.

Checks and limitations: see docs/HANDOFF.md. Important boundary: Firebase user
identity does not grant access to private backend uploads; ff_session does.
