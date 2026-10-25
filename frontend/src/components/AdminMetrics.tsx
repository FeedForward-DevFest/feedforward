import { useEffect, useRef, useState } from 'react';
import type { MetricsResponse } from '../types/contracts';
import { fetchMetrics } from '../services/api';

export default function AdminMetrics() {
  const [token, setToken] = useState('');
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function refresh() {
    controller.current?.abort();
    const next = new AbortController(); controller.current = next;
    setBusy(true); setError(''); setData(null);
    try { const value = await fetchMetrics(token, next.signal); if (!next.signal.aborted) setData(value); }
    catch (e) { if (!next.signal.aborted) setError(e instanceof Error ? e.message : 'Metrics unavailable.'); }
    finally { if (!next.signal.aborted) setBusy(false); }
  }
  const number = (n: number | null) => n === null ? 'Not measured' : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return <section className="integration-panel" aria-label="Admin metrics"><a href="#">← Back to feed</a><h1>Operations</h1>
    <p>Measurements cover this server process since startup. They reset on restart; model latency includes successful provider responses, and document counts include repeated processing.</p>
    <form className="integration-controls" onSubmit={e => { e.preventDefault(); refresh(); }}><label>Admin token<input type="password" required autoComplete="off" value={token} onChange={e => setToken(e.target.value)}/></label><button disabled={busy || !token}>Refresh metrics</button><button type="button" onClick={() => { controller.current?.abort(); setToken(''); setData(null); setError(''); setBusy(false); }}>Clear token</button></form>
    <p>The token is kept only in this page’s memory.</p>
    {error && <p role="alert">{error}</p>}{busy && <p role="status">Loading measurements…</p>}
    {data && <><p>Window: {new Date(data.window_started_at).toLocaleString()} – {new Date(data.collected_at).toLocaleString()}</p><dl className="metrics-grid">{[
      ['Sources fetched', data.sources_fetched], ['Jobs started', data.processing_jobs], ['Failed jobs', data.failed_jobs],
      ['Job success (%)', data.job_success_rate === null ? null : data.job_success_rate * 100],
      ['Average model response (ms)', data.average_generation_ms], ['Average feed latency (ms)', data.average_feed_latency_ms],
      ['Validation failures', data.validation_failures], ['API errors', data.api_errors], ['Document processing completions', data.documents_processed],
    ].map(([label, value]) => <div key={String(label)}><dt>{label}</dt><dd>{number(value as number | null)}</dd></div>)}</dl><h2>Reported model usage</h2>{data.model_usage ? <dl>{Object.entries(data.model_usage).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p>Not reported yet.</p>}</>}
  </section>;
}
