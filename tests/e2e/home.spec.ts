import { expect, test } from '@playwright/test';

test('OURANOS homepage preserves the shared shell and presents the official brand structure', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('OURANOS | Performance Wheel Engineering & Manufacturing');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('main.ouranos-home')).toHaveCount(1);
  await expect(page.locator('.porsche-home__hero-slide')).toHaveCount(3);
  await expect(page.locator('.porsche-home__hero-slide').first()).toBeVisible();
  await expect(page.locator('.porsche-home__hero-title').first()).toContainText('Performance Wheel Engineering');
  const heroCta = page.locator('.porsche-home__hero-slide:visible .porsche-home__cta');
  await expect(heroCta).toBeVisible();
  await expect(heroCta).toContainText('Explore our wheels');
  await expect(heroCta).toHaveAttribute('href', '/discover/');
  await expect(heroCta).toHaveCSS('color', 'rgb(23, 23, 23)');
  await expect(heroCta).toHaveCSS('-webkit-text-fill-color', 'rgb(23, 23, 23)');
  await expect(heroCta).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.porsche-home__category-card')).toHaveCount(3);
  await expect(page.locator('.porsche-home__category-copy h3')).toContainText(['Forged & Cast Wheels', 'Design & Finishes', 'Vehicle & Fitment']);
  await expect(page.locator('#home-super-search')).toBeVisible();
  await expect(page.locator('.home-super-search__mode')).toHaveCount(4);
  await expect(page.locator('#engineering-title')).toContainText('Performance is engineered, not assumed.');
  await expect(page.locator('.porsche-home__expertise-card')).toHaveCount(2);
  await expect(page.locator('.porsche-home__discover-card')).toHaveCount(3);
  await expect(page.locator('.porsche-home__media-credits')).toHaveCount(0);
  await expect(page.getByText('Image credits & usage', { exact: true })).toHaveCount(0);
  await expect(page.locator('footer')).toBeVisible();
  const drilldown = page.locator('#nav-drilldown');
  await expect(drilldown.locator('p-drilldown-item[identifier="ouranos-wheels"]')).toHaveCount(0);
  await expect(drilldown.locator(':scope > p-drilldown-item[identifier="forged-collection"]')).toHaveAttribute('label', 'Forged Collection');
  await expect(drilldown).toContainText('All Forged Wheels');
  await expect(drilldown).toContainText('Cast Collection');
  await expect(drilldown).toContainText('Discover Wheels');
  await expect(drilldown).toContainText('Find Your Wheels');
  await expect(drilldown).toContainText('Wheel Fitment Guide');
  expect(pageErrors).toEqual([]);
});

test('homepage hero carousel advances, supports direct selection and pause', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const slides = page.locator('[data-home-slide]');
  await expect(slides.nth(0)).toBeVisible();
  await page.locator('[data-home-next]').click();
  await expect(slides.nth(1)).toBeVisible();
  await expect(slides.nth(0)).toBeHidden();
  await page.locator('[data-home-dot="2"]').click();
  await expect(slides.nth(2)).toBeVisible();
  await page.locator('[data-home-toggle]').click();
  await expect(page.locator('[data-home-toggle]')).toHaveAttribute('aria-label', 'Play slideshow');
});

test('super search switches between keyword, product link, image and vehicle modes', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const inputRow = page.locator('#home-search-input-row');
  const input = page.locator('#home-search-query');
  await expect(inputRow).toBeVisible();
  await expect(input).toHaveAttribute('type', 'search');
  await page.locator('[data-home-search-mode="url"]').click();
  await expect(input).toHaveAttribute('type', 'url');
  await page.locator('[data-home-search-mode="image"]').click();
  await expect(inputRow).toBeHidden();
  await expect(page.locator('#home-image-panel')).toBeVisible();
  await page.locator('[data-home-search-mode="vehicle"]').click();
  await expect(page.locator('#home-vehicle-panel')).toBeVisible();
  await page.locator('[data-home-search-mode="keyword"]').click();
  await expect(inputRow).toBeVisible();
});

test('keyword search passes the query to Discover Wheels', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#home-search-query').evaluate((element) => {
    (element as HTMLElement & { value: string }).value = 'forged multi spoke';
  });
  await page.locator('#home-search-submit').click();
  await expect(page).toHaveURL(/\/discover\/\?mode=keyword&q=forged\+multi\+spoke/);
});

test('homepage layout remains within the viewport on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator('.porsche-home__hero')).toBeVisible();
  await expect(page.locator('.porsche-home__category-card')).toHaveCount(3);
  await expect(page.locator('.porsche-home__discover-card')).toHaveCount(3);
});

test('reduced motion keeps homepage content visible and disables carousel autoplay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.porsche-home__hero')).toBeVisible();
  await expect(page.locator('.porsche-home__category-card')).toHaveCount(3);
  await expect(page.locator('[data-home-toggle]')).toHaveAttribute('aria-label', 'Play slideshow');
});

test('image search reports a missing server job ID instead of polling an invalid endpoint', async ({ page }) => {
  await page.route('**/api/discover/image', async (route) => {
    await route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify({ accepted: true }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-home-search-mode="image"]').click();
  await expect(page.locator('#home-image-panel')).toBeVisible();
  await page.locator('#home-image-file').setInputFiles({
    name: 'wheel-reference.png',
    mimeType: 'image/png',
    buffer: Buffer.from('test-image'),
  });
  await expect(page.locator('#home-image-submit')).toBeEnabled();
  await page.locator('#home-image-submit').evaluate((element) => element.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })));
  await expect(page.locator('#home-image-status')).toContainText('server did not return a job ID');
});

test('image search rejects unsupported files and disables submission', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#home-image-file').setInputFiles({
    name: 'reference.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('not-an-image'),
  });
  await expect(page.locator('#home-image-submit')).toHaveAttribute('disabled', '');
  await expect(page.locator('#home-image-status')).toContainText('selected file is not supported');
});
