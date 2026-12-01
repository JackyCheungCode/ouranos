import { Button, Link, Text } from '@fluentui/react-components';

const sections = [
  { id: 'what', title: '1. What are cookies?', paragraphs: [
    'Cookies are small text files stored by a website in your browser. Similar technologies can include local storage, session storage, pixels and device identifiers. They may be used to remember settings, maintain security or understand how a service is used.',
  ]},
  { id: 'current', title: '2. Current OURANOS website use', paragraphs: [
    'Our current implementation is designed to use only technologies that are necessary to deliver requested website functions, protect the service and maintain technical operation. We have not identified a first-party advertising or analytics-cookie integration in the current website codebase. Hosting, security and embedded or externally requested services may nevertheless process technical data or set their own strictly necessary identifiers.',
  ]},
  { id: 'categories', title: '3. Cookie and storage categories', subsections: [
    ['Strictly necessary', 'Technologies required for network delivery, security, load management, fraud prevention, session continuity or a function you explicitly request. These cannot always be disabled without affecting the website.'],
    ['Analytics and performance', 'These technologies measure traffic and usage patterns. They are not described as active on the current website. If introduced, details of the provider, purpose, duration and consent mechanism will be added here.'],
    ['Advertising and personalisation', 'These technologies track activity to deliver or measure advertising or personalised content. They are not described as active on the current website.'],
  ]},
  { id: 'third-party', title: '4. Third-party services', paragraphs: [
    'Requests to external providers, such as vehicle fitment data services, may involve their own domains and privacy or cookie practices. Cloudflare provides parts of our hosting and security infrastructure. We do not control cookies or similar technologies set directly by third-party websites; review the relevant provider’s notices when using those services.',
  ]},
  { id: 'controls', title: '5. Your browser controls', paragraphs: [
    'Most browsers allow you to view, block or delete cookies and clear site storage. Browser controls differ by product and version. Blocking all cookies or storage may affect security checks or functions you request. Where local law requires consent for non-essential technologies, we will request and record that choice before using them.',
  ], links: true},
  { id: 'updates', title: '6. Updates and contact', paragraphs: [
    'We may revise this policy when website technologies change. For questions, contact xg.y@outlook.com. Last updated: 29 November 2026.',
  ]},
] as const;

const toc = [
  ['what', '1. What are cookies?'], ['current', '2. Current website use'],
  ['categories', '3. Cookie categories'], ['third-party', '4. Third parties'],
  ['controls', '5. Your controls'], ['updates', '6. Updates and contact'],
] as const;

export function CookiePolicyPage() {
  return (
    <main className="legal-shell">
      <header className="legal-hero">
        <div className="legal-hero__inner">
          <Text className="legal-eyebrow">OURANOS / LEGAL</Text>
          <h1>Cookie Policy.</h1>
          <Text className="legal-hero__description" size={400}>A clear explanation of cookies, browser storage and similar technologies used to operate this website.</Text>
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
              {'subsections' in section && section.subsections?.map(([heading, paragraph]) => (
                <div key={heading}><h3>{heading}</h3><p>{paragraph}</p></div>
              ))}
              {'paragraphs' in section && section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>
                  {section.id === 'controls' ? <>Most browsers allow you to view, block or delete cookies and clear site storage. Browser controls differ by product and version. Blocking all cookies or storage may affect security checks or functions you request. Where local law requires consent for non-essential technologies, we will request and record that choice before using them. For questions about personal information associated with your use of the website, see our <Link href="/privacy-policy/">Privacy Policy</Link> or submit a <Link href="/privacy-request/">Data Privacy Request</Link>.</> : paragraph.includes('xg.y@outlook.com') ? <>We may revise this policy when website technologies change. For questions, contact <Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link>. Last updated: 29 November 2026.</> : paragraph}
                </p>
              ))}
              {section.id === 'current' && <div className="legal-note"><p><strong>Change control:</strong> If we introduce analytics, advertising, personalisation or other non-essential tracking technologies, we will update this policy and implement any consent or preference controls required by the markets we serve before activating them.</p></div>}
              {section.id === 'updates' && <div className="legal-actions"><Button as="a" href="/privacy-policy/" appearance="primary">Privacy Policy</Button><Button as="a" href="/contact/" appearance="secondary">Contact OURANOS</Button></div>}
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
