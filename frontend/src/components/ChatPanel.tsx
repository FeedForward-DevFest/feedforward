import { useEffect, useRef, useState } from 'react';
import type { ChatResponse, Document } from '../types/contracts';
import { askQuestion } from '../services/api';
import './learning.css';

export default function ChatPanel({ document, nodeId, initialQuestion = '' }: { document: Document; nodeId?: string; initialQuestion?: string }) {
  const [question, setQuestion] = useState(initialQuestion);
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [answer, setAnswer] = useState<ChatResponse | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  return <section className="chat-panel" aria-label={nodeId ? 'Concept question' : 'Document questions'}>
    {!nodeId && <h2>Ask about this article</h2>}
    <form onSubmit={async e => {
      e.preventDefault(); if (!question.trim() || busy) return;
      const request = new AbortController(); controller.current?.abort(); controller.current = request;
      const timeout = setTimeout(() => request.abort(), 190000);
      setBusy(true); setAnswer(null); setError('');
      try { setAnswer(await askQuestion({ document_id: document.id, question: question.trim(), selected_node_id: nodeId ?? null, level }, request.signal)); }
      catch (err) { if (controller.current === request) setError(request.signal.aborted ? 'The answer timed out. Please try again.' : (err as Error).message); }
      finally { clearTimeout(timeout); if (controller.current === request) setBusy(false); }
    }}>
      <label>Study question<textarea value={question} disabled={busy} onChange={e => setQuestion(e.target.value)} maxLength={2000} required placeholder="What would you like to understand?"/></label>
      <label>Explanation level<select value={level} disabled={busy} onChange={e => setLevel(e.target.value as typeof level)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
      <button disabled={busy || !question.trim()}>{busy ? 'Finding an answer…' : 'Ask question'}</button>
    </form>
    {busy && <p role="status">Reading the available source excerpts…</p>}
    {error && <p role="alert">{error}</p>}
    {answer && <article className="chat-answer" aria-live="polite"><p><strong>Evidence: {answer.evidence_status}</strong> · {answer.generation.provider === 'manual' ? 'Source availability check' : `${answer.generation.provider} / ${answer.generation.model}`}</p><p className="answer-text">{answer.answer}</p><p>Check explanations against the cited sources; a matching quotation does not verify every claim.</p>{answer.source_references.map(s => {
      const trusted = document.source_references.find(r => r.source_id === s.source_id);
      return trusted ? <a key={s.source_id} href={trusted.url} target="_blank" rel="noopener noreferrer">{trusted.title} ↗</a> : null;
    })}</article>}
  </section>;
}
