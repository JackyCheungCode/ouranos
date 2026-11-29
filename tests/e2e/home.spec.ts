import { expect, test } from '@playwright/test';

test('homepage presents the OURANOS brand and primary product journeys', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('Ouranos | Precision in Every Form');
  await expect(page.locator('main.ouranos-home')).toHaveCount(1);
  await expect(page.locator('#home-title')).toContainText('Precision in Every Form.');
  await expect(page.locator('.ouranos-banner-video source')).toHaveAttribute(
    'src',
    '/videos/mood-porsche-gts.mp4',
  );
  await expect(page.locator('.ouranos-header__video')).toHaveCount(0);
  await expect(page.locator('.ouranos-banner-video')).toHaveCount(1);
  const sharedHeroLayer = await page.evaluate(() => ({
    headerTop: document.querySelector('.ouranos-header')!.getBoundingClientRect().top,
    videoTop: document.querySelector('.ouranos-banner-video')!.getBoundingClientRect().top,
    headerZ: Number(getComputedStyle(document.querySelector('.ouranos-header')!).zIndex),
    heroZ: Number(getComputedStyle(document.querySelector('.home-hero')!).zIndex) || 0,
  }));
  expect(sharedHeroLayer.videoTop).toBe(sharedHeroLayer.headerTop);
  expect(sharedHeroLayer.headerZ).toBeGreaterThan(sharedHeroLayer.heroZ);
  await expect(page.locator('.home-hero p-button[href="/discover/"]')).toContainText(
    'Discover Wheels',
  );
  await expect(page.locator('.home-category--forged p-button')).toHaveAttribute(
    'href',
    '/forged-wheels/collection/',
  );
  await expect(page.locator('.home-category--cast p-button')).toHaveAttribute(
    'href',
    '/cast-wheel-collection/',
  );

  for (const href of [
    '/discover/',
    '/forged-wheels/collection/',
    '/cast-wheel-collection/',
    '/fitment-guide/',
    '/customize/',
    '/contact/',
  ]) {
    await expect(
      page.locator(`main a[href="${href}"], main p-button[href="${href}"]`).first(),
    ).toBeAttached();
  }

  await expect(page.locator('main a[href="/fitment"]')).toHaveCount(0);
  await expect(page.locator('.ouranos-header')).toHaveAttribute('data-header-variant', 'overlay');
  await expect(page.locator('#nav-drilldown')).toContainText('Ouranos Wheels');
  await expect(page.locator('footer')).toContainText('Products & Services');
  await expect(page.locator('main.ouranos-home > section')).toHaveCount(8);
  expect(pageErrors).toEqual([]);
});

test('homepage remains responsive without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));

  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator('.home-category--forged')).toBeVisible();
  await expect(page.locator('.home-category--cast')).toBeVisible();
});

test('homepage uses readable hero contrast, bounded section widths and loaded photography', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect
    .poll(() => page.locator('.home-hero').evaluate((element) => getComputedStyle(element).color))
    .toBe('rgb(255, 255, 255)');

  const layout = await page.evaluate(() => {
    const selectors = ['.home-discovery', '.home-engineering', '.home-studio'];
    return selectors.map((selector) => {
      const rect = document.querySelector(selector)!.getBoundingClientRect();
      return { width: rect.width, left: rect.left, right: rect.right };
    });
  });

  for (const section of layout) {
    expect(section.width).toBeLessThanOrEqual(1320);
    expect(section.left).toBeGreaterThanOrEqual(20);
    expect(section.right).toBeLessThanOrEqual(1420);
  }

  await page.locator('.ouranos-home img').evaluateAll((images) => {
    images.forEach((image) => {
      (image as HTMLImageElement).loading = 'eager';
    });
  });

  await expect
    .poll(
      () =>
        page
          .locator('.ouranos-home img')
          .evaluateAll((images) =>
            images.every(
              (image) =>
                (image as HTMLImageElement).complete &&
                (image as HTMLImageElement).naturalWidth > 0,
            ),
          ),
      { timeout: 15000 },
    )
    .toBeTruthy();
});

test('homepage feature sections stack cleanly on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const layout = await page.evaluate(() =>
    [
      '.home-discovery__visual',
      '.home-discovery__copy',
      '.home-bespoke__visual',
      '.home-bespoke__copy',
    ].map((selector) => {
      const rect = document.querySelector(selector)!.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, width: rect.width };
    }),
  );

  for (const item of layout) {
    expect(item.left).toBeGreaterThanOrEqual(0);
    expect(item.right).toBeLessThanOrEqual(390);
    expect(item.width).toBeGreaterThan(300);
  }

  expect(layout[1].top).toBeGreaterThan(layout[0].top);
  expect(layout[3].top).toBeGreaterThan(layout[2].top);
});

test('hero index stays clear of the shared overlay header', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const positions = await page.evaluate(() => ({
    headerBottom: document.querySelector('.ouranos-header')!.getBoundingClientRect().bottom,
    indexTop: document.querySelector('.home-hero__index')!.getBoundingClientRect().top,
  }));

  expect(positions.indexTop).toBeGreaterThan(positions.headerBottom + 24);
});

test('primary homepage photography is requested eagerly', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const loadingModes = await page
    .locator('.home-discovery__visual img, .home-category__image img')
    .evaluateAll((images) => images.map((image) => (image as HTMLImageElement).loading));

  expect(loadingModes).toEqual(['eager', 'eager', 'eager']);
});
