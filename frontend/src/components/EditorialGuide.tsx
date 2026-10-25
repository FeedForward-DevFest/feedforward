import type { Document } from '../types/contracts';
import { editorialGuides } from '../content/editorialGuides';
import './editorial-guide.css';

export default function EditorialGuide({ document }: { document: Document }) {
  if (document.visibility !== 'public' || document.generation.provider !== 'manual') return null;
  const guide = editorialGuides[document.id];
  if (!guide) return null;
  const source = document.source_references.find(item => item.url === document.original_url) ?? document.source_references[0];
  return <section className="editorial-guide reader-section" aria-labelledby="guide-heading">
    <div className="guide-heading-row"><div><p className="eyebrow">THE DEEPER EXPLANATION</p><h2 id="guide-heading">{guide.question}</h2></div><span className="guide-badge">Editorial guide</span></div>
    <div className="guide-prose">{guide.explanation.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    <figure className="flow-figure" aria-label={guide.flowTitle}>
      <figcaption><span className="eyebrow">CONCEPT FLOW</span><h3>{guide.flowTitle}</h3><p>Follow the idea from left to right; on a small screen, read top to bottom.</p></figcaption>
      <ol className="flow-steps">{guide.steps.map((step, index) => <li key={step.label}><span className="flow-index">{String(index + 1).padStart(2, '0')}</span><strong>{step.label}</strong><p>{step.detail}</p></li>)}</ol>
    </figure>
    <div className="guide-conclusion"><p><strong>Remember:</strong> {guide.takeaway}</p><p><strong>Keep in mind:</strong> {guide.caution}</p></div>
    <p className="guide-source">Manually prepared from <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>. This teaching diagram is a simplification, not a figure reproduced from the source.</p>
  </section>;
}
