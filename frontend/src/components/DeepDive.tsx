import { useEffect, useState } from 'react';
import type { Document, RelatedResponse } from '../types/contracts';
import { fetchRelated } from '../services/api';

export default function DeepDive({ document }: { document: Document }) {
  const [data, setData] = useState<RelatedResponse | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState('');
  useEffect(() => {
    const controller = new AbortController(); setData(null); setError('');
    fetchRelated(document.id, controller.signal).then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(() => { if (!controller.signal.aborted) setError('The source bundle could not be loaded.'); });
    return () => controller.abort();
  }, [document.id, attempt]);
  const overview = document.summary_variants.find(s => s.level === 'beginner') ?? document.summary_variants[0];
  const sourceLinks = document.source_references.filter(source => !new URL(source.url).hostname.endsWith('.invalid'));
  const prompt = `Teach me “${document.title}” in easy words. Start with the central idea, explain the keywords and methods step by step, then cover the evidence and limitations. Use the imported source links or PDF to check every claim and cite them. Point out anything this brief cannot verify.`;
  const brief = [
    `FeedForward study brief: ${document.title}`,
    `Source: ${document.publication}`,
    ...sourceLinks.map(source => `Original article: ${source.url}`),
    document.visibility === 'private' && sourceLinks.length === 0 ? 'Original paper: upload the same PDF to NotebookLM manually.' : '',
    `Easy overview: ${overview?.tldr ?? document.sections[0]?.text ?? 'No overview is available yet. Read the original source before studying.'}`,
    overview ? `The problem: ${overview.problem}\nHow it works: ${overview.methodology}\nWhy it matters: ${overview.why_it_matters}` : '',
    document.keywords?.length ? `Keywords: ${document.keywords.join(', ')}` : '',
    `Caveats: ${[...document.limitations, ...(overview?.limitations ?? [])].join(' ')}`,
    data?.items.length ? `Related official sources to consider:\n${data.items.map(item => `${item.title}: ${item.url}`).join('\n')}` : '',
    `Suggested study prompt: ${prompt}`,
  ].filter(Boolean).join('\n\n');
  async function copy() {
    try { await navigator.clipboard.writeText(brief); setCopied('Study brief copied. Paste it as a text source in NotebookLM.'); }
    catch { setCopied('Select and copy the study brief below.'); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = window.document.createElement('a'); link.href = url; link.download = 'feedforward-study-brief.txt'; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="reader-section integration-panel" aria-label="NotebookLM deep dive"><h2>Keep exploring with NotebookLM</h2>
    <p>Your study brief includes the easy overview, keywords, caveats and original article link. Review it before importing it into NotebookLM.</p>
    {error && <><p role="alert">{error}</p><button onClick={() => setAttempt(n => n + 1)}>Retry source bundle</button></>}
    {!data && !error && <p role="status">Preparing sources…</p>}
    {data && <>
      {data.items.length > 0 && <><h3>Related reading</h3><ul>{data.items.map(item => <li key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a> <small>{item.source}</small></li>)}</ul></>}
      <label>Prepared study brief<textarea readOnly rows={9} value={brief}/></label><div className="integration-controls"><button onClick={copy}>Copy brief</button><button onClick={download}>Download .txt brief</button></div>
      <ol><li>Open NotebookLM and create or select a notebook.</li><li>Paste this brief as a text source, or add the downloaded .txt file. Add the original article link or your PDF as another source.</li><li>Ask the suggested study question and check NotebookLM’s citations.</li></ol>
      <p>NotebookLM does not receive the brief automatically; you choose when to add it.</p>
      <a href="https://notebooklm.google.com/" target="_blank" rel="noopener noreferrer">Open NotebookLM ↗</a>
      {copied && <p role="status">{copied}</p>}
    </>}
  </section>;
}
