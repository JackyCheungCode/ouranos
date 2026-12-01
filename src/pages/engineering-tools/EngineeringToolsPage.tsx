import { Button, Text } from '@fluentui/react-components';

const tools = [
  { id: 'wheel-design-studio', href: '/customize/', aria: 'Wheel Design Studio', image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85', alt: 'Performance alloy wheel design in a studio setting', number: '01 / DESIGN & VISUALIZATION', title: 'Wheel Design Studio', description: 'Explore wheel designs and prepare a bespoke wheel specification.', cta: 'Open studio' },
  { id: 'vehicle-fitment-finder', href: '/vehicle-fitment-finder/', aria: 'Vehicle Fitment Finder', image: 'https://images.unsplash.com/photo-1654832172411-3ef359b2c108?auto=format&fit=crop&w=1200&q=85', alt: 'Performance car wheel and brake assembly', number: '01 / VEHICLE SELECTION', title: 'Vehicle Fitment Finder', description: 'Find vehicle-specific wheel specifications and fitment references.', cta: 'Explore tool' },
  { id: 'offset-calculator', href: '/wheel-offset-calculator/', aria: 'Offset Calculator', image: 'https://images.unsplash.com/photo-1670443987416-d372e177691c?auto=format&fit=crop&w=1200&q=85', alt: 'Gold multi-spoke performance wheel', number: '02 / POSITION & CLEARANCE', title: 'Offset Calculator', description: 'Compare inner clearance and outer wheel position changes.', cta: 'Explore tool' },
  { id: 'wheel-tire-fitment-calculator', href: '/wheel-tire-fitment-calculator/', aria: 'Wheel and Tire Fitment Calculator', image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=85', alt: 'Performance wheel and tyre sidewall detail', number: '03 / TYRE & WHEEL FITMENT', title: 'Wheel & Tire Fitment Calculator', description: 'Compare tyre dimensions, wheel position and factory vehicle references.', cta: 'Explore tool' },
  { id: 'wheel-size-calculator', href: '/engineering-tools/#wheel-size-calculator', aria: 'Wheel Size Calculator', image: 'https://artkawheels.com.au/cdn/shop/files/ART00771.jpg?v=1745903083', alt: 'Precision-machined forged alloy wheel close-up', number: '04 / WHEEL DIMENSIONS', title: 'Wheel Size Calculator', description: 'Convert wheel diameter and width between common units.', cta: 'Explore tool' },
  { id: 'tire-size-calculator', href: '/engineering-tools/#tire-size-calculator', aria: 'Tire Size Calculator', image: 'https://boodmo.com/media/images/articles/f10139a.jpg', alt: 'Close-up of tyre tread and sidewall', number: '05 / TYRE DIMENSIONS', title: 'Tire Size Calculator', description: 'Compare sidewall height, overall diameter and circumference.', cta: 'Explore tool' },
  { id: 'pcd-center-bore', href: '/engineering-tools/#pcd-center-bore', aria: 'PCD and Center Bore Finder', image: 'https://jr-wheels.com/zdjecia/2025/02/20/902/11/Q24034.jpg', alt: 'Multi-spoke alloy wheel hub and bolt pattern', number: '06 / HUB SPECIFICATIONS', title: 'PCD & Center Bore Finder', description: 'Look up bolt patterns, centre bores and hub specifications.', cta: 'Explore tool' },
  { id: 'wheel-comparison', href: '/engineering-tools/#wheel-comparison', aria: 'Wheel Comparison', image: 'https://www.koya.com.au/media/imagegallery/album/k/f/kf144-satin-black-koya-wheels--7.jpg', alt: 'Satin gold forged wheel shown against a dark studio background', number: '07 / CONFIGURATION COMPARISON', title: 'Wheel Comparison', description: 'Compare two wheel setups side by side before selecting.', cta: 'Explore tool' },
  { id: 'brake-clearance-checker', href: '/engineering-tools/#brake-clearance-checker', aria: 'Brake Clearance Checker', image: 'https://revivalsportscars.com/wp-content/uploads/2012/05/McLaren-MP4-12C-2012-orange-front-wheel-and-brake-caliper-detail.jpg', alt: 'Performance brake caliper behind a multi-spoke alloy wheel', number: '08 / BRAKE COMPATIBILITY', title: 'Brake Clearance Checker', description: 'Review radial and axial clearance against verified engineering data.', cta: 'Explore tool' },
  { id: 'load-rating-reference', href: '/engineering-tools/#load-rating-reference', aria: 'Load Rating Reference', image: 'https://cdn.shopify.com/s/files/1/0448/1407/4011/files/V903_Gloss_Dark_Anthracite_10_2000x.jpg?v=1740164364', alt: 'Dark anthracite performance alloy wheel', number: '09 / LOAD & CAPACITY', title: 'Load Rating Reference', description: 'Reference wheel load ratings and vehicle axle-load requirements.', cta: 'Explore tool' },
];

export function EngineeringToolsPage() {
  return <main className="engineering-shell">
    <section className="engineering-hero" aria-labelledby="engineering-title">
      <div className="engineering-hero__copy">
        <Text className="engineering-hero__eyebrow" size={200} weight="semibold">OURANOS / ENGINEERING TOOLS</Text>
        <h1 id="engineering-title">Precision begins with the right fit.</h1>
        <Text className="engineering-hero__lead" size={400}>Explore wheel specifications, calculate fitment changes and compare configurations with the OURANOS engineering toolkit.</Text>
        <div className="engineering-hero__actions">
          <Button as="a" href="#engineering-toolkit" appearance="primary">Explore the tools</Button>
          <Button as="a" href="/contact/" appearance="secondary">Engineering enquiry</Button>
        </div>
      </div>
    </section>
    <section className="engineering-section" id="engineering-toolkit" aria-labelledby="engineering-toolkit-title">
      <div className="engineering-section__heading">
        <div><Text size={200} weight="semibold">01 / TOOLKIT</Text><h2 id="engineering-toolkit-title">Choose your tool.</h2></div>
        <Text>Ten focused tools for design, wheel selection, dimensions, compatibility and engineering reference.</Text>
      </div>
      <div className="engineering-tools-grid">
        {tools.map((tool) => <a className="engineering-tool-card" id={tool.id} href={tool.href} aria-label={tool.aria} key={tool.id}>
          <img src={tool.image} alt={tool.alt} loading={tool.id === 'vehicle-fitment-finder' ? 'eager' : 'lazy'} />
          <div className="engineering-tool-card__content"><span className="engineering-tool-card__number">{tool.number}</span><h3>{tool.title}</h3><p>{tool.description}</p><span className="engineering-tool-card__link">{tool.cta} <span aria-hidden="true">↗</span></span></div>
        </a>)}
      </div>
    </section>
    <section className="engineering-section"><div className="engineering-note">
      <div><h2>Need a verified engineering assessment?</h2><p>For vehicle-specific brake clearance, modified suspension or custom wheel specifications, submit your configuration for review by the OURANOS team.</p></div>
      <Button as="a" href="/contact/" appearance="primary">Request engineering review</Button>
    </div></section>
  </main>;
}
