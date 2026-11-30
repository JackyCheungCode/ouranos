import { expect, test } from '@playwright/test';

test('homepage reproduces the Porsche Taiwan home structure and preserves the shared OURANOS shell', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('Porsche | Official Website');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('main.porsche-home')).toHaveCount(1);
  await expect(page.locator('.porsche-home__hero-slide')).toHaveCount(4);
  await expect(page.locator('.porsche-home__hero-slide').first()).toBeVisible();
  await expect(page.locator('.porsche-home__hero-title').first()).toContainText('Cayenne Turbo Coupé Electric.');
  await expect(page.locator('.porsche-home__hero-slide video source')).toHaveAttribute('src', /newstv\.porsche\.com/);

  await expect(page.locator('#porsche-models-title')).toContainText('Your Porsche journey starts now.');
  await expect(page.locator('.porsche-home__model-card')).toHaveCount(6);
  await expect(page.locator('.porsche-home__model-card')).toContainText(['911','718','Taycan','Panamera','Macan','Cayenne']);
  await expect(page.locator('#porsche-finder-title')).toContainText('Find your new or pre-owned Porsche.');
  await expect(page.locator('.porsche-home__discover-card')).toHaveCount(3);
  await expect(page.locator('.porsche-home__discover-card')).toContainText(['E-Performance','911 Carrera T Formosa','Porsche Centres']);

  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('#nav-drilldown')).toContainText('Ouranos Wheels');
  await expect(page.locator('.home-super-search')).toHaveCount(0);
  await expect(page.locator('.home-manufacturing')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('homepage hero carousel advances, supports direct slide selection and pause', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const slides = page.locator('[data-home-slide]');
  await expect(slides.nth(0)).toBeVisible();
  await page.locator('[data-home-next]').click();
  await expect(slides.nth(1)).toBeVisible();
  await expect(slides.nth(0)).toBeHidden();
  await page.locator('[data-home-dot="3"]').click();
  await expect(slides.nth(3)).toBeVisible();
  await page.locator('[data-home-toggle]').click();
  await expect(page.locator('[data-home-toggle]')).toHaveAttribute('aria-label','Play slideshow');
});

test('homepage finder submits the entered location to Porsche Finder', async ({ page }) => {
  await page.route('https://finder.porsche.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Porsche Finder test</title>' }),
  );
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#porsche-finder-location').fill('Taipei');
  await page.locator('#porsche-finder-form button[type="submit"]').click();
  await expect(page).toHaveURL(/finder\.porsche\.com\/tw\/zh-TW\/search\?location=Taipei/);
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
  await expect(page.locator('.porsche-home__model-card')).toHaveCount(6);
  await expect(page.locator('.porsche-home__discover-card')).toHaveCount(3);
});

test('reduced motion keeps homepage content visible and stops hero video autoplay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.porsche-home__hero')).toBeVisible();
  await expect(page.locator('.porsche-home__model-card')).toHaveCount(6);
  await expect(page.locator('.porsche-home__hero-slide video')).toHaveJSProperty('autoplay', true);
  const paused = await page.locator('.porsche-home__hero-slide video').evaluate((video: HTMLVideoElement) => video.paused);
  expect(paused).toBeTruthy();
});