import { useEffect, useRef, useState } from 'react';
import type { Job } from '../types/contracts';
import { fetchJob, generateLearning, importResearch, uploadPdf } from '../services/api';
import './integration.css';

export default function Processing({ documentId, onComplete }: { documentId?: string; onComplete: (id: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('beginner');
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const controller = useRef<AbortController | null>(null);
  const activeJob = useRef<string | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function track(initial: Job, signal: AbortSignal): Promise<string> {
    let current = initial;
    activeJob.current = current.job_id;
    for (let i = 0; i < 300; i++) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      setJob(current);
      if (current.state === 'failed') {
        activeJob.current = null;
        throw new Error(current.error?.message ?? 'Processing failed. Please retry.');
      }
      if (current.state === 'succeeded' && current.result_id) {
        activeJob.current = null;
        return current.result_id;
      }
      await new Promise<void>((resolve, reject) => {
        const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); };
        const timer = window.setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, 1000);
        signal.addEventListener('abort', abort, { once: true });
      });
      current = await fetchJob(current.job_id, signal);
    }
    throw new Error('Processing is still running. Use Check progress to reconnect.');
  }

  async function run(kind: 'upload' | 'research' | 'generate' | 'resume') {
    if (kind === 'upload' && (!file || file.size > 10 * 1024 * 1024)) { setMessage('Choose a PDF smaller than 10 MiB.'); return; }
    controller.current?.abort();
    const next = new AbortController(); controller.current = next;
    setBusy(true); setMessage('');
    let importedId: string | null = null;
    try {
      const created = kind === 'resume' && activeJob.current ? await fetchJob(activeJob.current, next.signal)
        : kind === 'generate' && documentId ? await generateLearning(documentId, level, next.signal)
        : kind === 'upload' && file ? await uploadPdf(file, next.signal)
        : await importResearch(topic.trim(), next.signal);
      importedId = await track(created, next.signal);
      if (kind === 'upload' || kind === 'research') {
        setMessage('Extracting an easy overview and learning activities…');
        const learning = await generateLearning(importedId, 'beginner', next.signal);
        await track(learning, next.signal);
      }
      onComplete(importedId);
    } catch (error) {
      if (!next.signal.aborted) {
        if (importedId) {
          onComplete(importedId);
        } else setMessage(error instanceof Error ? error.message : 'Could not connect. Please retry.');
      }
    } finally { if (!next.signal.aborted) setBusy(false); }
  }

  return <section className="integration-panel" aria-label={documentId ? 'Generate learning content' : 'Bring your own research'}>
    <h2>{documentId ? 'Build your learning activities' : 'Bring your own research'}</h2>
    <p>{documentId ? 'Generate an overview, concept map, flashcards and quiz from this document. Source text is sent to the server’s configured AI provider.' : 'Upload a text PDF or retrieve an arXiv abstract. FeedForward extracts keywords and asks the configured AI provider for an easy beginner overview automatically. Your document stays private to this session and is cleared when the server restarts.'}</p>
    {documentId ? <div className="integration-controls"><label>Explanation level <select value={level} onChange={e => setLevel(e.target.value)} disabled={busy}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><button disabled={busy} onClick={() => run('generate')}>Generate learning content</button></div> : <>
      <form className="integration-controls" onSubmit={e => { e.preventDefault(); run('upload'); }}><label>Research PDF <input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={e => setFile(e.target.files?.[0] ?? null)}/></label><button disabled={busy || !file}>Upload PDF</button></form>
      <form className="integration-controls" onSubmit={e => { e.preventDefault(); run('research'); }}><label>Find a paper on arXiv <input value={topic} minLength={2} maxLength={200} required disabled={busy} onChange={e => setTopic(e.target.value)} placeholder="e.g. attention mechanisms"/></label><button disabled={busy || topic.trim().length < 2}>Import research</button></form>
      <small>PDF limit: 10 MiB and 200 pages. Scanned PDFs need selectable text. arXiv imports include metadata and abstract only.</small>
    </>}
    {busy && <p role="status">{job ? `Processing: ${job.stage}…` : 'Starting your private session…'}</p>}
    {message && <p role="alert">{message}</p>}
    {!busy && activeJob.current && <button onClick={() => run('resume')}>Check progress</button>}
  </section>;
}
