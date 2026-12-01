import { Button, Link, Text } from '@fluentui/react-components';

const sections = [
  { id: 'scope', title: '1. Scope and who we are', paragraphs: [
    'This Privacy Policy explains how OURANOS (“OURANOS”, “we”, “us” or “our”) handles personal information through this website and related digital services, including product discovery, vehicle fitment tools, wheel enquiries and OURANOS AI.',
    'For privacy questions or requests, contact us at xg.y@outlook.com. Our contact address is Xinjin District, Chengdu, Sichuan, China. The legal name of the operating entity and any locally appointed representative will be provided where required by applicable law.',
  ], note: true},
  { id: 'information', title: '2. Information we collect', subsections: [
    ['Information you provide', ['Contact details such as name, email address, telephone number, company and business type.','Enquiry details, wheel model and construction, quantity, requested dimensions, finish preferences, vehicle make/model/year and messages.','Reference images submitted with an enquiry, and images uploaded for visual product discovery.','Product URLs submitted for analysis and information needed to process a privacy request.','Messages and selections you submit to OURANOS AI.']],
    ['Information collected through use', 'Our hosting and security infrastructure may process technical information such as IP address, request time, browser and device characteristics, requested URL, response status and security events in server logs. The browser may also process strictly necessary storage or identifiers required for security and service operation.'],
    ['Information from service providers', 'Vehicle fitment results may be requested from the Wheel-Size API or other connected fitment sources. Those providers may receive vehicle make, model, year, region or related query parameters needed to return a result. Their own privacy terms also apply.'],
  ]},
  { id: 'use', title: '3. How we use information', list: [
    'Respond to product, wholesale, OEM/ODM and technical enquiries.',
    'Evaluate wheel specifications and vehicle compatibility requests.',
    'Process image-based discovery and product-link analysis.',
    'Generate AI-assisted explanations, recommendations and responses to your prompts.',
    'Maintain, secure, troubleshoot and improve the website and its services.',
    'Handle privacy requests, prevent abuse, comply with legal obligations and establish or defend legal claims.',
  ], paragraphs: ['We do not describe fitment guidance or AI output as a substitute for professional verification. Do not submit payment card details, government identification numbers or other unnecessary sensitive information through general enquiry fields.']},
  { id: 'sharing', title: '4. When information may be shared', paragraphs: [
    'We may make information available to service providers that host, secure or operate the website and its features, including Cloudflare infrastructure (Workers, D1, R2, Workers AI and Browser Rendering). When you request vehicle fitment information, relevant vehicle details may be sent to Wheel-Size API and, for certain OURANOS AI fitment requests, external sources such as ANKUSI Wheels and CheckFitment. When you submit a product URL for analysis, the URL may be retrieved through our browser-processing infrastructure and the destination website may receive ordinary request metadata. Information may also be disclosed where required by law, to protect users or services, or in connection with a corporate transaction subject to appropriate safeguards.',
    'We do not sell personal information for money. We do not authorise service providers to use enquiry information for their own unrelated marketing. This policy does not make a representation about services that have not been integrated into the live website.',
  ]},
  { id: 'international', title: '5. International data transfers', paragraphs: [
    'OURANOS is based in China and serves users in different markets. Depending on the service architecture and provider configuration, information may be processed in countries other than the country where you are located. Where applicable, we will use the transfer mechanism and safeguards required by local law. Contact us if you need information about a particular transfer.',
  ]},
  { id: 'retention', title: '6. Retention and security', paragraphs: [
    'We retain personal information only for as long as reasonably necessary for the purpose for which it was collected, including responding to enquiries, maintaining business records, resolving disputes, meeting legal requirements and protecting the service. Privacy request submissions are stored in our D1 database with the requester’s name, email, request category and details so that we can review, verify and respond to the request. Retention periods depend on the data type and context; we do not publish a single fixed period for all records.',
    'We use technical and organisational measures intended to protect information. No internet transmission or storage system can be guaranteed to be completely secure. Access to enquiry records and uploaded reference materials should be limited to authorised operational purposes.',
  ]},
  { id: 'rights', title: '7. Your privacy rights and choices', paragraphs: [
    'Depending on your location and applicable law, you may have rights to request access, correction, deletion, restriction, portability, objection or withdrawal of consent, and to complain to a supervisory authority. You may also ask how your information is used or request details about relevant transfers.',
  ], links: true},
  { id: 'children', title: '8. Children', paragraphs: [
    'This website is intended for a general audience and is not directed to children. Do not knowingly submit personal information about a child unless you are authorised to do so. If you believe a child has provided information to us, contact us so we can assess the request.',
  ]},
  { id: 'changes', title: '9. Changes and contact', paragraphs: [
    'We may update this policy when our services, data practices or legal obligations change. The effective date above indicates the latest revision. For privacy questions, write to xg.y@outlook.com.',
  ]},
] as const;
const toc = [
  ['scope','1. Scope'],['information','2. Information we collect'],['use','3. How we use it'],
  ['sharing','4. Sharing'],['international','5. International transfers'],['retention','6. Retention and security'],
  ['rights','7. Your rights'],['children','8. Children'],['changes','9. Changes and contact'],
] as const;

export function PrivacyPolicyPage() {
  return <main className="legal-shell">
    <header className="legal-hero"><div className="legal-hero__inner">
      <Text className="legal-eyebrow">OURANOS / LEGAL</Text><h1>Privacy Policy.</h1>
      <Text className="legal-hero__description" size={400}>How we handle personal information when you explore OURANOS products, use our digital services or contact our team.</Text>
      <p className="legal-meta">Effective date: 29 November 2026 · Last updated: 29 November 2026</p>
    </div></header>
    <div className="legal-content">
      <nav className="legal-toc" aria-label="On this page"><Text size={200} weight="semibold">ON THIS PAGE</Text>
        {toc.map(([id,label])=><a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <article className="legal-article">
        {sections.map(section=><section className="legal-section" id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          {'subsections' in section && section.subsections?.map(([heading,body])=><div key={heading}>
            <h3>{heading}</h3>{Array.isArray(body)?<ul>{body.map(item=><li key={item}>{item}</li>)}</ul>:<p>{body}</p>}
          </div>)}
          {'list' in section && <ul>{section.list?.map(item=><li key={item}>{item}</li>)}</ul>}
          {'paragraphs' in section && section.paragraphs?.map((p)=><p key={p}>{p.includes('xg.y@outlook.com') ? <>{p.split('xg.y@outlook.com')[0]}<Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link>{p.split('xg.y@outlook.com')[1]}</> : p}</p>)}
          {'note' in section && section.note && <div className="legal-note"><p><strong>Important:</strong> This policy describes the website’s current functionality. The precise legal basis, controller identity and local disclosures may vary depending on the country in which you are located and the entity operating a particular service.</p></div>}
          {section.id==='rights' && <p>Submit a request through our <Link href="/privacy-request/">Data Privacy Request</Link> page or email <Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link>. We may need to verify your identity and clarify the scope before acting. Some information may need to be retained where an exemption or legal obligation applies. We will respond within the period required by applicable law.</p>}
          {section.id==='changes' && <div className="legal-actions"><Button as="a" href="/privacy-request/" appearance="primary">Submit a privacy request</Button><Button as="a" href="/cookie-policy/" appearance="secondary">Cookie Policy</Button></div>}
        </section>)}
      </article>
    </div>
  </main>;
}
