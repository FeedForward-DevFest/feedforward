# Accounts, interests, and publisher discovery

## Firebase setup (team action required)

The login and onboarding UI works as a local guest without Firebase. Google sign-in is intentionally disabled until the team creates a Firebase project; no project or credentials have been supplied or deployed. To enable it:

1. Create a Firebase project and register a **Web app** in the [Firebase console](https://console.firebase.google.com/). Copy only its public web configuration into `frontend/.env.local`, using `frontend/.env.example` as the template: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID`. Do not use a service-account key or put private API credentials in `VITE_*` variables.
2. In Authentication → Sign-in method, enable **Google** and **Anonymous**. Add the local/deployed app domains to Authentication → Settings → Authorized domains as appropriate. Restart Vite after changing `.env.local`.
3. Create a Cloud Firestore database. Deploy the committed `firestore.rules` for owner-only `learner_profiles/{uid}` access (for example, with your team's Firebase CLI configuration). Until Firestore and these rules are active, the app labels preferences as saved on this device only.
4. Test Google sign-in, a new account's two-step interest picker, return login, anonymous guest, and Firestore persistence in the configured project. This live test is **pending**.

Onboarding asks for up to five broad fields, then up to five related topics. “For you” reorders the existing curated feed by interest overlap; it does not generate or ingest new posts. Anonymous Firebase users can be linked to Google on the same device. With no Firebase config, guest identity/preferences use local storage and do not sync. Firebase authentication currently covers UI identity and preferences only: the FastAPI PDF/AI backend retains its separate `ff_session` cookie, so Firebase sign-in does **not** make private uploads available across devices. Do not claim otherwise or use Firebase identity for backend authorization without a coordinated contract/security change.

## Publisher discovery

`fixtures/priority_sources.csv` contains 166 publisher candidates from the supplied list. Every row is `candidate_unverified`; importing the list does not grant scraping permission or certify content. The Sources page provides a searchable directory, while two publishers (Google Research and Cloudflare) have separately checked official RSS feeds and robots permissions. `/api/source-previews` fetches those feeds on demand, limits size and time, enforces HTTPS/same-publisher article URLs, and caches results briefly. Each card links to the original publication and labels its official-RSS provenance. Feed failures leave the curated feed intact and report unavailable publishers. Publisher-provided images are shown when present, with a source link; absence of an image does not block a card.

To add a source, verify its current official feed URL and robots policy, article/image host boundaries, and content rights. Add it to the explicit allowlist with tests; do not turn all CSV rows into uncontrolled scraping targets. Live previews are links and publisher excerpts, not generated summaries or private uploads.
