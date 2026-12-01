import { expect, test } from '@playwright/test';

const publicPages = [
  '/',
  '/cast-wheel-collection/',
  '/forged-wheels/collection/',
  '/customize/',
  '/discover/',
  '/contact/',
  '/configure/',
  '/about-us/',
  '/my-garage/',
  '/account/',
];

test('every public page uses the shared Home overlay header and OURANOS script logo', async ({
  page,
}) => {
  for (const path of publicPages) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });

    const header = page.locator('.ouranos-header');
    await expect(header, `${path} must render the shared header`).toHaveAttribute(
      'data-header-variant',
      'overlay',
    );
    await expect(header).toHaveAttribute('data-shared-header-ready', 'true');
    await expect(header).toHaveAttribute('data-theme-controller-ready', 'true');
    await expect(header).toHaveAttribute('data-ai-controller-ready', 'true');

    const brand = header.locator('a[aria-label="Ouranos Home"]');
    await expect(brand).toBeVisible();
    await expect(brand.locator('svg')).toHaveAttribute('viewBox', '0 0 560 210');
    await expect(brand.locator('svg title')).toHaveText('Ouranos');
    await expect(brand.locator('svg text')).toHaveText('Ouranos');
    await expect(brand.locator('svg text')).toHaveCSS('fill', 'rgb(255, 255, 255)');

    await expect(header.locator('#nav-button')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(header.locator('#ouranos-ai-open')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(header.locator('#ouranos-account')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(header.locator('#ouranos-wheels-trigger')).toHaveCount(0);
    await expect(header.locator('#ouranos-wheels-mega-menu')).toHaveCount(0);
    await expect(header.locator('#ouranos-language-trigger')).toHaveCount(0);
    await expect(header.locator('#ouranos-language-popover')).toHaveCount(0);
    await expect(page.locator('#ouranos-ai-open')).toBeVisible();
    await expect(page.locator('#ouranos-theme-toggle')).toHaveCount(0);
    await expect(page.locator('#ouranos-search')).toHaveCount(0);
    await expect(page.locator('.ouranos-header .scheme-dark')).toHaveCount(0);
  }
});

test('all public banners use one shared Home video behind the page content', async ({ page }) => {
  test.setTimeout(120_000);
  const videoRoutes = [
    '/',
    '/discover/',
    '/forged-wheels/collection/',
    '/cast-wheel-collection/',
    '/wheel-product/',
    '/wheel-enquiry/',
    '/configure/',
    '/customize/',
    '/my-garage/',
    '/account/',
    '/fitment-guide/',
    '/contact/',
    '/about-us/',
    '/terms-of-use/',
    '/privacy-policy/',
    '/cookie-policy/',
    '/privacy-request/',
  ];

  for (const route of videoRoutes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    const banner = page.locator('[data-ouranos-banner]');
    const video = banner.locator('.ouranos-banner-video');
    await expect(banner, route + ' must have a full banner media layer').toHaveCount(1);
    await expect(video, route + ' must use the shared Home video').toHaveCount(1);
    await expect(video.locator('source')).toHaveAttribute('src', '/videos/mood-porsche-gts.mp4');
    await expect(
      page.locator('.ouranos-header .ouranos-banner-video, .ouranos-header__video'),
    ).toHaveCount(0);
  }
});

test('sidebar exposes About Ouranos and Support links as first-level destinations', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const drilldown = page.locator('#nav-drilldown');

  const about = drilldown.locator(':scope > p-drilldown-item[identifier="about-ouranos"]');
  await expect(about).toHaveAttribute('label', 'About Ouranos');
  await expect(about.locator('.nav-wheel-grid > a.nav-wheel-card')).toHaveCount(6);
  await expect(about.locator('a[href="/about-us/#our-story"]')).toContainText('Our Story');
  await expect(about.locator('a[href="/about-us/#engineering-philosophy"]')).toContainText('Engineering Philosophy');
  await expect(about.locator('a[href="/about-us/#our-products"]')).toContainText('Our Products');
  await expect(about.locator('a[href="/about-us/#quality-standards"]')).toContainText('Quality & Standards');
  await expect(about.locator('a[href="/news-updates/"]')).toContainText('News & Updates');
  await expect(about.locator('a[href="/contact/"]')).toContainText('Contact Us');
  await expect(drilldown.locator(':scope > p-drilldown-link a[href="/customize/"]')).toHaveCount(0);
  await expect(drilldown.locator(':scope > p-drilldown-link a[href="/contact/"]')).toHaveCount(0);
  await expect(drilldown.locator('p-drilldown-item[label="Support"]')).toHaveCount(0);
  await expect(drilldown.locator('p-drilldown-item[label="OURANOS"]')).toHaveCount(0);
  await expect(drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"] .nav-wheel-grid > a.nav-wheel-card')).toHaveCount(4);
  const wheelCards = drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"] .nav-wheel-grid > a.nav-wheel-card');
  await expect(wheelCards.locator('img')).toHaveCount(3);
  const wheelGrid = drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"] .nav-wheel-grid');
  await expect(wheelGrid).toHaveCSS('display', 'grid');
  await expect(wheelGrid).toHaveCSS('background-color', 'rgb(240, 240, 242)');
  await expect(wheelGrid).toHaveCSS('grid-template-columns', 'minmax(0px, 1fr)');
  for (let index = 0; index < 3; index += 1) {
    await expect(wheelCards.nth(index)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(wheelCards.nth(index)).toHaveCSS('border-radius', '24px');
    await expect(wheelCards.nth(index)).toHaveCSS('aspect-ratio', '1.78 / 1');
    await expect(wheelCards.nth(index).locator('img')).toHaveCSS('z-index', '0');
    await expect(wheelCards.nth(index)).toHaveAttribute('data-category');
  }
  const forgedCollection = drilldown.locator(':scope > p-drilldown-item[identifier="forged-collection"]');
  await expect(forgedCollection).toHaveCount(1);
  await expect(forgedCollection).toHaveAttribute('label', 'Forged Collection');
  await expect(forgedCollection.locator('a[href="/forged-wheels/by-application/"]')).toContainText('By Application');
  await expect(forgedCollection.locator('a[href="/forged-wheels/by-construction/"]')).toContainText('By Construction');
  await expect(forgedCollection.locator('a[href="/forged-wheels/by-style/"]')).toContainText('By Style');
  await expect(drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"] a[href="/cast-wheel-collection/"]')).toContainText('Cast Collection');
  await expect(drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"] a[href="/fitment-guide/"]')).toContainText('Wheel Fitment Guide');

  const recommendations = drilldown.locator(':scope > p-drilldown-item[identifier="ouranos-recommendations"]');
  await expect(recommendations).toHaveCount(1);
  await expect(recommendations.locator('p-drilldown-item')).toHaveCount(0);
  await expect(recommendations.locator('.nav-recommendation-group')).toHaveText([
    'European Performance',
    'American Performance',
    'Japanese Performance',
    'Performance SUV & EV',
  ]);
  const recommendationCards = recommendations.locator('.nav-wheel-grid > a.nav-wheel-card');
  await expect(recommendationCards).toHaveCount(10);
  await expect(recommendations.locator('a[href="/wheel-trends/"]')).toContainText('BMW M Series');
  await expect(recommendations.locator('a[href="/wheel-trends/porsche-911/"]')).toContainText('Porsche 911');
  await expect(recommendations.locator('a[href="/wheel-trends/ford-mustang/"]')).toContainText('Ford Mustang');
  await expect(recommendations.locator('a[href="/wheel-trends/toyota-gr-supra/"]')).toContainText('Toyota GR Supra');
  await expect(recommendations.locator('a[href="/wheel-trends/tesla-model-3-model-y/"]')).toContainText('Tesla Model 3 / Model Y');
  const engineeringTools = drilldown.locator(':scope > p-drilldown-item[identifier="engineering-tools"]');
  await expect(engineeringTools).toHaveAttribute('label', 'Engineering Tools');
  await expect(engineeringTools.locator('.nav-wheel-grid > a.nav-wheel-card')).toHaveCount(9);
  await expect(engineeringTools.locator('a[href="/customize/"]')).toContainText('Wheel Design Studio');
  await expect(engineeringTools.locator('a[href="/engineering-tools/#vehicle-fitment-finder"]')).toContainText('Vehicle Fitment Finder');
  await expect(engineeringTools.locator('a[href="/engineering-tools/#brake-clearance-checker"]')).toContainText('Brake Clearance Checker');
  await expect(drilldown.locator('a[href="/technical-support/"]')).toHaveCount(0);
  await expect(drilldown.locator('a[href="/fitment-report/"]')).toHaveCount(0);
  await expect(drilldown).not.toContainText('Fitment Engineering Report');


  const myVehicles = drilldown.locator(':scope > p-drilldown-link a[href="/my-garage/"]');
  await expect(myVehicles).toContainText('My Vehicles');
  await expect(myVehicles.locator('p-icon[name="car"]')).toHaveCount(1);
  const account = drilldown.locator(':scope > p-drilldown-link a[href="/account/"]');
  await expect(account).toContainText('Sign in / My Account');
  await expect(account.locator('p-icon[name="user"]')).toHaveCount(1);
});

test('shared header controls remain clickable on every public page', async ({ page }) => {
  for (const path of publicPages) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });

    const navButton = page.locator('#nav-button');
    await expect(navButton).toBeVisible();
    await navButton.click();
    await expect(page.locator('#nav-drilldown')).toHaveJSProperty('open', true);

    await page.reload({ waitUntil: 'domcontentloaded' });
    const aiButton = page.locator('#ouranos-ai-open');
    await expect(aiButton).toBeVisible();
    await aiButton.click();
    await expect(page.locator('#ouranos-ai-panel')).toHaveClass(/is-open/);
  }
});

test('shared Home header remains usable on mobile with a single-row action group', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/contact/', { waitUntil: 'domcontentloaded' });

  const header = page.locator('.ouranos-header');
  await expect(header).toHaveAttribute('data-header-variant', 'overlay');
  await expect(header.locator('.ouranos-header__brand')).toBeVisible();
  await expect(header.locator('#ouranos-language-trigger')).toHaveCount(0);
  await expect(header.locator('#ouranos-ai-open')).toBeVisible();
  await expect(header.locator('#nav-button')).toBeVisible();
  await expect(header.locator('#ouranos-account')).toBeVisible();
  await expect(header.locator('#ouranos-search-mobile')).toHaveCount(0);
  await expect(header.locator('#ouranos-search')).toHaveCount(0);
  await expect(header.locator('#ouranos-theme-toggle')).toHaveCount(0);
});
