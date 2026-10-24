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
  const prompt = `Help me study “${document.title}”. Explain the central idea, mechanisms, evidence and limitations using the imported sources. Cite the source for each claim and identify unanswered questions.`;
  const bundle = data?.items.map(item => `${item.title}\n${item.url}`).join('\n\n') ?? '';
  async function copy() {
    try { await navigator.clipboard.writeText(bundle + '\n\nSuggested study prompt:\n' + prompt); setCopied('Source bundle copied.'); }
    catch { setCopied('Select and copy the source bundle below.'); }
  }
  return <section className="reader-section integration-panel" aria-label="NotebookLM deep dive"><h2>Keep exploring with NotebookLM</h2>
    <p>Use the source links already cited in this document. These are catalogued sources, not a live related-paper search.</p>
    {error && <><p role="alert">{error}</p><button onClick={() => setAttempt(n => n + 1)}>Retry source bundle</button></>}
    {!data && !error && <p role="status">Preparing sources…</p>}
    {data && <>
      {data.items.length > 0 ? <><ul>{data.items.map(item => <li key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a></li>)}</ul><label>Source bundle<textarea readOnly rows={6} value={bundle + '\n\nSuggested study prompt:\n' + prompt}/></label><button onClick={copy}>Copy source bundle</button></> : <p>This document has no public source links to export. For an uploaded PDF, add the original file directly to your own NotebookLM notebook.</p>}
      <ol><li>Open NotebookLM and create or select a notebook.</li><li>Add the source URLs, or upload your original PDF yourself.</li><li>Ask the suggested study question and check the cited evidence.</li></ol>
      <p>Nothing is uploaded automatically. You choose which sources to share with NotebookLM.</p>
      <a href="https://notebooklm.google.com/" target="_blank" rel="noopener noreferrer">Open NotebookLM ↗</a>
      {copied && <p role="status">{copied}</p>}
    </>}
  </section>;
}
