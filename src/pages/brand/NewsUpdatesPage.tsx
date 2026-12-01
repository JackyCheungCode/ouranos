import { Button, Text } from '@fluentui/react-components';

export function NewsUpdatesPage() {
  return <main className="news-shell">
    <section className="news-hero" aria-labelledby="news-title">
      <div className="news-hero__copy">
        <Text className="news-hero__eyebrow">OURANOS / NEWS &amp; UPDATES</Text>
        <h1 id="news-title">The latest from OURANOS.</h1>
        <p className="news-hero__lead">Product announcements, engineering perspectives and updates from the world of OURANOS.</p>
      </div>
    </section>
    <section className="news-section" aria-labelledby="news-latest-title">
      <Text size={200} weight="semibold">01 / LATEST</Text>
      <h2 id="news-latest-title">News &amp; perspectives.</h2>
      <div className="news-empty">
        <span className="news-empty__index">OURANOS EDITORIAL</span>
        <h3>New updates are being prepared.</h3>
        <p>Our news desk will share product developments, engineering insights, brand announcements and selected stories as they are released. There are no published updates at this time.</p>
        <div className="news-actions">
          <Button as="a" href="/about-us/" appearance="primary">Discover OURANOS</Button>
          <Button as="a" href="/contact/" appearance="secondary">Contact our team</Button>
        </div>
      </div>
    </section>
  </main>;
}
