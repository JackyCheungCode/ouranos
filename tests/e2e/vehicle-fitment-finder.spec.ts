import { expect, test, type Page } from '@playwright/test';

async function mockFinder(page: Page) {
  await page.route('**/api/wheel-size/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      '/api/wheel-size/makes': { data: [{ name: 'Porsche', slug: 'porsche' }] },
      '/api/wheel-size/models': { data: [{ name: '911', slug: '911' }] },
      '/api/wheel-size/years': { data: [{ name: '2025', slug: '2025' }] },
      '/api/wheel-size/modifications': { data: [{ name: 'Carrera GTS', slug: 'carrera-gts' }] },
      '/api/wheel-size/search/by_model': { data: [{ type: 'oe', technical: { bolt_pattern: '5x130', centre_bore: 71.6 }, wheels: [{ front: { rim: { diameter: 20, width: 8.5, offset: 50 } }, rear: { rim: { diameter: 21, width: 11.5, offset: 45 } } }] }] },
    };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data[path] || { data: [] }) });
  });
  await page.route('**/api/fitment-requests', async (route) => {
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, reference: 'VF-TEST1234' }) });
  });
  await page.route('**/api/products?*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      products: [{ id: 'ouranos-forged-01', product_name: 'OURANOS Forged One', model: 'F01', product_type: 'forged', summary: 'Forged wheel', image_url: '/images/wheel-placeholder.svg', specs: [
        { id: 'front', sku: 'F01-F', diameter_in: 20, width_in: 8.5, pcd_holes: 5, pcd_mm: 130, offset_mm: 50, center_bore_mm: 71.6, axle_position: 'front' },
        { id: 'rear', sku: 'F01-R', diameter_in: 21, width_in: 11.5, pcd_holes: 5, pcd_mm: 130, offset_mm: 45, center_bore_mm: 71.6, axle_position: 'rear' }
      ] }],
      pagination: { page: 1, limit: 100, total: 1, pages: 1 }
    }) });
  });
}

async function choose(page: Page, selector: string, value: string) {
  await page.locator(selector).selectOption(value);
}

test('Vehicle Fitment Finder retrieves global-market OEM data and matches OURANOS products', async ({ page }) => {
  await mockFinder(page);
  await page.goto('/vehicle-fitment-finder/');
  await expect(page).toHaveTitle('OURANOS | Vehicle Fitment Finder');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('#nav-drilldown')).toBeAttached();
  await expect(page.locator('footer.grid-template')).toBeAttached();
  await expect(page.locator('#vf-market')).toHaveValue('usdm');
  await choose(page, '#vf-market', 'eudm');
  await choose(page, '#vf-market', 'usdm');
  await choose(page, '#vf-make', 'porsche');
  await choose(page, '#vf-model', '911');
  await choose(page, '#vf-year', '2025');
  await choose(page, '#vf-variant', 'carrera-gts');
  await expect(page.locator('#vf-oem')).toBeVisible();
  await expect(page.locator('#vf-vehicle-title')).toContainText('2025 Porsche 911 Carrera GTS');
  await expect(page.locator('#vf-products')).toContainText('OURANOS Forged One');
  await expect(page.locator('#vf-products')).toContainText('ENGINEERING REVIEW REQUIRED');
  await page.getByRole('button', { name: 'Select for fitment report' }).click();
  await expect(page.locator('#vf-report-section')).toBeVisible();
  await expect(page.locator('#vf-report-content')).toContainText('ENGINEERING REVIEW REQUIRED');
  await page.locator('[name="name"]').fill('Test Customer');
  await page.locator('[name="email"]').fill('customer@example.com');
  await page.locator('[name="consent"]').check();
  await page.getByRole('button', { name: 'Submit engineering enquiry' }).click();
  await expect(page.locator('#vf-enquiry-status')).toContainText('VF-TEST1234');
});

test('Finder does not display fitment conclusions when vehicle API is unavailable', async ({ page }) => {
  await page.route('**/api/wheel-size/**', async (route) => route.fulfill({
    status: 503, contentType: 'application/json',
    body: JSON.stringify({ error: 'WHEEL_SIZE_NOT_CONFIGURED', message: 'Vehicle data is temporarily unavailable.' })
  }));
  await page.goto('/vehicle-fitment-finder/');
  await expect(page.locator('#vf-api-status')).toHaveText('LIVE VEHICLE DATA UNAVAILABLE');
  await expect(page.locator('#vf-message')).toContainText('Vehicle data is temporarily unavailable.');
});

test('VIN decoding is optional and restricted to the US market', async ({ page }) => {
  await mockFinder(page);
  await page.goto('/vehicle-fitment-finder/');
  await choose(page, '#vf-market', 'eudm');
  await page.locator('.vf-vin summary').click();
  await page.locator('#vf-vin').fill('WP0AB2A99SS123456');
  await page.locator('#vf-vin-decode').click();
  await expect(page.locator('#vf-vin-status')).toContainText('intended for supported US-market vehicles');
});


test('manual OEM fallback remains usable when Wheel-Size credentials are not configured', async ({ page }) => {
  await page.route('**/api/wheel-size/**', async (route) => route.fulfill({
    status: 503, contentType: 'application/json',
    body: JSON.stringify({ error: 'WHEEL_SIZE_NOT_CONFIGURED', message: 'Wheel Size API credentials are not configured on this Worker.' })
  }));
  await page.route('**/api/products?*', async (route) => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({
      products: [{ id: 'ouranos-forged-01', product_name: 'OURANOS Forged One', model: 'F01', product_type: 'Forged', specs: [
        { id: 'front', diameter_in: 20, width_in: 8.5, pcd_holes: 5, pcd_mm: 130, offset_mm: 50, center_bore_mm: 71.6, axle_position: 'front' },
        { id: 'rear', diameter_in: 21, width_in: 11.5, pcd_holes: 5, pcd_mm: 130, offset_mm: 45, center_bore_mm: 71.6, axle_position: 'rear' }
      ] }],
      pagination: { page: 1, limit: 100, total: 1, pages: 1 }
    })
  }));
  await page.route('**/api/fitment-requests', async (route) => route.fulfill({
    status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, reference: 'VF-MANUAL01' })
  }));
  await page.goto('/vehicle-fitment-finder/');
  await expect(page.locator('#vf-manual-entry')).toHaveAttribute('open', '');
  await page.locator('[name="make"]').fill('Porsche');
  await page.locator('[name="model"]').fill('911');
  await page.locator('[name="year"]').fill('2025');
  await page.locator('[name="variant"]').fill('Carrera GTS');
  await page.locator('[name="front_diameter"]').fill('20');
  await page.locator('[name="front_width"]').fill('8.5');
  await page.locator('[name="front_offset"]').fill('50');
  await page.locator('[name="rear_diameter"]').fill('21');
  await page.locator('[name="rear_width"]').fill('11.5');
  await page.locator('[name="rear_offset"]').fill('45');
  await page.locator('[name="front_pcd"]').fill('5x130');
  await page.locator('[name="front_bore"]').fill('71.6');
  await page.locator('[name="rear_pcd"]').fill('5x130');
  await page.locator('[name="rear_bore"]').fill('71.6');
  await page.getByRole('button', { name: 'Use these specifications and compare OURANOS products' }).click();
  await expect(page.locator('#vf-products')).toContainText('OURANOS Forged One');
  await page.getByRole('button', { name: 'Select for fitment report' }).click();
  await expect(page.locator('#vf-report-content')).toContainText('CUSTOMER-SUPPLIED OEM SPECIFICATIONS');
  await page.locator('[name="name"]').fill('Test Customer');
  await page.locator('[name="email"]').fill('customer@example.com');
  await page.locator('[name="consent"]').check();
  await page.getByRole('button', { name: 'Submit engineering enquiry' }).click();
  await expect(page.locator('#vf-enquiry-status')).toContainText('VF-MANUAL01');
});
