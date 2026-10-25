import { useEffect, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { fetchSourceCatalog, fetchSourcePreviews } from '../services/api';
import type { SourceCatalogResponse, SourcePreviewResponse } from '../types/contracts';

export default function SourceDiscovery({ directory = false }: { directory?: boolean }) {
  const [catalog, setCatalog] = useState<SourceCatalogResponse | null>(null);
  const [previews, setPreviews] = useState<SourcePreviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([fetchSourceCatalog(controller.signal), fetchSourcePreviews(controller.signal)]).then(([sources, items]) => { if (!controller.signal.aborted) { setCatalog(sources); setPreviews(items); setLoading(false); } }).catch(() => { if (!controller.signal.aborted) { setLoading(false); setError('Live source previews are unavailable right now.'); } });
    return () => controller.abort();
  }, [attempt]);
  const categories = [...new Set(catalog?.items.map(item => item.category) || [])].sort();
  const sources = (catalog?.items || []).filter(item => (!category || item.category === category) && (item.company + ' ' + item.category).toLowerCase().includes(query.toLowerCase()));
  return <section className={directory ? 'sources-page' : 'live-sources'} aria-label="Official source discovery">
    <div className="source-heading"><div><p className="eyebrow">DIRECT FROM THE PUBLISHER</p><h2>{directory ? 'Explore the source library.' : 'Fresh from official sources.'}</h2><p>Live RSS previews link straight to the original article. They are not AI summaries or verified learning cards.</p></div><button className="button-secondary" onClick={() => setAttempt(n => n + 1)}><RefreshCw size={16}/> Refresh</button></div>
    {loading && <p role="status" className="notice">Checking publisher feeds…</p>}
    {error && <p role="alert" className="notice">{error}</p>}
    {previews && <>{previews.sources_unavailable.length > 0 && <p className="fixture-note">Unavailable this time: {previews.sources_unavailable.join(', ')}. Existing curated posts remain accessible.</p>}<div className="source-preview-grid">{previews.items.slice(0, directory ? 16 : 6).map(item => <article className="source-preview" key={item.url}>{item.image_url && <img src={item.image_url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e => { e.currentTarget.style.display = 'none'; }}/>}<div><p className="source-label">{item.company} · {item.category}</p><h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <ArrowUpRight size={16}/></a></h3><p>{item.summary}</p><small>Official RSS · {item.published_at ? new Date(item.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not supplied'}</small></div></article>)}</div>{!previews.items.length && <p className="notice">No verified live previews are available yet. Try again later or browse the source list.</p>}</>}
    {!directory && <a className="source-more" href="#sources">Browse the full source list <ArrowUpRight size={16}/></a>}
    {directory && catalog && <div className="source-directory"><div className="source-directory-heading"><div><h2>Publisher directory</h2><p>{catalog.total} candidate sites supplied by the team. Only verified RSS sources are fetched automatically.</p></div><div className="source-filters"><label><span className="sr-only">Search publishers</span><input placeholder="Find a publisher" value={query} onChange={event => setQuery(event.target.value)}/></label><label><span className="sr-only">Filter source category</span><select value={category} onChange={event => setCategory(event.target.value)}><option value="">All fields</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label></div></div><div className="source-directory-grid">{sources.map(item => <a key={item.company + item.content_url} href={item.content_url} target="_blank" rel="noopener noreferrer"><strong>{item.company}</strong><small>{item.category} · {item.status === 'verified_rss' ? 'Live RSS checked' : 'Candidate, not yet verified'}</small><ArrowUpRight size={16}/></a>)}</div></div>}
  </section>;
}
