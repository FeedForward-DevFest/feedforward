# Original M0 fixtures

The original two entries were manually authored and labeled `provider=manual`, `model=null`, `is_fixture=true`. No runtime model processing has run. Their dates are original arXiv submission dates. Sources were checked on 2026-10-24: [Attention Is All You Need](https://arxiv.org/abs/1706.03762) and [Gemma 3 Technical Report](https://arxiv.org/abs/2503.19786).

`sample_paper.json` contains abstract-level editorial notes, not extracted full text or a complete one-page summary. `sample_additional_documents.json` holds the Gemma report metadata so all post document IDs resolve. The two-node graph, one flashcard, and one MCQ exercise contracts only. M3 should produce richer maps and approximately five cards and MCQs. `sample_job.json` is a synthetic queued example, not an operational job. Only `sample_posts.json` is served in M0.

# M1 provenance update

The seven new entries and expanded Gemma notes are AI-assisted editorial paraphrases of official pages checked on 2026-10-24. Citations and source-specific caveats are embedded in each record. The legacy `manual` provider means curated, non-runtime content here; it does not assert that no authoring assistant was used. No full articles, private uploads or live model outputs are stored.

All dates are reference dates. Higgs and SPHEREx overview dates refer to their event/launch; NOAA gives January 2025 only (stored as January 1, displayed as month/year). Source pages can change; automatic refresh belongs to M2.
