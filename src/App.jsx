import { useEffect, useRef, useState } from 'react';
import { defaults, plants, parsePrompt, recommend, growthAt, previewDescription } from './domain/model.js';
import TerrariumPreview from './components/TerrariumPreview.jsx';

const preferenceFields = {
  light: { label: 'Light', options: [['low', 'Low indirect'], ['medium', 'Bright indirect'], ['direct', 'Direct sun']] },
  temperature: { label: 'Room temperature', options: [['cool', 'Cool · 16–20°C'], ['warm', 'Warm · 20–26°C']] },
  care: { label: 'Care check-ins', options: [['weekly', 'Weekly'], ['fortnightly', 'Every 1–2 weeks']] },
};
const sceneFields = {
  theme: { label: 'Home theme', options: [['studio', 'Warm studio'], ['nordic', 'Nordic calm'], ['dusk', 'Midnight nook']] },
  vessel: { label: 'Glass vessel', options: [['dome', 'Glass dome'], ['round', 'Round bowl']] },
  planting: { label: 'Planting', options: [['veins', 'Nerve-plant grove'], ['fern', 'Fern forest'], ['round', 'Round-leaf garden'], ['moss', 'Moss-only garden']] },
  accent: { label: 'Ground accent', options: [['stone', 'River stones'], ['sand', 'Pale sand'], ['bark', 'Bark chips']] },
};

function SelectField({ name, field, value, onChange }) {
  return <label htmlFor={name}>{field.label}<select id={name} value={value} onChange={event => onChange(name, event.target.value)}>
    {field.options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
  </select></label>;
}

function EnquiryDialog({ type, onClose }) {
  const dialog = useRef(null);
  const workshop = type === 'workshop';
  useEffect(() => {
    if (type && !dialog.current.open) dialog.current.showModal();
    if (!type && dialog.current.open) dialog.current.close();
  }, [type]);

  return <dialog id="enquiry" ref={dialog} aria-labelledby="enquiry-title" aria-describedby="enquiry-body"
    onClose={onClose} onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      if (event.target !== dialog.current) return;
      const box = dialog.current.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
    }}>
    <p className="eyebrow">DEMO ONLY · NOTHING IS SENT</p>
    <h2 id="enquiry-title">{workshop ? 'Build a tiny forest' : 'The Fern Room'}</h2>
    <p id="enquiry-body">{workshop
      ? 'Mock workshop enquiry: imagine a 90-minute session covering drainage layers, moss placement and enclosure care. In a future service, you might ask about materials and accessibility. This demo has no dates, availability or booking.'
      : 'Mock shop discovery: imagine browsing moss, small ferns and glass vessels. In a future visit, ask a qualified grower about your actual light, ventilation and care routine. This demo has no real address, stock or shop contact.'}</p>
    <p className="disclaimer">Fictional concept, not a real listing or reservation. We don’t collect contact details or your location.</p>
    <button id="close-enquiry" type="button" className="button" autoFocus onClick={onClose}>Back to exploring</button>
  </dialog>;
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [preferences, setPreferences] = useState({ ...defaults });
  const [message, setMessage] = useState('');
  const [scene, setScene] = useState({ theme: 'studio', vessel: 'dome', planting: 'veins', accent: 'stone', week: 0 });
  const [enquiry, setEnquiry] = useState(null);
  const enquiryTrigger = useRef(null);
  const createHeading = useRef(null);
  const matches = recommend(preferences);
  const previewPlantData = plants.find(plant => plant.shape === scene.planting);
  const previewMatchesRoom = matches.includes(previewPlantData);
  const growth = growthAt(scene.week);
  const applied = Object.entries(preferenceFields).map(([key, field]) => field.options.find(([value]) => value === preferences[key])[1]).join(' · ');

  function applyPrompt(event) {
    event.preventDefault();
    const text = prompt.trim();
    const parsed = parsePrompt(text, preferences);
    setPreferences(parsed.preferences);
    setMessage(text ? (parsed.recognized.length ? `Applied ${parsed.recognized.join(', ')} hints; review selections. ` : 'No supported hints found; using selected conditions. ') : 'Using selected conditions. ');
  }
  function updatePreference(name, value) {
    setPreferences(current => ({ ...current, [name]: value }));
    setMessage('Using selected conditions. ');
  }
  function updateScene(name, value) {
    setScene(current => ({ ...current, [name]: value }));
  }
  function previewPlant(shape) {
    updateScene('planting', shape);
    createHeading.current.focus({ preventScroll: true });
    document.getElementById('create').scrollIntoView({ block: 'start' });
  }
  function openEnquiry(event, type) {
    enquiryTrigger.current = event.currentTarget;
    setEnquiry(type);
  }
  function closeEnquiry() {
    setEnquiry(null);
    enquiryTrigger.current?.focus();
  }

  return <>
    <a className="skip" href="#discover">Skip to plant discovery</a>
    <header className="site-header">
      <a className="brand" href="#"><span aria-hidden="true">✳</span> astranium<span className="brand-dot">.</span></a>
      <nav aria-label="Main"><a href="#discover">Discover</a><a href="#create">Create</a><a href="#community">Connect</a></nav>
      <span className="badge">LOCAL DEMO</span>
    </header>
    <main>
      <section className="intro" aria-labelledby="intro-title">
        <div><p className="eyebrow">A LITTLE NATURE. A LITTLE YOU.</p><h1 id="intro-title">Small worlds.<br /><em>Room to grow.</em></h1><p className="lede">Find greenery that fits your rhythm. Build a terrarium that feels right at home.</p><a className="button" href="#discover">Find your green match</a></div>
        <div className="intro-note"><span aria-hidden="true">◌</span><p>A slower kind of making.<br />A greener corner of everyday.</p><small>Imagine it. Make it yours. Watch it grow.</small></div>
      </section>
      <div className="workspace">
        <section id="discover" className="panel discovery" aria-labelledby="discover-title">
          <p className="eyebrow">01 / FIND YOUR FIT</p><h2 id="discover-title">Tell us about your space.</h2><p>No green thumb required. Start with your light and your everyday rhythm.</p>
          <form id="match-form" autoComplete="off" onSubmit={applyPrompt}>
            <label htmlFor="prompt">Your room, in a few words <span className="optional">(optional)</span></label>
            <textarea id="prompt" rows="2" maxLength="300" aria-describedby="prompt-help" placeholder="Low light, cool room, low maintenance…" value={prompt} onChange={event => setPrompt(event.target.value)} />
            <p id="prompt-help" className="hint">Local keyword demo, not AI. Try “indirect light”, “cool”, “warm”, “weekly” or “low maintenance”. Avoid personal details. Negation isn’t understood; review the selections below after applying.</p>
            <button type="submit" className="button secondary">Apply words &amp; find plants</button>
            <div className="conditions">{Object.entries(preferenceFields).map(([name, field]) => <SelectField key={name} name={name} field={field} value={preferences[name]} onChange={updatePreference} />)}</div>
          </form>
          <p id="match-status" className="status" role="status">{message}{matches.length} example {matches.length === 1 ? 'match' : 'matches'} · {applied}</p>
          <p className="disclaimer">Example matches only · Not expert-verified. Humid-enclosure assumptions; not a plant-safety guarantee.</p>
          <div id="recommendations" className="plant-list">
            {matches.length ? matches.map(plant => <article className="plant-card" key={plant.id}>
              <span className="plant-mark" aria-hidden="true">{plant.shape === 'moss' ? '◒' : '❧'}</span>
              <div><h3>{plant.name}</h3><p className="latin">{plant.latin}</p><p>{plant.note}</p><button type="button" className="text-button" onClick={() => previewPlant(plant.shape)}>Preview {plant.name.toLowerCase()}</button></div>
            </article>) : <div className="empty"><h3>A different corner might be happier.</h3><p>No demo plants match these conditions. Closed glass can overheat in direct sun. Try an indirect-light space; don’t change the setting unless it reflects your room.</p></div>}
          </div>
        </section>
        <section id="create" className="panel builder" aria-labelledby="create-title">
          <div className="section-top"><div><p className="eyebrow">02 / MAKE IT YOURS</p><h2 id="create-title" tabIndex={-1} ref={createHeading}>A world for your home.</h2></div><span className="badge">LIVE PREVIEW</span></div>
          <div id="scene" className="scene"><TerrariumPreview scene={scene} /></div>
          <p id="preview-caption" className="hint">{previewDescription(scene)}</p>
          <div className="customize">{Object.entries(sceneFields).map(([name, field]) => <SelectField key={name} name={name} field={field} value={scene[name]} onChange={updateScene} />)}</div>
          <aside className="plant-summary" aria-label="Plant in your preview">
            <h3>{previewPlantData.name}</h3>
            <p role="status">{previewMatchesRoom
              ? 'Example match for your room settings.'
              : 'Decorative preview only. This plant falls outside your selected conditions.'}</p>
            {previewMatchesRoom && <p>{previewPlantData.note}</p>}
          </aside>
          <div className="growth">
            <div className="section-top"><div><p className="eyebrow">A LITTLE PATIENCE</p><h3>Watch your moss settle in.</h3></div><span id="week-label" className="week">Week {growth.week}</span></div>
            <p className="hint">Illustrative simulation, not a real growth forecast.</p>
            <div className="growth-track" aria-hidden="true"><div id="growth-fill" style={{ width: `${growth.coverage}%` }} /></div>
            <p id="growth-status" role="status" className="hint">{growth.coverage}% illustrative moss coverage{growth.week === 8 ? ' · Demo complete. Reset to start again.' : ''}</p>
            <div className="actions"><button id="advance" className="button" type="button" disabled={growth.week === 8} onClick={() => setScene(current => ({ ...current, week: growthAt(current.week + 1).week }))}>Grow +1 week</button><button id="reset" className="text-button" type="button" onClick={() => updateScene('week', 0)}>Reset growth</button></div>
          </div>
        </section>
      </div>
      <section id="community" className="community" aria-labelledby="community-title">
        <div><p className="eyebrow">03 / GROW TOGETHER</p><h2 id="community-title">Good things take roots.</h2><p>Imagine meeting the people behind your next little world.</p><p className="hint">Fictional local-shop concepts. No location access, messages, bookings or payments.</p></div>
        <article className="community-card"><span className="card-icon" aria-hidden="true">⌂</span><p className="eyebrow">MOCK PLANT SHOP</p><h3>The Fern Room</h3><p>A neighborhood-style haven for glass gardens, moss and beginner-friendly inspiration.</p><button className="text-button" data-enquiry="shop" type="button" onClick={event => openEnquiry(event, 'shop')}>Explore demo shop</button></article>
        <article className="community-card"><span className="card-icon" aria-hidden="true">✳</span><p className="eyebrow">MOCK WORKSHOP</p><h3>Build a tiny forest</h3><p>An imagined 90-minute introduction to layers, planting and caring for a little ecosystem.</p><button className="text-button" data-enquiry="workshop" type="button" onClick={event => openEnquiry(event, 'workshop')}>View mock enquiry</button></article>
      </section>
    </main>
    <footer><a className="brand" href="#">astranium.</a><p>Small worlds. Thoughtfully imagined.</p><span>Hackathon prototype · Browser-local · No transactions</span></footer>
    <EnquiryDialog type={enquiry} onClose={closeEnquiry} />
  </>;
}
