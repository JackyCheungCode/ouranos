import { Button, Link, Text } from '@fluentui/react-components';

export function ContactPage() {
  return <main className="contact-shell">
    <section className="contact-hero" aria-labelledby="contact-title">
      <div className="contact-hero__visual" role="img" aria-label="Precision engineered performance wheel" />
      <div className="contact-hero__content">
        <Text size={200} weight="semibold">OURANOS / WE ARE HERE TO HELP</Text>
        <h1 id="contact-title">CONTACT OURANOS.</h1>
        <Text size={400}>For product information, wheel specifications and fitment enquiries, connect with our team.</Text>
      </div>
      <div className="contact-hero__index">01 — CONTACT</div>
    </section>
    <section className="contact-main" aria-labelledby="connect-title">
      <div className="contact-intro">
        <Text size={200} weight="semibold">GET IN TOUCH</Text>
        <h2 id="connect-title">Connect with us.</h2>
        <Text>Choose the channel that works best for you. Our team is available around the clock.</Text>
      </div>
      <div className="contact-channels">
        <article className="contact-channel"><span className="contact-channel__number">01</span><div>
          <Text size={200} weight="semibold">EMAIL</Text><h3>Write to us</h3><Text>For general enquiries and product information.</Text>
          <Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link>
        </div></article>
        <article className="contact-channel"><span className="contact-channel__number">02</span><div>
          <Text size={200} weight="semibold">PHONE</Text><h3>Call our team</h3><Text>Speak with us directly about your requirements.</Text>
          <Link href="tel:+8613096390724">+86 130 9639 0724</Link>
        </div></article>
        <article className="contact-channel"><span className="contact-channel__number">03</span><div>
          <Text size={200} weight="semibold">WHATSAPP</Text><h3>Message us</h3><Text>Start a conversation with our team on WhatsApp.</Text>
          <Link href="https://wa.me/8613025430724" target="_blank" rel="noopener noreferrer">+86 130 2543 0724</Link>
        </div></article>
      </div>
    </section>
    <section className="contact-location" aria-labelledby="location-title">
      <div className="contact-location__copy">
        <Text size={200} weight="semibold">OUR LOCATION</Text>
        <h2 id="location-title">Based in Chengdu.<br/>Connected worldwide.</h2>
        <div className="contact-location__details">
          <div><Text size={200} weight="semibold">ADDRESS</Text><Text>Xinjin District, Chengdu,<br/>Sichuan, China</Text></div>
          <div><Text size={200} weight="semibold">BUSINESS HOURS</Text><Text>Open 24 Hours</Text></div>
        </div>
      </div>
      <div className="contact-location__visual" role="img" aria-label="Modern architectural detail in Chengdu" />
    </section>
    <section className="contact-note">
      <Text size={200} weight="semibold">OURANOS / PERFORMANCE WHEELS</Text>
      <h2>The right details make the difference.</h2>
      <Text>Tell us what you are looking for. We can help with wheel designs, technical specifications and vehicle compatibility.</Text>
      <div className="contact-note__actions">
        <Button as="a" href="/cast-wheel-collection/" appearance="primary">Explore wheels</Button>
        <Button as="a" href="/discover/" appearance="secondary">Discover your style</Button>
      </div>
    </section>
  </main>;
}
