"""Run a reproducible M3 Gemma evaluation without printing document content."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'backend'))
from app.ai.generation import generate_learning
from app.models.contracts import Document

document = Document.model_validate(json.loads((ROOT/'fixtures/sample_paper.json').read_text()))
updated, graph, cards, quiz, evidence = generate_learning(document, 'beginner')
print(json.dumps({'provider': updated.generation.provider, 'model': updated.generation.model,
    'generated_at': updated.generation.generated_at.isoformat(), 'summaries': len(updated.summary_variants),
    'nodes': len(graph.nodes), 'edges': len(graph.edges), 'flashcards': len(cards.cards),
    'questions': len(quiz.questions), **evidence}, indent=2, sort_keys=True))
