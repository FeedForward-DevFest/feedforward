import { useMemo, useState } from 'react';
import type { Interests as InterestProfile } from '../services/identity';

const catalog: Record<string, string[]> = {
  'AI & computing': ['Artificial intelligence', 'Machine learning', 'Robotics', 'Cybersecurity', 'Developer tools', 'Data science'],
  'Space & astronomy': ['Astronomy', 'Space missions', 'Planetary science', 'Earth observation', 'Aerospace'],
  'Life & health': ['Biotechnology', 'Medicine', 'Genomics', 'Neuroscience', 'Public health'],
  'Earth & climate': ['Climate science', 'Oceans', 'Energy', 'Sustainability', 'Geospatial science'],
  'Physics & materials': ['Quantum computing', 'Particle physics', 'Semiconductors', 'Materials science'],
  'Engineering & design': ['Engineering', 'Simulation', 'Networking', 'Product design'],
};
export const interestFields = Object.keys(catalog);
export default function Interests({ initial, onSave, onCancel, saving = false }: { initial: InterestProfile; onSave: (value: InterestProfile) => void; onCancel: () => void; saving?: boolean }) {
  const [fields, setFields] = useState<string[]>(initial.fields);
  const [topics, setTopics] = useState<string[]>(initial.topics);
  const [step, setStep] = useState<0 | 1>(0);
  const options = useMemo(() => [...new Set(fields.flatMap(field => catalog[field] || []))], [fields]);
  function toggle(value: string, list: string[], update: (items: string[]) => void) {
    if (list.includes(value)) update(list.filter(item => item !== value));
    else if (list.length < 5) update([...list, value]);
  }
  return <section className="profile-page" aria-label="Choose learning interests">
    <p className="eyebrow">YOUR LEARNING SPACE · STEP {step + 1} OF 2</p>
    <h1>{step === 0 ? 'What lights up your curiosity?' : 'Let’s get more specific.'}</h1>
    <p className="profile-lead">{step === 0 ? 'Choose up to five fields. We’ll use them to shape your feed.' : 'Choose up to five related topics. You can change these in Settings anytime.'}</p>
    <p className="selection-count">{step === 0 ? fields.length : topics.length} of 5 selected</p>
    <div className="interest-grid" role="group" aria-label={step === 0 ? 'Fields' : 'Related topics'}>
      {(step === 0 ? interestFields : options).map((option, index) => {
        const selected = (step === 0 ? fields : topics).includes(option);
        return <button className={'interest-option' + (selected ? ' selected' : '')} type="button" key={option} aria-pressed={selected} disabled={!selected && (step === 0 ? fields : topics).length >= 5} onClick={() => toggle(option, step === 0 ? fields : topics, step === 0 ? setFields : setTopics)}><span>{String(index + 1).padStart(2, '0')}</span>{option}<b>{selected ? '✓' : '+'}</b></button>;
      })}
    </div>
    <div className="profile-actions"><button className="button-secondary" onClick={step === 0 ? onCancel : () => setStep(0)}>{step === 0 ? 'Maybe later' : 'Back'}</button>{step === 0 ? <button className="button-primary" disabled={fields.length === 0} onClick={() => { setTopics(current => current.filter(item => fields.some(field => catalog[field]?.includes(item)))); setStep(1); }}>Continue to topics →</button> : <button className="button-primary" disabled={topics.length === 0 || saving} onClick={() => onSave({ fields, topics, completed: true })}>{saving ? 'Saving…' : 'Save my interests'}</button>}</div>
  </section>;
}
