import { Button, Text } from '@fluentui/react-components';
import type { ReactNode } from 'react';

const SectionLabel = ({ children }: { children: ReactNode }) =>
  <Text size={200} weight="semibold" className="about-section-label">{children}</Text>;
const Heading = ({ children, id }: { children: ReactNode; id?: string }) =>
  <h2 id={id}>{children}</h2>;
const Action = ({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) =>
  <Button as="a" href={href} appearance={primary ? 'primary' : 'secondary'}>{children}</Button>;

const principles = [
  ['01', 'Structural integrity', 'Design decisions begin with the intended application, load requirements and the relevant engineering constraints.'],
  ['02', 'Weight optimisation', 'Mass is considered alongside strength, stiffness, durability and the demands of the vehicle.'],
  ['03', 'Vehicle compatibility', 'Fitment is assessed through the complete specification — not bolt pattern alone.'],
  ['04', 'Design integrity', 'Distinctive form is developed within the boundaries of a defined construction and application.'],
];
const technical = [
  ['01', 'Material science', 'Alloy grade, material condition and mechanical requirements defined by the approved product specification.'],
  ['02', 'Structural design', 'Spoke geometry, rim sections, mounting interfaces and load requirements considered as one system.'],
  ['03', 'Precision machining', 'Critical mounting and fitment dimensions controlled against the released drawing.'],
  ['04', 'Vehicle fitment', 'Diameter, width, PCD, centre bore, offset, fasteners and brake clearance reviewed together.'],
  ['05', 'Surface engineering', 'Preparation, coating specification, colour consistency and finish inspection considered throughout the programme.'],
];
const challenges = [
  ['01 / INTERNAL INTEGRITY', 'WHAT YOU CANNOT SEE MATTERS MOST.', 'Surface appearance alone cannot confirm internal quality. Material and process controls, together with appropriate inspection and validation, matter.'],
  ['02 / UNSPRUNG MASS', 'LESS WEIGHT. WITH ENGINEERING CONTEXT.', 'Weight optimisation must be considered alongside load, stiffness, fatigue requirements and the intended application.'],
  ['03 / FINISH DURABILITY', 'A FINISH MUST OUTLAST THE FIRST IMPRESSION.', 'Surface preparation, coating specifications, process consistency and suitable durability checks all contribute to long-term appearance.'],
  ['04 / BRAKE CLEARANCE', 'FITMENT IS MORE THAN BOLT PATTERN.', 'Spoke profile, offset, barrel geometry and brake package clearance must be reviewed for the specific vehicle.'],
  ['05 / REPLACEMENT', 'ONE WHEEL SHOULD NOT BECOME A FOUR-WHEEL PROBLEM.', 'Model, specification and finish records help assess replacement options and reduce avoidable mismatch.'],
  ['06 / OEM / ODM EXECUTION', 'YOUR SPECIFICATION. A CLEARER PATH TO PRODUCTION.', 'Defined requirements, drawing approval, sample review and production release help align expectations across a project.'],
];
const quality = [
  ['01', 'Material review', 'Specification and available batch documentation.'],
  ['02', 'Process control', 'Defined manufacturing and in-process checkpoints.'],
  ['03', 'Dimensional inspection', 'Critical geometry measured against approved drawings.'],
  ['04', 'Product validation', 'Applicable tests and fitment checks for the programme.'],
  ['05', 'Final review', 'Finish, identification and order requirements checked.'],
];
const development = [
  ['01', 'Discovery', 'Understand the vehicle, application, market, quantity and project objectives.'],
  ['02', 'Engineering', 'Review dimensions, load requirements, fitment data and the intended construction.'],
  ['03', 'Development', 'Align design direction, technical drawings, finish and sample requirements.'],
  ['04', 'Validation', 'Review samples, fitment and applicable verification requirements before release.'],
  ['05', 'Manufacturing', 'Confirm the production route, approved specification and process checkpoints.'],
  ['06', 'Delivery', 'Complete agreed final checks, identification and shipment documentation.'],
];

export function AboutUsPage() {
  return <main className="about-shell">
    <section className="about-hero" id="our-story" aria-labelledby="about-title">
      <div className="about-hero__visual" role="img" aria-label="Precision-machined performance alloy wheel in an industrial setting" />
      <div className="about-hero__content">
        <SectionLabel>OURANOS / ABOUT US</SectionLabel>
        <h1 id="about-title">BEYOND<br/>THE WHEEL.</h1>
        <p className="about-hero__statement">ENGINEERED WITH PURPOSE.<br/>MANUFACTURED WITH PRECISION.</p>
        <Text size={400} className="about-hero__lead">A premium wheel brand bringing design ambition and manufacturing discipline together — across bespoke forged programmes and scalable cast wheel solutions.</Text>
        <div className="about-hero__actions"><Action href="/cast-wheel-collection/" primary>Explore our wheels</Action><Action href="/contact/">Discuss a project</Action></div>
      </div>
      <div className="about-hero__index">01 / OUR IDENTITY</div>
    </section>

    <section className="about-intro about-container" aria-labelledby="manifesto-title">
      <div className="about-intro__index">02 / OUR POINT OF VIEW</div>
      <div className="about-intro__copy"><SectionLabel>A WHEEL IS NEVER JUST A DESIGN.</SectionLabel><Heading id="manifesto-title">It is a structural component.<br/>A precision-engineered interface.<br/>A defining part of the drive.</Heading></div>
      <div className="about-intro__body"><Text>At OURANOS, we bring design ambition and manufacturing discipline together. We develop forged and cast wheel solutions with a focus on structural requirements, dimensional accuracy, vehicle compatibility and considered detail.</Text><Text className="about-muted">From individual bespoke specifications to scalable OEM and ODM programmes, every project begins with a clear understanding of its purpose.</Text></div>
    </section>

    <section className="about-philosophy" id="engineering-philosophy" aria-labelledby="philosophy-title"><div className="about-container">
      <div className="about-section-heading"><div><SectionLabel>03 / ENGINEERING PHILOSOPHY</SectionLabel><Heading id="philosophy-title">ENGINEERING IS WHERE<br/>EVERYTHING BEGINS.</Heading></div><Text className="about-muted">The right wheel is the result of decisions made long before production: application, load, geometry, material, construction and finish.</Text></div>
      <div className="about-principles">{principles.map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><Text>{d}</Text></article>)}</div>
    </div></section>

    <section className="about-manufacturing about-container" id="our-products" aria-labelledby="manufacturing-title">
      <div className="about-section-heading"><div><SectionLabel>04 / MANUFACTURING CAPABILITIES</SectionLabel><Heading id="manufacturing-title">TWO MANUFACTURING ROUTES.<br/>ONE ENGINEERING MINDSET.</Heading></div><Text className="about-muted">Forged and cast wheels serve different applications, design priorities and production requirements. The right route is selected for the brief — not treated as a simple hierarchy.</Text></div>
      <div className="about-routes">
        <article className="about-route"><div className="about-route__image about-route__image--forged" role="img" aria-label="Forged aluminum wheel blank during precision CNC machining" /><div className="about-route__body"><SectionLabel>01 / BESPOKE PROGRAMMES</SectionLabel><h3>FORGED</h3><Text>Individual specifications. Considered construction. A high degree of control over fitment and finish.</Text><ul><li>Wheel diameter and width</li><li>Offset, centre bore and PCD</li><li>Surface treatment and colour</li><li>Engraving and centre-cap details</li></ul><Action href="/forged-wheels/collection/">Explore forged collection</Action></div></article>
        <article className="about-route"><div className="about-route__image about-route__image--cast" role="img" aria-label="Aluminium wheel low-pressure casting equipment" /><div className="about-route__body"><SectionLabel>02 / SCALABLE PROGRAMMES</SectionLabel><h3>CAST</h3><Text>Defined product specifications. Repeatable production requirements. Solutions for stock programmes and larger-volume supply.</Text><ul><li>Product range and specification planning</li><li>Batch and availability coordination</li><li>Finish and appearance requirements</li><li>OEM / ODM programme development</li></ul><Action href="/cast-wheel-collection/">Explore cast collection</Action></div></article>
      </div><p className="about-image-note">Manufacturing photographs are illustrative references and do not represent OURANOS-owned facilities.</p>
    </section>

    <section className="about-technical" aria-labelledby="technical-title"><div className="about-technical__visual" role="img" aria-label="Technician measuring a machined alloy wheel"/><div className="about-technical__content"><SectionLabel>05 / MATERIALS &amp; ENGINEERING</SectionLabel><Heading id="technical-title">EVERY SPECIFICATION<br/>HAS A PURPOSE.</Heading><Text className="about-muted">Engineering detail is not decoration. It defines how a wheel is designed, manufactured, inspected and matched to its intended vehicle.</Text><div className="about-technical__list">{technical.map(([n,t,d])=><article key={n}><span>{n}</span><div><h3>{t}</h3><Text>{d}</Text></div></article>)}</div></div></section>

    <section className="about-challenges about-container" aria-labelledby="challenges-title"><div className="about-section-heading"><div><SectionLabel>06 / CUSTOMER CHALLENGES</SectionLabel><Heading id="challenges-title">WE UNDERSTAND<br/>WHAT CAN GO WRONG.</Heading></div><Text className="about-muted">Trust starts by recognising the risks that matter — and defining the checks, information and decisions needed to manage them.</Text></div><div className="about-challenge-grid">{challenges.map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><Text>{d}</Text></article>)}</div></section>

    <section className="about-quality" id="quality-standards" aria-labelledby="quality-title"><div className="about-container"><div className="about-section-heading"><div><SectionLabel>07 / QUALITY ASSURANCE</SectionLabel><Heading id="quality-title">QUALITY MUST BE MEASURED.<br/>NOT MERELY PROMISED.</Heading></div><Text className="about-muted">The inspection plan should follow the product, manufacturing route, target market and agreed specification. Not every test applies to every wheel.</Text></div><div className="about-quality__flow">{quality.map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><Text>{d}</Text></article>)}</div><div className="about-quality__note"><strong>Evidence matters.</strong><p>Test reports, certification status, inspection records and product scope should be reviewed for the specific model and order. OURANOS does not imply that every product holds the same certification or has completed the same validation programme.</p></div></div></section>

    <section className="about-development about-container" aria-labelledby="development-title"><div className="about-section-heading"><div><SectionLabel>08 / PROJECT DEVELOPMENT</SectionLabel><Heading id="development-title">FROM CONCEPT<br/>TO PRODUCTION.</Heading></div><Text className="about-muted">A clear sequence keeps technical decisions, design intent and production expectations aligned. The exact scope is defined for each programme.</Text></div><div className="about-development__steps">{development.map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><Text>{d}</Text></article>)}</div></section>

    <section className="about-partners about-container" aria-labelledby="partners-title"><div className="about-section-heading"><div><SectionLabel>09 / GLOBAL PARTNERSHIP</SectionLabel><Heading id="partners-title">BUILT FOR PARTNERS<br/>WHO EXPECT MORE.</Heading></div><Text className="about-muted">Different customers. Different objectives. A clear technical conversation is where every successful wheel programme begins.</Text></div><div className="about-partner-grid">
      <article><div className="about-partner-grid__image about-partner-grid__image--owners" role="img" aria-label="Performance vehicle with premium alloy wheels"/><div><SectionLabel>01 / INDIVIDUAL OWNERS</SectionLabel><h3>MAKE IT YOURS.</h3><Text>Bespoke forged specifications shaped around your vehicle, preferences and intended use.</Text><Action href="/forged-wheels/collection/">Explore forged wheels</Action></div></article>
      <article><div className="about-partner-grid__image about-partner-grid__image--trade" role="img" aria-label="Premium alloy wheel product display"/><div><SectionLabel>02 / DISTRIBUTORS &amp; RETAILERS</SectionLabel><h3>BUILD YOUR RANGE.</h3><Text>Product selection, stock availability, wholesale supply and long-term range planning.</Text><Action href="/cast-wheel-collection/">Explore cast collection</Action></div></article>
      <article><div className="about-partner-grid__image about-partner-grid__image--oem" role="img" aria-label="Automotive wheel engineering and product development"/><div><SectionLabel>03 / OEM &amp; ODM PARTNERS</SectionLabel><h3>DEVELOP WITH PURPOSE.</h3><Text>Product briefs, technical specifications, sample development and manufacturing programmes.</Text><Action href="/contact/">Discuss an OEM / ODM project</Action></div></article>
    </div></section>

    <section className="about-closing" aria-labelledby="closing-title"><div className="about-closing__visual" role="img" aria-label="Close-up of a premium performance wheel"/><div className="about-closing__content"><SectionLabel>OURANOS / OUR COMMITMENT</SectionLabel><Heading id="closing-title">THE ROAD DEMANDS MORE.<br/>SO DO WE.</Heading><Text className="about-closing__lead">We believe trust is earned through engineering discipline, manufacturing consistency and the ability to stand behind every agreed specification.</Text><div className="about-hero__actions"><Action href="/cast-wheel-collection/" primary>Explore our wheels</Action><Action href="/contact/">Discuss a project</Action></div></div></section>
    <p className="about-source-note about-container">Illustrative imagery: <a href="https://vmrwheels.com/" target="_blank" rel="noopener noreferrer">VMR Wheels</a>, <a href="https://www.koya.com.au/" target="_blank" rel="noopener noreferrer">Koya Wheels</a>, <a href="https://www.borbet.de/" target="_blank" rel="noopener noreferrer">BORBET</a>, <a href="https://caliberxcel.com/" target="_blank" rel="noopener noreferrer">Caliber Xcel</a>, <a href="https://felgeo.pl/" target="_blank" rel="noopener noreferrer">Felgeo</a> and existing OURANOS visual references. Images are used as visual references, not as evidence of OURANOS-owned facilities or certifications.</p>
  </main>;
}
