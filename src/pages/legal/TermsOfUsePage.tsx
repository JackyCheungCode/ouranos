import { Button, Link, Text } from '@fluentui/react-components';

const sections = [
  { id: 'acceptance', title: '1. Acceptance and scope', paragraphs: [
    'By accessing or using the OURANOS website, you agree to these Terms of Use. If you do not agree, do not use the website. These terms govern website access and digital features; a separate written quotation, order confirmation or supply agreement may govern a specific commercial transaction.',
  ]},
  { id: 'services', title: '2. Website services', paragraphs: [
    'The website provides product information, discovery tools, vehicle fitment references, configuration guidance, AI-assisted responses and enquiry channels. Features may change, be unavailable or be withdrawn. The website is not an online checkout and does not itself create a purchase contract.',
  ]},
  { id: 'products', title: '3. Product information and availability', paragraphs: [
    'Images, renders, descriptions, dimensions, finishes, indicative specifications and other product information are provided for general information. Visuals may be illustrative. Specifications, production scope, availability, minimum quantities, lead times, pricing and certification status must be confirmed in a written quotation or product-specific documentation before reliance or order placement.',
    'Submitting an enquiry does not constitute acceptance of an order or guarantee that a product or configuration is available.',
  ]},
  { id: 'fitment', title: '4. Vehicle fitment, configuration and AI', paragraphs: [
    'Fitment information, third-party data and OURANOS AI responses are informational aids only. Data may be incomplete, out of date or specific to a market, trim, brake package or model year. A bolt pattern or nominal size alone does not establish safe compatibility. Before purchase or installation, obtain confirmation from a qualified wheel and vehicle professional, including clearance, load rating, fasteners, tyre compatibility and applicable regulations.',
    'You remain responsible for checking that any wheel specification is appropriate for your vehicle and intended use. Do not treat an AI response as engineering certification, legal advice or a final fitment approval.',
  ]},
  { id: 'enquiries', title: '5. Enquiries and submitted materials', paragraphs: [
    'You must provide information that is accurate to the best of your knowledge and must have the right to submit any images, documents or URLs you provide. Do not submit confidential information belonging to another person without authorisation. We may use enquiry details to respond, assess requirements and administer a potential business relationship in accordance with our Privacy Policy.',
  ]},
  { id: 'ip', title: '6. Intellectual property', paragraphs: [
    'Unless otherwise stated, website text, branding, logos, design elements, software and original materials are owned by or licensed to OURANOS and are protected by applicable intellectual property laws. You may view and use the website for personal or legitimate business evaluation. You may not reproduce, distribute, modify, reverse engineer or commercially exploit website materials except as permitted by law or with prior written permission.',
  ]},
  { id: 'conduct', title: '7. Acceptable use', paragraphs: [
    'You must not misuse the website, interfere with its operation, attempt unauthorised access, introduce malicious code, scrape or harvest information in a way that violates law or these terms, or use the services to infringe another person’s rights. We may restrict access where reasonably necessary to protect the website, users or our legal interests.',
  ]},
  { id: 'liability', title: '8. Disclaimers and liability', paragraphs: [
    'To the extent permitted by law, the website and its content are provided on an “as available” basis without a guarantee of uninterrupted availability, accuracy or suitability for a particular purpose. Nothing in these terms excludes or limits liability that cannot lawfully be excluded or limited, including mandatory consumer rights. Subject to that limitation, OURANOS is not responsible for indirect or consequential loss arising from reliance on general website content or unverified fitment guidance.',
  ]},
  { id: 'law', title: '9. Governing law', paragraphs: [
    'Mandatory consumer protection and privacy laws in your country of residence continue to apply where required. Any governing-law and dispute-resolution terms for a specific supply or commercial relationship will be set out in the relevant written agreement. These website terms do not attempt to displace mandatory legal protections.',
  ]},
];

const toc = [
  ['acceptance', '1. Acceptance'], ['services', '2. Website services'], ['products', '3. Product information'],
  ['fitment', '4. Fitment and AI'], ['enquiries', '5. Enquiries'], ['ip', '6. Intellectual property'],
  ['conduct', '7. Acceptable use'], ['liability', '8. Liability'], ['law', '9. Governing law'], ['contact', '10. Contact'],
] as const;

export function TermsOfUsePage() {
  return (
    <main className="legal-shell">
      <header className="legal-hero">
        <div className="legal-hero__inner">
          <Text className="legal-eyebrow">OURANOS / LEGAL</Text>
          <h1>Terms of Use.</h1>
          <Text className="legal-hero__description" size={400}>The conditions that apply when you access this website, explore our wheel products or use our digital tools.</Text>
          <p className="legal-meta">Effective date: 29 November 2026 · Last updated: 29 November 2026</p>
        </div>
      </header>
      <div className="legal-content">
        <nav className="legal-toc" aria-label="On this page">
          <Text size={200} weight="semibold" style={{ display: 'block', marginBottom: '12px' }}>ON THIS PAGE</Text>
          {toc.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <article className="legal-article">
          {sections.map((section) => (
            <section className="legal-section" id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph.includes('Privacy Policy') ? <>You must provide information that is accurate to the best of your knowledge and must have the right to submit any images, documents or URLs you provide. Do not submit confidential information belonging to another person without authorisation. We may use enquiry details to respond, assess requirements and administer a potential business relationship in accordance with our <Link href="/privacy-policy/">Privacy Policy</Link>.</> : paragraph}</p>
              ))}
            </section>
          ))}
          <section className="legal-section" id="contact">
            <h2>10. Changes and contact</h2>
            <p>We may update these terms by publishing a revised version on this page. For questions, contact <Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link>.</p>
            <div className="legal-actions">
              <Button as="a" href="/privacy-policy/" appearance="primary">Privacy Policy</Button>
              <Button as="a" href="/contact/" appearance="secondary">Contact OURANOS</Button>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
