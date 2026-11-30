import { expect, test } from '@playwright/test';

test('homepage presents the OURANOS brand, hero search and three discovery journeys', async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('Ouranos | Precision in Every Form');
  await expect(page.locator('main.ouranos-home')).toHaveCount(1);
  await expect(page.locator('#home-title')).toContainText('Precision in Every Form.');
  const homeDocument = await request.get('/');
  const homeHtml = await homeDocument.text();
  expect(homeHtml).toContain('class="ouranos-banner-video');
  expect(homeHtml).toContain('<source src="/videos/mood-porsche-gts.mp4"');
  await expect(page.locator('.ouranos-header__video')).toHaveCount(0);
  await expect(page.locator('.ouranos-banner-video')).toHaveCount(1);
  await expect(page.locator('.ouranos-banner-video source')).toHaveAttribute(
    'src',
    '/videos/mood-porsche-gts.mp4',
  );

  const sharedHeroLayer = await page.evaluate(() => ({
    headerTop: document.querySelector('.ouranos-header')!.getBoundingClientRect().top,
    heroTop: document.querySelector('.home-hero')!.getBoundingClientRect().top,
    headerZ: Number(getComputedStyle(document.querySelector('.ouranos-header')!).zIndex),
    heroZ: Number(getComputedStyle(document.querySelector('.home-hero')!).zIndex) || 0,
  }));
  expect(sharedHeroLayer.heroTop).toBe(sharedHeroLayer.headerTop);
  expect(sharedHeroLayer.headerZ).toBeGreaterThan(sharedHeroLayer.heroZ);

  await expect(page.locator('.home-super-search')).toBeVisible();
  await expect(page.locator('.home-super-search__mode')).toHaveCount(4);
  await expect(page.locator('.home-explore-card')).toHaveCount(3);
  await expect(page.locator('.home-explore-card')).toContainText([
    'By Construction',
    'By Vehicle & Scenario',
    'By Design Style',
  ]);

  for (const href of [
    '/discover/?type=forged',
    '/discover/?type=cast',
    '/discover/?mode=vehicle',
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
  await expect(page.locator('main.ouranos-home > section')).toHaveCount(7);
  expect(pageErrors).toEqual([]);
});

test('hero search switches between keyword, product link, image and vehicle modes', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const inputRow = page.locator('#home-search-input-row');
  const prompt = page.locator('#home-search-prompt');
  const input = page.locator('#home-search-query');

  await expect(inputRow).toBeVisible();
  await expect(input).toHaveAttribute('type', 'search');

  await page.locator('[data-home-search-mode="url"]').click();
  await expect(input).toHaveAttribute('type', 'url');
  await expect(input).toHaveAttribute('placeholder', 'Paste a public product page URL');

  await page.locator('[data-home-search-mode="image"]').click();
  await expect(inputRow).toBeHidden();
  await expect(prompt).toBeVisible();
  await expect(prompt).toContainText('upload a JPG, PNG or WEBP');

  await page.locator('[data-home-search-mode="vehicle"]').click();
  await expect(prompt).toContainText('Wheel-Size vehicle data');

  await page.locator('[data-home-search-mode="keyword"]').click();
  await expect(inputRow).toBeVisible();
  await expect(input).toHaveAttribute('type', 'search');
});

test('category cards use exclusive PDS accordion expansion', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    await customElements.whenDefined('p-accordion');
  });

  const cards = page.locator('.home-explore-card');
  await expect(cards).toHaveCount(3);

  await cards.nth(0).locator('[slot="summary"]').click();
  await expect
    .poll(() =>
      cards.nth(0).evaluate((element) => (element as HTMLElement & { open: boolean }).open),
    )
    .toBe(true);
  await expect(cards.nth(0)).toContainText('Forged Wheels');
  await expect(cards.nth(0)).toContainText('Cast Wheels');

  await cards.nth(2).locator('[slot="summary"]').click();
  await expect
    .poll(() =>
      cards.nth(2).evaluate((element) => (element as HTMLElement & { open: boolean }).open),
    )
    .toBe(true);
  await expect
    .poll(() =>
      cards.nth(0).evaluate((element) => (element as HTMLElement & { open: boolean }).open),
    )
    .toBe(false);
  await expect(cards.nth(2)).toContainText('Five-Spoke');
  await expect(cards.nth(2)).toContainText('Mesh');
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
  await expect(page.locator('.home-super-search')).toBeVisible();
  await expect(page.locator('.home-explore-card')).toHaveCount(3);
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
    const selectors = ['.home-explore__grid', '.home-engineering', '.home-studio'];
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
      '.home-explore-card',
      '.home-explore-card__visual',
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
    expect(item.width).toBeGreaterThan(240);
  }

  expect(layout[1].top).toBeGreaterThanOrEqual(layout[0].top);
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
    .locator('.home-explore-card__visual img')
    .evaluateAll((images) => images.map((image) => (image as HTMLImageElement).loading));

  expect(loadingModes).toEqual(['eager', 'eager', 'eager']);
});
