import { useEffect } from 'react';
import {
  Button, Checkbox, Field, Input, Select, Text, Textarea,
} from '@fluentui/react-components';
import './vehicle-fitment-finder.css';

export function VehicleFitmentFinderPage() {
  useEffect(() => {
    void import('./main.js');
  }, []);

  return <main className="vf-shell">
    <section className="vf-hero">
      <div className="vf-hero__copy">
        <Text className="vf-eyebrow" size={200} weight="semibold">OURANOS / ENGINEERING TOOLS</Text>
        <h1>Find the right wheel for your vehicle.</h1>
        <Text size={400}>Start with your exact vehicle. Compare factory specifications with published OURANOS wheel options, then request an engineering review where required.</Text>
        <Button as="a" href="#vehicle-selector" appearance="primary">Find your fitment <span aria-hidden="true">↘</span></Button>
      </div>
      <div className="vf-hero__image" role="img" aria-label="Performance wheel and brake assembly" />
    </section>

    <section className="vf-section" id="vehicle-selector">
      <div className="vf-heading">
        <span>01 / VEHICLE IDENTIFICATION</span>
        <h2>Which vehicle are you fitting?</h2>
        <p>Select the market and exact vehicle specification. VIN identification is optional for supported US-market vehicles.</p>
      </div>
      <div className="vf-panel">
        <div className="vf-panel__top">
          <div><span className="vf-kicker">VEHICLE LOOKUP</span><h3>Select your vehicle</h3></div>
          <span id="vf-data-status" className="vf-status" role="status" aria-live="polite">LOADING VEHICLE DATA</span>
        </div>
        <div className="vf-fields vf-fields--four">
          <Field label="Market" required><Select id="vf-market" defaultValue="usdm">
            <option value="usdm">USA+ (USDM)</option><option value="cdm">Canada (CDM)</option><option value="mxndm">Mexico (MXNDM)</option><option value="ladm">Central &amp; South America (LADM)</option><option value="eudm">Europe (EUDM)</option><option value="rus">Russia+ (RUS)</option><option value="jdm">Japan (JDM)</option><option value="chdm">China (CHDM)</option><option value="skdm">South Korea (SKDM)</option><option value="sam">Southeast Asia (SAM)</option><option value="medm">Middle East (MEDM)</option><option value="nadm">North Africa (NADM)</option><option value="sadm">South Africa (SADM)</option><option value="audm">Oceania (AUDM)</option>
          </Select></Field>
          <Field label="Manufacturer" required><Select id="vf-make" disabled defaultValue=""><option value="">Select manufacturer</option></Select></Field>
          <Field label="Model" required><Select id="vf-model" disabled defaultValue=""><option value="">Select model</option></Select></Field>
          <Field label="Model year" required><Select id="vf-year" disabled defaultValue=""><option value="">Select year</option></Select></Field>
          <Field className="vf-fields__wide" label="Generation / modification" required><Select id="vf-variant" disabled defaultValue=""><option value="">Select exact generation or modification</option></Select></Field>
        </div>
        <details className="vf-vin">
          <summary>Identify by VIN (optional)</summary>
          <p>VIN identification provides a suggestion only. It does not confirm wheel compatibility. Supported US-market vehicles only.</p>
          <div className="vf-vin__row">
            <Field label="17-character VIN"><Input id="vf-vin" minLength={17} maxLength={17} autoComplete="off" placeholder="Enter 17-character VIN" /></Field>
            <Button id="vf-vin-decode" appearance="secondary" type="button">Decode VIN</Button>
          </div>
          <Text id="vf-vin-status" role="status" aria-live="polite" size={200}>VIN identification is optional.</Text>
        </details>
        <div id="vf-message" className="vf-message" role="status" aria-live="polite">Select a market, manufacturer, model, year and exact modification to retrieve factory wheel data.</div>
        <div id="vf-oem" className="vf-oem" hidden>
          <div className="vf-results-head"><div><span className="vf-kicker">FACTORY REFERENCE</span><h3 id="vf-vehicle-title">Selected vehicle</h3></div><span id="vf-oem-count" /></div>
          <div id="vf-oem-grid" className="vf-oem-grid" />
          <p className="vf-footnote">Factory specifications are reference data. They are not OURANOS product fitment approval.</p>
        </div>
      </div>
    </section>

    <section className="vf-section vf-products-section">
      <div className="vf-heading">
        <span>02 / OURANOS PRODUCT MATCHING</span>
        <h2>Explore OURANOS wheel options.</h2>
        <p>Review published OURANOS products with active wheel specifications. PCD, centre bore and wheel geometry are screened against the selected vehicle data; final clearance, tyre, load and fastener approval requires engineering review.</p>
      </div>
      <div id="vf-products-state" className="vf-message">Select your exact vehicle to check the published OURANOS catalogue.</div>
      <div id="vf-products" className="vf-products" aria-live="polite" />
    </section>

    <section id="vf-report-section" className="vf-section vf-report-section" hidden>
      <div className="vf-heading"><span>03 / FITMENT REPORT</span><h2>Your fitment assessment.</h2><p>Review the vehicle, selected OURANOS wheel specification, checks and outstanding engineering conditions.</p></div>
      <div className="vf-report"><div id="vf-report-content" /><div className="vf-report-actions">
        <Button id="vf-download" appearance="secondary" type="button">Download report</Button>
        <Button id="vf-print" appearance="secondary" type="button">Print report</Button>
      </div></div>
      <div className="vf-panel vf-enquiry">
        <div><span className="vf-kicker">ENGINEERING ENQUIRY</span><h3>Request a fitment review</h3><p>Send the selected vehicle and wheel specification to OURANOS. Our team can review the details and confirm what additional evidence is required.</p></div>
        <form id="vf-enquiry-form">
          <div className="vf-fields vf-fields--two">
            <Field label="Full name" required><Input name="name" maxLength={120} autoComplete="name" required /></Field>
            <Field label="Email address" required><Input name="email" type="email" maxLength={254} autoComplete="email" required /></Field>
            <Field label="Phone / WhatsApp"><Input name="phone" maxLength={40} autoComplete="tel" /></Field>
            <Field label="Company (optional)"><Input name="company" maxLength={160} autoComplete="organization" /></Field>
            <Field className="vf-fields__wide" label="Additional vehicle or installation details"><Textarea name="notes" rows={3} maxLength={2000} placeholder="Brake package, suspension, spacers, tyre choice or other modifications" /></Field>
          </div>
          <Checkbox name="consent" required value="on" label="I agree that OURANOS may use these details to respond to this fitment enquiry." />
          <Input className="vf-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <Button className="vf-submit" appearance="primary" type="submit">Submit engineering enquiry</Button>
          <Text id="vf-enquiry-status" role="status" aria-live="polite" />
        </form>
      </div>
    </section>

    <section className="vf-section vf-method">
      <div className="vf-heading"><span>04 / HOW WE ASSESS FITMENT</span><h2>Specification is the start. Engineering is the confirmation.</h2></div>
      <div className="vf-method-grid">
        <article><b>01</b><h3>Mounting</h3><p>PCD and centre-bore compatibility, with fastener details confirmed separately.</p></article>
        <article><b>02</b><h3>Wheel geometry</h3><p>Diameter, width and offset are compared with available vehicle reference data.</p></article>
        <article><b>03</b><h3>Load &amp; tyre</h3><p>Load rating and tyre compatibility must be confirmed for the exact vehicle.</p></article>
        <article><b>04</b><h3>Clearance</h3><p>Brake caliper, spoke, barrel, suspension and fender clearance require adequate evidence.</p></article>
      </div>
      <p className="vf-disclaimer">A catalogue specification match is not a guarantee of physical fitment or road legality. Final approval depends on the exact vehicle configuration, wheel profile, brake package, tyre, load and applicable local requirements.</p>
    </section>
  </main>;
}
