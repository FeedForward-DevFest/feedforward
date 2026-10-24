"""Real M5 evaluation against the configured model; no mocked responses."""
import json
import sys
from pathlib import Path
from time import perf_counter
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'backend'))
from app.ai.chat import answer_question
from app.models.contracts import Document, Graph
document = Document.model_validate_json((ROOT/'fixtures/sample_paper.json').read_text())
graph = Graph.model_validate_json((ROOT/'fixtures/sample_graph.json').read_text())
started = perf_counter()
answer = answer_question(document, 'What mechanism replaces recurrence in the proposed architecture?', 'beginner', graph, 'attention')
assert answer.generation.provider in ('ollama', 'navigator')
assert answer.source_references and answer.evidence_status in ('supported', 'partial')
print(json.dumps({'model': answer.generation.model, 'provider': answer.generation.provider,
                  'evidence_status': answer.evidence_status, 'citations': len(answer.source_references),
                  'duration_seconds': round(perf_counter()-started, 2)}, indent=2))
