import { useEffect, useMemo, useState } from 'react';
import { Background, Controls, ReactFlow, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Document, Graph } from '../types/contracts';
import { fetchGraph } from '../services/api';
import example from '../../../fixtures/sample_graph.json';
import './knowledge-map.css';

// Validate the relationships at the UI boundary as well as on the server.
export function validGraph(value: unknown, document: Document): value is Graph {
  if (!value || typeof value !== 'object') return false;
  const g = value as Graph;
  if (g.document_id !== document.id || !Array.isArray(g.nodes) || !g.nodes.length || g.nodes.length > 100 || !Array.isArray(g.edges) || g.edges.length > 300 || !g.generation || !Array.isArray(g.source_references)) return false;
  if (!['manual', 'ollama', 'gemini'].includes(g.generation.provider) || typeof g.generation.is_fixture !== 'boolean' || (g.generation.provider !== 'manual' && typeof g.generation.model !== 'string')) return false;
  const ids = new Set(g.nodes.map(n => n?.node_id));
  const sources = new Set(document.source_references.map(s => s.source_id));
  const refs = (r: unknown) => Array.isArray(r) && r.length > 0 && r.every(id => sources.has(id));
  const text = (t: unknown) => typeof t === 'string' && t.length > 0;
  return ids.size === g.nodes.length && new Set(g.edges.map(e => e?.edge_id)).size === g.edges.length &&
    g.nodes.every(n => n && text(n.node_id) && text(n.label) && text(n.description) && text(n.concept_type) && refs(n.source_references)) &&
    g.edges.every(e => e && text(e.edge_id) && ids.has(e.source_node_id) && ids.has(e.target_node_id) && text(e.relationship_type) && text(e.relationship_explanation) && refs(e.source_references));
}

type State = { status: 'loading' } | { status: 'ready'; graph: Graph; fallback: boolean } | { status: 'unavailable' };

export default function KnowledgeMap({ document }: { document: Document }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [selected, setSelected] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [question, setQuestion] = useState('');
  const [showQuestion, setShowQuestion] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' }); setSelected(null); setShowQuestion(false);
    fetchGraph(document.id, controller.signal).then(graph => {
      if (!validGraph(graph, document)) throw new Error('Invalid graph');
      if (!controller.signal.aborted) setState({ status: 'ready', graph, fallback: false });
    }).catch(() => {
      if (controller.signal.aborted) return;
      // Only this public sample has an editorial map. Never substitute it for another document.
      if (document.visibility === 'public' && validGraph(example, document)) setState({ status: 'ready', graph: example, fallback: true });
      else setState({ status: 'unavailable' });
    });
    return () => controller.abort();
  }, [document, attempt]);
  const graph = state.status === 'ready' ? state.graph : null;
  const active = graph?.nodes.find(n => n.node_id === selected);
  const links = graph?.edges.filter(e => e.source_node_id === selected || e.target_node_id === selected) ?? [];
  const neighbors = new Set(links.flatMap(e => [e.source_node_id, e.target_node_id]));
  const nodes = useMemo(() => graph?.nodes.map((n, i) => ({
    id: n.node_id, position: { x: (i % 3) * 240, y: Math.floor(i / 3) * 150 },
    data: { label: <span title={n.description}><strong>{n.label}</strong><small>{n.concept_type}</small></span> },
    selected: n.node_id === selected,
    style: { opacity: !selected || neighbors.has(n.node_id) || n.node_id === selected ? 1 : 0.35 },
    ariaLabel: `${n.label}: ${n.description}`,
  })) ?? [], [graph, selected]);
  const edges = graph?.edges.map(e => ({ id: e.edge_id, source: e.source_node_id, target: e.target_node_id,
    label: e.relationship_type, markerEnd: { type: MarkerType.ArrowClosed },
    style: { stroke: links.includes(e) ? '#23634b' : '#9baba2', strokeWidth: links.includes(e) ? 3 : 1.5 },
  })) ?? [];
  function select(id: string) { setSelected(id); setShowQuestion(false); setCopied(false); }
  function citations(ids: string[]) { return document.source_references.filter(s => ids.includes(s.source_id)).map(s => <a key={s.source_id} href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗ <small>{s.locator}</small></a>); }
  return <section className="knowledge-map reader-section" aria-labelledby="map-heading">
    <h2 id="map-heading">Connect the ideas</h2>
    <p>Explore a concept to see its meaning, connections, and supporting sources.</p>
    {state.status === 'loading' && <p role="status">Loading the knowledge map…</p>}
    {state.status === 'unavailable' && <div className="map-empty"><p role="status">A knowledge map isn’t available for this article yet. Explore its source notes below.</p><button onClick={() => setAttempt(n => n + 1)}>Try map again</button><ul>{document.sections.map(s => <li key={s.section_id}><strong>{s.heading}</strong><p>{s.text}</p>{citations(s.source_references)}</li>)}</ul></div>}
    {graph && <>
      <p className="map-provenance">{state.status === 'ready' && state.fallback ? 'Editorial example · Manual fixture, shown because a generated map is unavailable.' : graph.generation.provider === 'manual' ? 'Editorial map · Manually prepared.' : `AI-generated map · ${graph.generation.provider} / ${graph.generation.model}. Check claims against the sources.`}</p>
      <div className="map-canvas" aria-label="Interactive concept map">
        <ReactFlow nodes={nodes} edges={edges} fitView nodesDraggable={false} nodesConnectable={false} zoomOnScroll={false} preventScrolling={false} minZoom={0.3} maxZoom={2} onNodeClick={(_, n) => select(n.id)} onPaneClick={() => { setSelected(null); setShowQuestion(false); }}>
          <Background/><Controls showInteractive={false}/>
        </ReactFlow>
      </div>
      <div className="map-layout">
        <nav className="concept-list" aria-label="Concepts">{graph.nodes.map(n => <button title={n.description} key={n.node_id} aria-pressed={selected === n.node_id} onClick={() => select(n.node_id)}>{n.label}<small>{n.concept_type}</small></button>)}</nav>
        <div className="concept-detail" aria-live="polite">
          {!active ? <p>Select a concept on the map or in the list to explore it.</p> : <>
            <h3>{active.label}</h3><p>{active.description}</p><div className="map-sources">{citations(active.source_references)}</div>
            <h4>Connected ideas</h4>{links.length === 0 ? <p>No relationships are recorded for this concept.</p> : <ul>{links.map(e => {
              const other = graph.nodes.find(n => n.node_id === (e.source_node_id === selected ? e.target_node_id : e.source_node_id))!;
              return <li key={e.edge_id}><button onClick={() => select(other.node_id)}>{other.label}</button><p>{e.relationship_explanation}</p>{citations(e.source_references)}</li>;
            })}</ul>}
            <button className="map-question" onClick={() => { setQuestion(`How does ${active.label} relate to ${links.length ? graph.nodes.find(n => n.node_id !== selected && neighbors.has(n.node_id))?.label : document.title}?`); setShowQuestion(true); setCopied(false); }}>Ask about this concept</button>
            {showQuestion && <div className="question-draft"><label>Study question<textarea value={question} onChange={e => { setQuestion(e.target.value); setCopied(false); }} maxLength={2000}/></label><p>AI answers are coming in the chat milestone. Save this question and use the cited sources to investigate it.</p><button disabled={!question.trim()} onClick={async () => { try { await navigator.clipboard.writeText(question); setCopied(true); } catch { setCopied(false); } }}>{copied ? 'Copied' : 'Copy question'}</button></div>}
          </>}
        </div>
      </div>
    </>}
  </section>;
}
