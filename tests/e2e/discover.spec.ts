import { expect, test } from '@playwright/test';

test('Discover Wheels is served as a standalone PDS page', async ({ page }) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('OURANOS | Discover Wheels');
  await expect(page.locator('#discover-title')).toContainText('Discover Wheels');
  await expect(page.locator('#nav-drilldown')).toHaveCount(1);
  await expect(page.locator('#super-search-submit')).toBeVisible();
  await expect(page.locator('#super-image-trigger')).toBeVisible();
  await expect(page.locator('#finder-keyword')).toBeVisible();
  await expect(page.locator('[data-method]')).toHaveCount(0);
});

test('Discover Wheels image intake validates files and previews accepted images', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('#wheel-image').setInputFiles({
    name: 'reference.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pZ8AAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await expect(page.locator('#image-status')).toContainText('Reference image ready');
  await expect(page.locator('#image-submit')).not.toHaveAttribute('disabled', '');
  await expect(page.locator('#image-preview')).toBeVisible();
  await page.locator('#remove-image').click();
  await expect(page.locator('#image-submit')).toHaveAttribute('disabled', '');
  await expect(page.locator('#image-preview')).toBeHidden();
});

test('Discover Wheels super search rejects unsafe product URLs', async ({ page }) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = 'http://127.0.0.1/admin';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#super-search-submit').click();
  await expect(page.locator('#url-status')).toContainText('public product page URL');
  await expect(page.locator('#url-status')).toHaveAttribute('data-state', 'error');
});

test('URL discovery shows extracted product details and waits for explicit confirmation', async ({
  page,
}) => {
  let confirmed = false;
  await page.route('**/api/discover/url', async (route) => {
    await route.fulfill({
      status: 202,
      contentType: 'application/json',
      body: JSON.stringify({ jobId: '123e4567-e89b-12d3-a456-426614174000', status: 'queued' }),
    });
  });
  await page.route('**/api/discover/jobs/**', async (route) => {
    if (route.request().method() === 'POST') {
      confirmed = true;
      await route.fulfill({
        status: 202,
        contentType: 'application/json',
        body: JSON.stringify({ jobId: '123e4567-e89b-12d3-a456-426614174000', status: 'queued' }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        job: { id: '123e4567-e89b-12d3-a456-426614174000', status: 'completed' },
        reference: {
          extracted_title: 'Forged Performance Wheel',
          extracted_brand: 'Example Wheels',
          extracted_model: 'F-01',
          extracted_image_url: 'https://example.com/wheel.jpg',
          extracted_specs_json: JSON.stringify({
            sku: 'F01-19',
            diameter: 19,
            width: 8.5,
            pcdHoles: 5,
            pcdMm: 112,
            offsetMm: 35,
          }),
          source_domain: 'example.com',
          confirmation_status: confirmed ? 'confirmed' : 'pending',
        },
        matches: confirmed
          ? [
              {
                id: 'match-1',
                match_type: 'specification_similar',
                product_name: 'OURANOS Test Wheel',
                similarity_score: null,
              },
            ]
          : [],
      }),
    });
  });
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = 'https://example.com/product/wheel';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#super-search-submit').click();
  await expect(page.locator('#url-product-preview')).toBeVisible();
  await expect(page.locator('#url-product-title')).toContainText('Forged Performance Wheel');
  await expect(page.locator('#url-product-image')).toHaveAttribute(
    'src',
    'https://example.com/wheel.jpg',
  );
  await expect(page.locator('#url-product-fields')).toContainText('Example Wheels');
  await expect(page.locator('#url-product-fields')).toContainText('5 × 112');
  await expect(page.locator('#url-status')).toContainText('Review the extracted details');
  await expect(page.locator('#discovery-results')).toHaveCount(0);
  await page.locator('#url-confirm-search').click();
  await expect.poll(() => confirmed).toBe(true);
  await expect(page.locator('#discover-api-results')).toContainText('OURANOS Test Wheel');
  await expect(page.locator('#discover-api-results')).toContainText('specification similar');
});

test('Discover Wheels filters forged and cast references across multiple dimensions', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#super-search-title')).toContainText('Find your wheel');
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(40);
  await page.locator('#finder-type').evaluate((el: HTMLSelectElement) => {
    el.value = 'forged';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(20);
  await expect(page.locator('#finder-diameter-filter')).toBeHidden();
  await expect(page.locator('#finder-forged-note')).toBeVisible();
  await page.locator('#finder-design').evaluate((el: HTMLSelectElement) => {
    el.value = 'Five-Spoke';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(5);
  await expect(page.locator('#finder-results')).toContainText('FORGED REFERENCE');
  await page.locator('#finder-reset').evaluate((el: HTMLElement) => el.click());
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(40);
  await page.locator('#finder-type').evaluate((el: HTMLSelectElement) => {
    el.value = 'cast';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#finder-diameter-filter')).toBeVisible();
  await expect(page.locator('#finder-forged-note')).toBeHidden();
  await page.locator('#finder-diameter').evaluate((el: HTMLSelectElement) => {
    el.value = '20';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(2);
  await expect(page.locator('#finder-results a').first()).toHaveAttribute('href', /type=cast/);
});

test('Discover diameter filtering never excludes forged designs when all wheel types are shown', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('#finder-diameter').evaluate((el: HTMLSelectElement) => {
    el.value = '20';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(22);
  await expect(
    page.locator('#finder-results .discover-finder-card').filter({ hasText: 'FORGED REFERENCE' }),
  ).toHaveCount(20);
});

test('Discover Wheels keyword search and pagination work with multidimensional filters', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  const cards = page.locator('#finder-results .discover-finder-card');
  await expect(cards).toHaveCount(40);
  await expect(page.locator('.product-pagination')).toBeVisible();
  await expect(page.locator('#finder-results article:not([hidden])')).toHaveCount(12);
  await expect(page.locator('.product-pagination__status')).toContainText('Page 1 of 4');
  await page
    .locator('.product-pagination p-button')
    .last()
    .evaluate((el: HTMLElement) => el.click());
  await expect(page.locator('.product-pagination__status')).toContainText('Page 2 of 4');
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = 'RI-D';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('RI-D');
  await expect(page.locator('.product-pagination')).toBeHidden();
});

test('Discover Wheels super search is responsive without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#discover-super-search')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator('#finder-results article:not([hidden])')).toHaveCount(12);
});

test('super search submits keywords through the unified search control and exposes numbered pages', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = 'RI-D';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#super-search-submit').click();
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(1);
  await expect(page.locator('#finder-results')).toContainText('RI-D');
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('#super-search-submit').click();
  await expect(page.locator('.product-pagination__pages p-button')).toHaveCount(4);
});
