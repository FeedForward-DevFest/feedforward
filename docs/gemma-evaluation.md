# Gemma M3 evaluation

The M3 default is Ollama `gemma3:1b`, selected for this CPU-only machine (5
Xeon cores, 33 GiB RAM). Ollama 0.12.7 was downloaded from its GitHub release
and verified against the release's SHA-256 file. The server detected CPU-only
inference. The model pull could not run because the current environment blocks
`registry.ollama.ai`; the domain has been added to the environment draft.

After publishing that network setting, reproduce the evaluation:

```bash
OLLAMA_MODELS=/tmp/feedforward-ollama/models /tmp/feedforward-ollama/bin/ollama pull gemma3:1b
OLLAMA_MODEL=gemma3:1b backend/.venv/bin/python scripts/evaluate_gemma.py
```

The script uses the source-backed Attention fixture, performs real generation,
validates the summary/graph/five-card/five-question bundle through production
code, and prints bounded non-content metrics: provider, exact model, duration,
token counts, artifact counts, source version, prompt version and cache key.
It does not print source text or generated learning content.
