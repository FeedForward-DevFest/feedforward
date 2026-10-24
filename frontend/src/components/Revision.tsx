import { useEffect, useState } from 'react';
import type { Document, Flashcards, Quiz } from '../types/contracts';
import { fetchRevision } from '../services/api';
import sampleCards from '../../../fixtures/sample_flashcards.json';
import sampleQuiz from '../../../fixtures/sample_quiz.json';
import './learning.css';

function valid(cards: Flashcards, quiz: Quiz, doc: Document) {
  const refs = new Set(doc.source_references.map(s => s.source_id));
  const citations = (r: unknown) => Array.isArray(r) && r.length > 0 && r.every(id => refs.has(id));
  const text = (s: unknown) => typeof s === 'string' && s.trim().length > 0;
  return cards?.document_id === doc.id && quiz?.document_id === doc.id && cards.generation && quiz.generation &&
    Array.isArray(cards.cards) && cards.cards.length > 0 && Array.isArray(quiz.questions) && quiz.questions.length > 0 &&
    new Set(cards.cards.map(c => c?.id)).size === cards.cards.length && new Set(quiz.questions.map(q => q?.id)).size === quiz.questions.length &&
    cards.cards.every(c => c && text(c.id) && text(c.question) && text(c.answer) && (c.explanation === null || text(c.explanation)) && citations(c.source_references)) &&
    quiz.questions.every(q => q && text(q.id) && text(q.question) && text(q.explanation) && citations(q.source_references) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(text) && new Set(q.options.map(o => o.trim().toLowerCase())).size === 4 && Number.isInteger(q.correct_answer_index) && q.correct_answer_index >= 0 && q.correct_answer_index < 4);
}

export default function Revision({ document }: { document: Document }) {
  const [data, setData] = useState<{ cards: Flashcards; quiz: Quiz; sample: boolean } | null>(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    const controller = new AbortController(); setStatus('loading'); setData(null);
    setIndex(0); setRevealed(false); setChoices({}); setSubmitted(false);
    fetchRevision(document.id, controller.signal).then(([cards, quiz]) => {
      if (!valid(cards, quiz, document)) throw new Error('Invalid revision');
      if (!controller.signal.aborted) { setData({ cards, quiz, sample: false }); setStatus('ready'); }
    }).catch(() => {
      if (controller.signal.aborted) return;
      const cards = sampleCards as Flashcards, quiz = sampleQuiz as Quiz;
      if (document.visibility === 'public' && valid(cards, quiz, document)) { setData({ cards, quiz, sample: true }); setStatus('ready'); }
      else setStatus('unavailable');
    });
    return () => controller.abort();
  }, [document, attempt]);
  const card = data?.cards.cards[index];
  const sourceLinks = (ids: string[]) => document.source_references.filter(s => ids.includes(s.source_id)).map(s => <a key={s.source_id} href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗</a>);
  return <section className="revision reader-section" aria-label="Revision activities"><h2>Make it stick</h2>
    {status === 'loading' && <p role="status">Loading revision activities…</p>}
    {status === 'unavailable' && <><p>Revision activities aren’t available for this article yet.</p><button onClick={() => setAttempt(n => n + 1)}>Retry revision</button></>}
    {data && card && <>
      <p>{data.sample ? 'Manual sample exercises · A small editorial preview, not AI-generated.' : `Learning exercises · ${data.cards.generation.provider} / ${data.cards.generation.model ?? 'editorial'}`}</p>
      <section aria-label="Flashcards"><h3>Flashcards</h3><p>Card {index + 1} of {data.cards.cards.length}</p><h4>{card.question}</h4>
        <button aria-expanded={revealed} onClick={() => setRevealed(v => !v)}>{revealed ? 'Hide answer' : 'Reveal answer'}</button>
        {revealed && <div aria-live="polite"><p>{card.answer}</p>{card.explanation && <p>{card.explanation}</p>}{sourceLinks(card.source_references)}</div>}
        <div className="revision-controls"><button disabled={index === 0} onClick={() => { setIndex(i => i - 1); setRevealed(false); }}>Previous card</button><button disabled={index === data.cards.cards.length - 1} onClick={() => { setIndex(i => i + 1); setRevealed(false); }}>Next card</button></div>
      </section>
      <form onSubmit={e => { e.preventDefault(); setSubmitted(true); }} aria-label="Knowledge quiz"><h3>Check your understanding</h3>
        {data.quiz.questions.map((q, i) => <fieldset key={q.id} disabled={submitted}><legend>{i + 1}. {q.question}</legend>{q.options.map((option, n) => <label key={n}><input type="radio" required name={q.id} checked={choices[q.id] === n} onChange={() => setChoices(v => ({ ...v, [q.id]: n }))}/>{option}</label>)}
          {submitted && <div className="quiz-explanation"><strong>{choices[q.id] === q.correct_answer_index ? 'Correct' : 'Not quite'} · Answer: {q.options[q.correct_answer_index]}</strong><p>{q.explanation}</p>{sourceLinks(q.source_references)}</div>}
        </fieldset>)}
        {!submitted && <button disabled={data.quiz.questions.some(q => choices[q.id] === undefined)}>Check answers</button>}
        {submitted && <><p role="status">Score: {data.quiz.questions.filter(q => choices[q.id] === q.correct_answer_index).length} / {data.quiz.questions.length}</p><button type="button" onClick={() => { setSubmitted(false); setChoices({}); }}>Try quiz again</button></>}
      </form>
    </>}
  </section>;
}
