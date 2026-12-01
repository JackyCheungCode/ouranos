import { useState } from 'react';
import { OuranosButton, OuranosTextField } from '../components/primitives';

const sections = ['Foundations', 'Buttons', 'Form controls', 'Surfaces', 'Interaction'];

function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState('Forged');
  const [email, setEmail] = useState('');

  return (
    <div className="ds-shell">
      <header className="ds-intro">
        <div className="ds-eyebrow">OURANOS / DESIGN SYSTEM / 01</div>
        <div className="ds-intro-grid">
          <div>
            <h1>Built with<br /><span>purpose.</span></h1>
            <p className="ds-lead">A considered component language for performance, precision and clarity.</p>
          </div>
          <div className="ds-intro-note">
            <span className="ds-status"><i /> FOUNDATION PREVIEW</span>
            <p>Brand-owned tokens and components. Porsche Design System remains compatible as the existing site foundation.</p>
            <p className="ds-mono">VERSION 0.1 / RESPONSIVE</p>
          </div>
        </div>
        <nav className="ds-section-nav" aria-label="Design system sections">
          {sections.map((section, index) => <a key={section} href={`#section-${index}`}>{String(index + 1).padStart(2, '0')} / {section}</a>)}
        </nav>
      </header>

      <section className="ds-section" id="section-0">
        <div className="ds-section-heading"><span>01 — FOUNDATIONS</span><h2>Visual language.</h2><p>Restrained colour, precise geometry and a clear typographic hierarchy.</p></div>
        <div className="ds-foundation-grid">
          <div className="ds-panel ds-palette">
            <div className="ds-panel-title">BRAND PALETTE <span>CORE / 08</span></div>
            <div className="ds-swatches">
              {[
                ['Ink', '#090b0d'], ['Graphite', '#171a1d'], ['Steel', '#737a80'],
                ['Silver', '#c7cbd0'], ['Porcelain', '#f5f6f6'], ['Paper', '#ffffff'],
                ['Accent', '#b51624'], ['Accent hover', '#94111d'],
              ].map(([name, value]) => <div className="ds-swatch" key={name}><div style={{ background: value }} /><strong>{name}</strong><code>{value}</code></div>)}
            </div>
          </div>
          <div className="ds-panel ds-type-panel">
            <div className="ds-panel-title">TYPOGRAPHY <span>DISPLAY / BODY / MONO</span></div>
            <div className="ds-type-sample"><span>DISPLAY / 56</span><strong>Precision<br />in motion.</strong></div>
            <div className="ds-type-body"><span>BODY / 16</span><p>Engineered for performance. Designed without compromise.</p></div>
            <div className="ds-type-mono"><span>MONO / 12</span><code>ET 35 · 5×112 · 19×9.5J</code></div>
          </div>
        </div>
      </section>

      <section className="ds-section" id="section-1">
        <div className="ds-section-heading"><span>02 — BUTTONS</span><h2>Clear actions.</h2><p>Consistent hierarchy across primary, secondary and low-emphasis actions.</p></div>
        <div className="ds-panel">
          <div className="ds-panel-title">BUTTON VARIANTS <span>DEFAULT / DISABLED</span></div>
          <div className="ds-control-row">
            <button className="ds-button ds-button-primary">Explore collection <span>↗</span></button>
            <button className="ds-button ds-button-secondary">View specifications</button>
            <button className="ds-button ds-button-quiet">Cancel</button>
            <button className="ds-button ds-button-primary" disabled>Unavailable</button>
          </div>
          <div className="ds-divider" />
          <div className="ds-panel-title">BUTTON SIZES <span>SMALL / MEDIUM / LARGE</span></div>
          <div className="ds-control-row ds-align-center">
            <button className="ds-button ds-button-primary ds-button-sm">Small</button>
            <button className="ds-button ds-button-primary">Medium</button>
            <button className="ds-button ds-button-primary ds-button-lg">Large action</button>
          </div>
        </div>
      </section>

      <section className="ds-section" id="section-2">
        <div className="ds-section-heading"><span>03 — FORM CONTROLS</span><h2>Input with intent.</h2><p>Labels, helper text, validation and native keyboard behaviour are part of the component.</p></div>
        <div className="ds-form-grid">
          <div className="ds-panel ds-form-panel">
            <div className="ds-panel-title">TEXT INPUT <span>DEFAULT / FOCUS / ERROR</span></div>
            <OuranosTextField label="Email address" type="email" placeholder="name@example.com" value={email} onChange={event => setEmail(event.target.value)} hint="Used for product updates and enquiry responses." />
            <label className="ds-field"><span>Wheel construction</span><select value={selected} onChange={event => setSelected(event.target.value)}><option>Forged</option><option>Flow formed</option><option>Cast</option></select></label>
            <label className="ds-field"><span>Reference number</span><input aria-invalid="true" defaultValue="WR-??" /><small className="ds-error">Enter a valid product reference.</small></label>
          </div>
          <div className="ds-panel ds-form-panel">
            <div className="ds-panel-title">SELECTION <span>CHECKBOX / RADIO</span></div>
            <label className="ds-choice"><input type="checkbox" defaultChecked /> <span>Include centre caps</span></label>
            <label className="ds-choice"><input type="checkbox" /> <span>Include TPMS compatibility</span></label>
            <div className="ds-divider" />
            <label className="ds-choice"><input type="radio" name="finish" defaultChecked /> <span>Gloss black</span></label>
            <label className="ds-choice"><input type="radio" name="finish" /> <span>Satin titanium</span></label>
            <label className="ds-choice"><input type="radio" name="finish" /> <span>Brushed clear</span></label>
            <div className="ds-inline-note"><span className="ds-dot" /> Current selection: {selected}</div>
          </div>
        </div>
      </section>

      <section className="ds-section" id="section-3">
        <div className="ds-section-heading"><span>04 — SURFACES</span><h2>Structure, not decoration.</h2><p>Cards and panels establish hierarchy without unnecessary ornament.</p></div>
        <div className="ds-card-grid">
          <article className="ds-product-card">
            <div className="ds-wheel-art"><div className="ds-wheel-ring"><div className="ds-wheel-hub" /></div><span>01 / FORGED SERIES</span></div>
            <div className="ds-product-copy"><span className="ds-kicker">MONOBLOCK / PERFORMANCE</span><h3>OR-01 Monoblock</h3><p>Lightweight construction. Application-led engineering.</p><a href="#section-4">View product details ↗</a></div>
          </article>
          <article className="ds-feature-card"><span className="ds-kicker">ENGINEERING NOTE / 002</span><h3>Every detail<br />has a function.</h3><p>Component geometry, spacing and state transitions are designed as a system—not isolated visual decisions.</p><span className="ds-feature-index">02 — 04</span></article>
          <article className="ds-stat-card"><span className="ds-kicker">SPECIFICATION</span><strong>6061-T6</strong><p>Forged aluminium alloy</p><div className="ds-stat-rule" /><strong>5×112</strong><p>Example bolt pattern</p></article>
        </div>
      </section>

      <section className="ds-section" id="section-4">
        <div className="ds-section-heading"><span>05 — INTERACTION</span><h2>Predictable behaviour.</h2><p>Keyboard-accessible controls with visible state and clear feedback.</p></div>
        <div className="ds-panel ds-interaction-panel">
          <div className="ds-panel-title">TABS <span>CONTROLLED STATE</span></div>
          <div className="ds-tabs" role="tablist" aria-label="Example information tabs">
            {['Overview', 'Dimensions', 'Materials'].map(tab => <button key={tab} role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'is-active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>)}
          </div>
          <div className="ds-tab-content" role="tabpanel"><strong>{activeTab}</strong><p>{activeTab === 'Overview' ? 'A component system designed for consistent use across the OURANOS digital experience.' : activeTab === 'Dimensions' ? 'Spacing, sizing and responsive breakpoints follow a shared token scale.' : 'Brand tokens define semantic colour, typography, geometry and interaction states.'}</p></div>
          <div className="ds-divider" />
          <div className="ds-panel-title">DIALOG <span>MODAL INTERACTION</span></div>
          <OuranosButton onClick={() => setDialogOpen(true)}>Open specification dialog <span aria-hidden="true">↗</span></OuranosButton>
        </div>
      </section>

      <footer className="ds-footer"><span>OURANOS / DESIGN SYSTEM</span><span>ENGINEERED WITH INTENT.</span><span>PREVIEW 0.1</span></footer>

      {dialogOpen && <div className="ds-dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialogOpen(false); }}><section className="ds-dialog" role="dialog" aria-modal="true" aria-labelledby="ds-dialog-title"><span className="ds-kicker">PRODUCT SPECIFICATION / OR-01</span><button className="ds-dialog-close" aria-label="Close dialog" onClick={() => setDialogOpen(false)}>×</button><h2 id="ds-dialog-title">Specification overview.</h2><p>Dialog content stays focused, dismissible and readable at all viewport sizes.</p><dl><div><dt>Construction</dt><dd>Forged monoblock</dd></div><div><dt>Material</dt><dd>6061-T6 aluminium</dd></div><div><dt>Finish</dt><dd>Custom finish available</dd></div></dl><button className="ds-button ds-button-primary" onClick={() => setDialogOpen(false)}>Close specification</button></section></div>}
    </div>
  );
}

export default App;