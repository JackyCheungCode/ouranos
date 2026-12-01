import { expect, test } from '@playwright/test';

async function applyDrawerFilter(page: import('@playwright/test').Page, id: string, value: string) {
  await page.locator('.ouranos-filter-trigger').click();
  await page.locator('#' + id + '--draft').evaluate((element, nextValue) => {
    const control = element as HTMLElement & { value: string };
    control.value = nextValue;
    control.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }, value);
  await page.locator('.ouranos-filter-drawer__apply').click();
}

test('Discover Wheels is served as a standalone PDS page', async ({ page }) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('OURANOS | Discover Wheels');
  await expect(page.locator('#discover-title')).toContainText('Discover Wheels');
  await expect(page.locator('#nav-drilldown')).toHaveCount(1);
  await expect(page.locator('#super-search-submit')).toBeVisible();
  await expect(page.locator('#finder-keyword')).toBeVisible();
  await expect(page.locator('[data-search-mode]')).toHaveCount(4);
  await expect(page.locator('[data-search-mode="keyword"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('#search-panel-keyword')).toBeVisible();
  await expect(page.locator('#search-panel-url')).toBeHidden();
  await page.locator('[data-search-mode="image"]').click();
  await expect(page.locator('#super-image-trigger')).toBeVisible();
  await page.locator('[data-search-mode="url"]').click();
  await expect(page.locator('#product-url')).toBeVisible();
  await expect(page.locator('#url-submit')).toBeVisible();
  await page.locator('[data-search-mode="vehicle"]').click();
  await expect(page.locator('#vehicle-market')).toBeVisible();
  await expect(page.locator('[data-method]')).toHaveCount(0);
});

test('Discover Wheels image intake validates files and previews accepted images', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-search-mode="image"]').click();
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

test('Discover vehicle mode retrieves Wheel-Size configurations and searches OURANOS variants', async ({
  page,
}) => {
  await page.route('**/api/wheel-size/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const responses: Record<string, unknown> = {
      '/api/wheel-size/makes': { data: [{ name: 'Porsche', slug: 'porsche' }] },
      '/api/wheel-size/models': { data: [{ name: '911', slug: '911' }] },
      '/api/wheel-size/years': { data: [{ name: '2025', slug: '2025' }] },
      '/api/wheel-size/modifications': { data: [{ name: 'Carrera GTS', slug: 'carrera-gts' }] },
      '/api/wheel-size/search/by_model': {
        data: [
          {
            type: 'oe',
            technical: { bolt_pattern: '5x130', centre_bore: 71.6 },
            wheels: [
              {
                front: { rim: { diameter: 20, width: 8.5, offset: 50 } },
                rear: { rim: { diameter: 21, width: 11.5, offset: 45 } },
              },
            ],
          },
        ],
      },
    };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(responses[path] || { data: [] }),
    });
  });
  let productsRequestIntercepted = false;
  await page.route(
    (url) => new URL(url).pathname === '/api/products',
    async (route) => {
      productsRequestIntercepted = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          products: [
            {
              id: 'ouranos-911-forged',
              product_type: 'forged',
              product_name: 'OURANOS 911 Forged',
              model: 'O-911',
              image_url: '/images/wheel-placeholder.svg',
              specs: [
                {
                  diameter_in: 20,
                  width_in: 8.5,
                  pcd_holes: 5,
                  pcd_mm: 130,
                  offset_mm: 50,
                  center_bore_mm: 71.6,
                  axle_position: 'front',
                },
                {
                  diameter_in: 21,
                  width_in: 11.5,
                  pcd_holes: 5,
                  pcd_mm: 130,
                  offset_mm: 45,
                  center_bore_mm: 71.6,
                  axle_position: 'rear',
                },
              ],
            },
          ],
          pagination: { page: 1, limit: 100, total: 1, pages: 1 },
        }),
      });
    },
  );
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-search-mode="vehicle"]').click();
  await expect(page.locator('#vehicle-make')).toBeEnabled();
  const choose = async (selector: string, value: string) => {
    await page.locator(selector).evaluate((element, nextValue) => {
      const select = element as HTMLElement & { value: string; name: string };
      select.value = nextValue;
      select.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail: { name: select.name, value: nextValue },
        }),
      );
    }, value);
  };
  await choose('#vehicle-make', 'porsche');
  await expect(page.locator('#vehicle-model')).toBeEnabled();
  await choose('#vehicle-model', '911');
  await expect(page.locator('#vehicle-year')).toBeEnabled();
  await choose('#vehicle-year', '2025');
  await expect(page.locator('#vehicle-modification')).toBeEnabled();
  await choose('#vehicle-modification', 'carrera-gts');
  await expect(page.locator('#vehicle-spec-table-wrap')).toBeVisible();
  await expect(page.locator('#vehicle-spec-rows')).toContainText('8.5J ×20');
  await expect(page.locator('#vehicle-spec-rows')).toContainText('11.5J ×21');
  await page.locator('.discover-vehicle-select-row').click();
  await expect(page.locator('#vehicle-search-products')).toBeEnabled();
  await page.locator('#vehicle-search-products').click();
  await expect(page.locator('#vehicle-catalog-results')).toBeVisible();
  await expect.poll(() => productsRequestIntercepted).toBe(true);
  await expect(page.locator('#vehicle-catalog-count')).toHaveText('1 matching product');
  await expect(page.locator('#vehicle-catalog-grid')).toContainText('OURANOS 911 Forged');
});

test('Discover Wheels applies forged and cast filters from the Porsche-style drawer', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#super-search-title')).toContainText('Find your wheel');
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(40);

  await page.locator('.ouranos-filter-trigger').click();
  await page.locator('#finder-type--draft').evaluate((el) => {
    (el as HTMLElement & { value: string }).value = 'forged';
    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  });
  await expect(page.locator('#finder-diameter-filter--draft')).toBeHidden();
  await page.locator('.ouranos-filter-drawer__apply').click();
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(20);
  await expect(page.locator('#finder-forged-note')).toBeVisible();

  await applyDrawerFilter(page, 'finder-design', 'Five-Spoke');
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(5);
  await expect(page.locator('#finder-results')).toContainText('FORGED REFERENCE');

  await page.locator('.ouranos-filter-trigger').click();
  await page.locator('.ouranos-filter-drawer__clear').click();
  await page.locator('.ouranos-filter-drawer__apply').click();
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(40);

  await applyDrawerFilter(page, 'finder-type', 'cast');
  await expect(page.locator('#finder-forged-note')).toBeHidden();
  await page.locator('.ouranos-filter-trigger').click();
  await expect(page.locator('#finder-diameter-filter--draft')).toBeVisible();
  await page.locator('.ouranos-filter-drawer__close').click();

  await applyDrawerFilter(page, 'finder-diameter', '20');
  await expect(page.locator('#finder-results .discover-finder-card')).toHaveCount(2);
  await expect(page.locator('#finder-results a').first()).toHaveAttribute('href', /type=cast/);
});

test('Discover diameter filtering never excludes forged designs when all wheel types are shown', async ({
  page,
}) => {
  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await applyDrawerFilter(page, 'finder-diameter', '20');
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
  const wheelPagination = page.getByRole('navigation', { name: 'Wheel search results pagination' });
  await expect(wheelPagination).toBeVisible();
  await expect(page.locator('#finder-results article:not([hidden])')).toHaveCount(12);
  await expect(wheelPagination.locator('.product-pagination__status')).toContainText('Page 1 of 4');
  await page
    .locator('.product-pagination p-button')
    .last()
    .evaluate((el: HTMLElement) => el.click());
  await expect(wheelPagination.locator('.product-pagination__status')).toContainText('Page 2 of 4');
  await page.locator('#finder-keyword').evaluate((el: HTMLInputElement) => {
    el.value = 'RI-D';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('RI-D');
  await expect(wheelPagination).toBeHidden();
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
  await expect(
    page
      .getByRole('navigation', { name: 'Wheel search results pagination' })
      .locator('.product-pagination__pages p-button'),
  ).toHaveCount(4);
});
