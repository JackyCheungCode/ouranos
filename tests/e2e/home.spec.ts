import { expect, test } from '@playwright/test';

test('homepage presents the OURANOS brand and primary product journeys', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('Ouranos | Precision in Every Form');
  await expect(page.locator('main.ouranos-home')).toHaveCount(1);
  await expect(page.locator('#home-title')).toContainText('Precision in Every Form.');
  await expect(page.locator('.home-hero video source')).toHaveAttribute(
    'src',
    '/videos/mood-porsche-gts.mp4',
  );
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
