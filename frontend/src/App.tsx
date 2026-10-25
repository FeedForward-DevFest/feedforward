import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Sprout, Search, UploadCloud, Settings2, UserRound } from "lucide-react";
import { fetchFeed, fetchDocument } from "./services/api";
import type { Document, FeedResponse, Post } from "./types/contracts";
import KnowledgeMap from './components/KnowledgeMap';
import ChatPanel from './components/ChatPanel';
import Revision from './components/Revision';
import Processing from './components/Processing';
import DeepDive from './components/DeepDive';
import AdminMetrics from './components/AdminMetrics';
import Login from './components/Login';
import Interests from './components/Interests';
import SourceDiscovery from './components/SourceDiscovery';
import EditorialGuide from './components/EditorialGuide';
import { enterGoogle, enterGuest, leaveAccount, loadInterests, saveInterests, watchIdentity, type Identity, type Interests as InterestProfile } from './services/identity';

type FeedState = { status: "loading" } | { status: "error" } | { status: "ready"; feed: FeedResponse };
type ReaderState = { status: "loading" } | { status: "error" } | { status: "ready"; document: Document };
const date = (value: string) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(value));
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
function routeId() { return new URLSearchParams(window.location.hash.slice(1)).get("document"); }
function routePage() { return window.location.hash.slice(1).split('?')[0]; }
const emptyInterests: InterestProfile = { fields: [], topics: [], completed: false };
const relatedTopicIds: Record<string, string[]> = { 'AI & computing': ['machine-learning', 'language-models', 'attention', 'technology'], 'Space & astronomy': ['space'], 'Earth & climate': ['climate', 'chemistry'], 'Physics & materials': ['physics', 'chemistry'], 'Engineering & design': ['technology'], 'Life & health': ['chemistry'] };

export default function App() {
  const [mode, setMode] = useState<"latest" | "timeless">("latest");
  const [personalized, setPersonalized] = useState(false);
  const [topic, setTopic] = useState("");
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FeedState>({ status: "loading" });
  const [documentId, setDocumentId] = useState(routeId);
  const [admin, setAdmin] = useState(window.location.hash === '#admin');
  const [page, setPage] = useState(routePage);
  const [user, setUser] = useState<Identity | null>(null);
  const [profile, setProfile] = useState<InterestProfile>(emptyInterests);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [profileNotice, setProfileNotice] = useState('');
  const [reader, setReader] = useState<ReaderState>({ status: "loading" });
  const [readerAttempt, setReaderAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastPost = useRef<string | null>(null);
  const feedScroll = useRef(0);
  useEffect(() => {
    const sync = () => { setDocumentId(routeId()); setAdmin(window.location.hash === '#admin'); setPage(routePage()); };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => watchIdentity(value => { setUser(value); if (value) loadInterests(value.uid).then(setProfile); else setProfile(emptyInterests); }), []);
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchFeed(mode, controller.signal).then(feed => {
      if (!controller.signal.aborted) setState({ status: "ready", feed });
    }).catch(() => { if (!controller.signal.aborted) setState({ status: "error" }); });
    return () => controller.abort();
  }, [mode, attempt]);
  useEffect(() => {
    if (!documentId) {
      if (lastPost.current) {
        document.getElementById(lastPost.current)?.focus({ preventScroll: true });
        window.scrollTo(0, feedScroll.current);
      }
      return;
    }
    const controller = new AbortController();
    setReader({ status: "loading" });
    window.scrollTo(0, 0);
    fetchDocument(documentId, controller.signal).then(document => {
      if (!controller.signal.aborted) setReader({ status: "ready", document });
    }).catch(() => { if (!controller.signal.aborted) setReader({ status: "error" }); });
    return () => controller.abort();
  }, [documentId, readerAttempt]);
  useEffect(() => { if (documentId && reader.status === "ready") heading.current?.focus(); }, [documentId, reader]);
  const posts = state.status === "ready" ? state.feed.items : [];
  const topics = [...new Set(posts.flatMap(p => p.topic_ids))].sort();
  const visible = posts.filter(p => (!topic || p.topic_ids.includes(topic)) && (p.headline + " " + p.summary + " " + p.topic_ids.join(" ")).toLowerCase().includes(query.toLowerCase())).sort((a, b) => personalized && profile.completed ? score(b) - score(a) : 0);
  function score(post: Post) { return profile.fields.flatMap(field => relatedTopicIds[field] || []).filter(id => post.topic_ids.includes(id)).length + profile.topics.filter(item => post.topic_ids.some(id => item.toLowerCase().includes(id.replaceAll('-', ' ')))).length; }
  async function login(kind: 'google' | 'guest') { setAuthBusy(true); setAuthError(''); try { const next = kind === 'google' ? await enterGoogle() : await enterGuest(); setUser(next); const interests = await loadInterests(next.uid); setProfile(interests); window.location.hash = interests.completed ? '' : 'interests'; } catch (error) { setAuthError(error instanceof Error ? error.message : 'Could not sign in. Please retry.'); } finally { setAuthBusy(false); } }
  async function saveProfile(value: InterestProfile) { if (!user) return; setAuthBusy(true); const where = await saveInterests(user, value); setProfile(value); setProfileNotice(where === 'cloud' ? 'Interests saved to your account.' : 'Interests saved on this device.'); setAuthBusy(false); window.location.hash = 'settings'; }
  function open(post: Post) {
    lastPost.current = post.id;
    feedScroll.current = window.scrollY;
    setReader({ status: "loading" });
    window.location.hash = "document=" + encodeURIComponent(post.document_id);
  }
  return <div className="shell">
    <header className="site-header"><a className="brand" href="#" onClick={() => setDocumentId(null)} aria-label="FeedForward home"><span className="brand-icon"><Sprout size={24}/></span>feedforward<span className="brand-dot">.</span></a><nav className="site-nav" aria-label="Main navigation"><a className={page === '' ? 'current' : ''} href="#">Explore</a><a className={page === 'sources' ? 'current' : ''} href="#sources">Sources</a><a className={page === 'upload' ? 'current' : ''} href="#upload"><UploadCloud size={16}/> Upload</a><a className={page === 'settings' ? 'current' : ''} href="#settings"><Settings2 size={16}/> Settings</a><a className={page === 'login' ? 'current' : ''} href={user ? '#settings' : '#login'}><UserRound size={16}/> {user ? user.name : 'Sign in'}</a></nav></header>
    <main>
      {admin ? <AdminMetrics/> : documentId ? <section className="reader" aria-busy={reader.status === "loading"}>
        <a className="back-link" href="#"><ArrowLeft size={18}/> Back to the feed</a>
        {reader.status === "loading" && <p role="status" className="notice">Opening your next idea…</p>}
        {reader.status === "error" && <div role="alert" className="notice"><p>This article could not be opened. It may be unavailable.</p><button className="retry" onClick={() => setReaderAttempt(n => n + 1)}>Try again</button></div>}
        {reader.status === "ready" && <>
          <p className="eyebrow">{reader.document.publication}</p>
          <h1 ref={heading} tabIndex={-1}>{reader.document.title}</h1>
          <p className="reader-meta">{reader.document.authors.join(", ")} · Reference date {date(reader.document.published_at)}</p>
          <p className="fixture-note">{reader.document.generation.provider === 'manual' ? 'Curated learning notes · Editorial content, not live AI generation.' : `AI-assisted learning notes · ${reader.document.generation.provider} / ${reader.document.generation.model}.`} Source details and limitations below.</p>
          {!!reader.document.keywords?.length && <p className="reader-keywords"><strong>Paper keywords:</strong> {reader.document.keywords.join(' · ')}</p>}
          {reader.document.visibility === 'private' && reader.document.summary_variants.length === 0 && <p role="status" className="notice">Your source text is ready, but an easy overview is not available yet. Use “Generate learning content” below to retry with the configured AI provider.</p>}
          {reader.document.summary_variants.map(summary => <section className="reader-section" key={summary.level}><h2>{summary.level} overview</h2><p>{summary.tldr}</p><h3>The problem</h3><p>{summary.problem}</p><h3>How it works</h3><p>{summary.methodology}</p><h3>Contributions</h3><ul>{summary.contributions.map(c => <li key={c}>{c}</li>)}</ul><h3>Key terms</h3><dl>{summary.terminology.map(t => <div key={t.term}><dt><strong>{t.term}</strong></dt><dd>{t.definition}</dd></div>)}</dl>{summary.datasets_and_benchmarks.length > 0 && <><h3>Datasets and benchmarks</h3><ul>{summary.datasets_and_benchmarks.map(b => <li key={b}>{b}</li>)}</ul></>}<h3>Limitations</h3><ul>{summary.limitations.map(l => <li key={l}>{l}</li>)}</ul><h3>Why it matters</h3><p>{summary.why_it_matters}</p></section>)}
          <EditorialGuide document={reader.document}/>
          {reader.document.sections.map(section => <section className="reader-section" key={section.section_id}><h2>{section.heading}</h2><p>{section.text}</p><div className="citations">{section.source_references.map(id => <a key={id} href={"#source-" + id} onClick={e => { e.preventDefault(); document.getElementById("source-" + id)?.scrollIntoView({ behavior: "smooth" }); }}>Source ↗</a>)}</div></section>)}
          {!!reader.document.key_findings.length && <section className="reader-section"><h2>Key findings</h2><ul>{reader.document.key_findings.map(f => <li key={f.statement}>{f.statement}</li>)}</ul></section>}
          <Processing key={'processing-'+reader.document.id} documentId={reader.document.id} onComplete={() => setReaderAttempt(n => n + 1)}/>
          <KnowledgeMap key={reader.document.id+'-'+readerAttempt} document={reader.document}/>
          <ChatPanel key={'chat-'+reader.document.id} document={reader.document}/>
          <Revision key={'revision-'+reader.document.id} document={reader.document}/>
          <DeepDive document={reader.document}/>
          <section className="reader-section limitations"><h2>Keep in mind</h2><ul>{reader.document.limitations.map(l => <li key={l}>{l}</li>)}</ul></section>
          <section className="reader-section"><h2>Go to the source</h2><p>Read the original publication for its full evidence and context.</p>{reader.document.source_references.map(s => <article className="source-card" id={"source-" + s.source_id} key={s.source_id}>{new URL(s.url).hostname.endsWith('.invalid') ? <strong>{s.title} · Private upload</strong> : <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} <ArrowUpRight size={16}/></a>}<small>{s.locator}</small></article>)}</section>
        </>}
      </section> : page === 'login' ? <Login onGoogle={() => login('google')} onGuest={() => login('guest')} busy={authBusy} error={authError}/> : page === 'interests' ? user ? <Interests initial={profile} onSave={saveProfile} onCancel={() => { window.location.hash = 'settings'; }} saving={authBusy}/> : <Login onGoogle={() => login('google')} onGuest={() => login('guest')} busy={authBusy} error={authError}/> : page === 'settings' ? <section className="settings-page"><p className="eyebrow">YOUR LEARNING SPACE</p><h1>Make it yours.</h1>{user ? <><div className="settings-card"><div className="avatar"><UserRound size={26}/></div><div><h2>{user.name}</h2><p>{user.email || (user.local ? 'Local guest account' : 'Guest account')}</p></div><button className="button-secondary" onClick={async () => { await leaveAccount(); setUser(null); setProfile(emptyInterests); window.location.hash = 'login'; }}>Sign out</button></div><div className="settings-card settings-topics"><div><h2>Your interests</h2><p>These shape your personalized feed. Choose up to five fields and five topics.</p><div className="settings-chips">{[...profile.fields, ...profile.topics].map(item => <span key={item}>{item}</span>)}</div>{profile.fields.length === 0 && <p>No interests selected yet.</p>}{profileNotice && <p role="status">{profileNotice}</p>}</div><a className="button-primary" href="#interests">{profile.completed ? 'Edit interests' : 'Choose interests'}</a></div><p className="fixture-note">Google accounts use Firebase Authentication when configured. Profile sync requires Firestore and the included security rules. Private PDF access still uses this browser’s backend session cookie.</p></> : <div className="settings-card"><p>Sign in or continue as a guest to choose interests.</p><a className="button-primary" href="#login">Go to sign in</a></div>}</section> : page === 'upload' ? <section className="upload-page"><div className="upload-hero"><p className="eyebrow">YOUR OWN RESEARCH, MADE APPROACHABLE</p><h1>Bring a paper.<br/><span>Leave with clarity.</span></h1><p>Upload a text PDF or find an arXiv paper. We’ll extract key ideas and, when AI is configured, build a beginner-friendly learning path.</p><div className="upload-points"><span>01 · Private to your session</span><span>02 · Source-backed notes</span><span>03 · Ready for deeper study</span></div></div><Processing onComplete={id => { window.location.hash = 'document=' + encodeURIComponent(id); }}/></section> : page === 'sources' ? <SourceDiscovery directory/> : <>
        <section className="intro"><p className="eyebrow">BIG IDEAS. SMALL DAILY DISCOVERIES.</p><h1>Feed your<br/><span>curiosity.</span></h1><p className="intro-copy">From distant worlds to everyday science.<br/>Understand something new, one idea at a time.</p><div className="intro-badge"><BookOpen size={24}/><span>Real sources.<br/><strong>Room to explore.</strong></span></div><a className="intro-cta" href="#upload">Explore your own paper <ArrowUpRight size={18}/></a></section>
        <section className="feed-section" aria-labelledby="feed-title">
          <div className="feed-heading"><h2 id="feed-title">Your next rabbit hole <span>↗</span></h2><div className="switcher" aria-label="Feed mode">{profile.completed && <button aria-pressed={personalized} onClick={() => { setPersonalized(true); setMode('latest'); setTopic(''); }}>For you</button>}{(["latest","timeless"] as const).map(m => <button key={m} aria-pressed={!personalized && mode === m} onClick={() => {setPersonalized(false); setMode(m); setTopic("");}}>{m === "latest" ? "Latest" : "Timeless"}</button>)}</div></div>
          <p className="fixture-note">{personalized && profile.completed ? 'Curated collection · Ranked by your selected interests; this does not add new posts.' : 'Curated collection · Latest sorts by reference date; no automatic refresh.'} Editorial notes link to original sources.</p>
          <div className="discovery-tools"><label className="search-box"><Search size={18}/><span className="sr-only">Search this collection</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="What are you curious about?"/></label><label className="topic-select"><span className="sr-only">Filter by topic</span><select value={topic} onChange={e => setTopic(e.target.value)}><option value="">All topics</option>{topics.map(t => <option key={t} value={t}>{t.replaceAll("-"," ")}</option>)}</select></label></div>
          <div aria-live="polite" aria-busy={state.status === "loading"}>
            {state.status === "loading" && <p className="notice">Gathering your next discoveries…</p>}
            {state.status === "error" && <div className="notice error"><p>We couldn’t load the collection.</p><button className="retry" onClick={() => setAttempt(n => n + 1)}>Try again</button></div>}
            {state.status === "ready" && <><p className="result-count">{visible.length} ideas to explore</p>{visible.length === 0 && <div className="notice"><p>No ideas match these filters.</p><button className="retry" onClick={() => {setTopic("");setQuery("");}}>Clear filters</button></div>}<div className="card-grid">{visible.map((post, i) => <article className={"post discovery-card tone-" + (i % 4)} key={post.id}>
              <div className="card-art">{post.visual.url && <img className="card-image" src={post.visual.url} alt={post.visual.alt} loading="lazy" referrerPolicy="no-referrer" onError={e => { e.currentTarget.style.display = 'none'; }}/>}<span className="art-topic">{post.topic_ids[0].replaceAll("-"," ")}</span><span className="art-number">{String(i+1).padStart(2,"0")}</span>{post.visual.credit && post.visual.source_url && <a className="image-credit" href={post.visual.source_url} target="_blank" rel="noopener noreferrer">Image: {post.visual.credit} ↗</a>}</div>
              <div className="post-content"><a className="publisher" href={post.sources[0].url} target="_blank" rel="noopener noreferrer">{host(post.sources[0].url)} <ArrowUpRight size={13}/></a><h3><button className="title-button" id={post.id} onClick={() => open(post)}>{post.headline}</button></h3><p className="summary">{post.summary}</p><div className="tags">{post.topic_ids.map(t => <span key={t}>{t.replaceAll("-"," ")}</span>)}</div><div className="metadata"><span>{post.difficulty}</span><span>· {post.reading_time_minutes} min</span><span>· Reference date <time dateTime={post.published_at}>{date(post.published_at)}</time></span></div><button className="read-button" onClick={() => open(post)}>Explore this idea <ArrowUpRight size={18}/></button></div>
            </article>)}</div></>}
          </div>
        </section>
        <SourceDiscovery/>
      </>}
    </main><footer><span>FeedForward · Discover. Understand. Remember.</span><a href="#admin">Operations</a><span>Built for curious minds.</span></footer>
  </div>;
}
