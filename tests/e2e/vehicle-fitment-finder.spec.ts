import { expect, test, type Page } from '@playwright/test';

async function mockFinder(page: Page) {
  await page.route('**/api/wheel-size/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const data: Record<string, unknown> = {
      '/api/wheel-size/makes': { data: [{ name: 'Porsche', slug: 'porsche', logo: 'https://cdn.example.test/porsche.svg' }] },
      '/api/wheel-size/models': { data: [{ name: '911', slug: '911' }] },
      '/api/wheel-size/years': { data: [{ name: '2025', slug: '2025' }] },
      '/api/wheel-size/modifications': { data: [{ name: 'Carrera GTS', slug: 'carrera-gts' }] },
      '/api/wheel-size/search/by_model': { data: [{ technical: { bolt_pattern: '5x130', centre_bore: 71.6 }, wheels: [{ is_stock: true, front: { rim: '8.5Jx20 ET50', rim_width: '8.5', rim_diameter: '20', rim_offset: '50', tire_full: '245/35R20' }, rear: { rim: '11.5Jx21 ET45', rim_width: '11.5', rim_diameter: '21', rim_offset: '45', tire_full: '305/30R21' } }] }] },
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
  const control = page.locator(selector);
  if (await control.evaluate((element) => element.localName === 'p-select')) {
    await control.evaluate((element, nextValue) => {
      (element as HTMLElement & { value: string }).value = nextValue;
      element.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: nextValue } }));
    }, value);
  } else {
    await control.selectOption(value);
  }
}

test('Vehicle Fitment Finder retrieves global-market OEM data and matches OURANOS products', async ({ page }) => {
  await mockFinder(page);
  await page.goto('/vehicle-fitment-finder/');
  await expect(page).toHaveTitle('OURANOS | Vehicle Fitment Finder');
  await expect(page.locator('header[aria-label="OURANOS site header"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
  await expect(page.locator('footer')).toContainText('About Ouranos');
  await expect(page.locator('footer')).toContainText('Products & Services');
  await expect(page.locator('footer')).toContainText('Legal');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Engineering Tools');
  await page.keyboard.press('Escape');

  await expect(page.locator('#vf-market')).toHaveValue('usdm');
  await choose(page, '#vf-market', 'eudm');
  await choose(page, '#vf-market', 'usdm');
  await choose(page, '#vf-make', 'porsche');
  await choose(page, '#vf-model', '911');
  await choose(page, '#vf-year', '2025');
  await choose(page, '#vf-variant', 'carrera-gts');
  await expect(page.locator('#vf-oem')).toBeVisible();
  await expect(page.locator('.vf-oem-card__type')).toHaveText('FACTORY / OEM');
  await expect(page.locator('.vf-oem-card')).toContainText('8.5J × 20 in ET 50');
  await expect(page.locator('.vf-oem-card')).toContainText('11.5J × 21 in ET 45');
  await expect(page.locator('.vf-oem-card')).toContainText('5x130');
  await expect(page.locator('.vf-oem-card')).toContainText('71.6 mm');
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
  await expect(page.locator('#vf-data-status')).toHaveText('VEHICLE DATA UNAVAILABLE');
  await expect(page.locator('#vf-message')).toContainText('Vehicle specifications are temporarily unavailable.');
  await expect(page.locator('#vf-manual-entry')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Wheel-Size|NHTSA|API credentials/i);
});

test('VIN decoding is optional and restricted to the US market', async ({ page }) => {
  await mockFinder(page);
  await page.goto('/vehicle-fitment-finder/');
  await choose(page, '#vf-market', 'eudm');
  await page.locator('.vf-vin summary').click();
  await page.locator('#vf-vin').fill('WP0AB2A99SS123456');
  await page.locator('#vf-vin-decode').click();
  await expect(page.locator('#vf-vin-status')).toContainText('available for supported US-market vehicles');
});


test('manufacturer options display brand logos without exposing provider details', async ({ page }) => {
  await mockFinder(page);
  await page.goto('/vehicle-fitment-finder/');
  await expect(page.locator('#vf-make')).toBeVisible();
  await expect(page.locator('#vf-make')).toHaveClass(/fui-Select__select/);
  await expect(page.locator('main.vf-shell p-select, main.vf-shell p-button, main.vf-shell p-text')).toHaveCount(0);
  await expect(page.locator('#vf-manual-entry')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Wheel-Size|NHTSA|API credentials/i);
});
