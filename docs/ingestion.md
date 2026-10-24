# M2 backend workflow

POST `/api/session` from an allowed Origin first. The signed HttpOnly, Secure,
SameSite=Strict cookie lasts 24 hours. Use HTTPS for API clients (or a browser's
trusted localhost context). POSTs require Origin; private reads require the cookie.
The same-origin Vite proxy carries `/api` requests. No upload UI is included.

POST multipart `file` to `/api/documents/upload` (application/pdf, at most 10 MiB).
Poll GET `/api/jobs/{job_id}`, then GET `/api/documents/{result_id}`.
Identical uploads are deduplicated within an owner session. Failed jobs can retry.
Missing and other owners' jobs/documents return 404. Uploads never enter the feed.
PDFs must have text, be unencrypted, and contain at most 200 pages and 500,000
extracted characters. Sections retain page references. No OCR or AI summary runs.
Absent publication metadata is explicitly labeled; the date is ingestion date.

GET `/api/topics/search?q=...` searches existing public posts with title/topic
matches ranked before summary matches. POST `/api/topics/generate` accepts the
existing topic/level contract but currently retrieves one arXiv abstract and
metadata only; level is reserved for M3. Requires outbound HTTPS access to
`export.arxiv.org`. Retrieval is limited to a fixed host, no redirects, 15-second
network timeouts and a 1 MiB response. Source text remains untrusted.

Development limits: private documents, signed session keys and jobs are stored
only in process memory and disappear on restart. Run one server worker. A process
holds at most 100 jobs and each session at most 10. Original PDF bytes are discarded
after extraction. This is not durable storage or a production worker queue.
