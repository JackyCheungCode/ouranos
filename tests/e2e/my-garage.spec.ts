import { expect, test, type Page } from '@playwright/test';

async function mockVehicleCatalogue(page: Page) {
  await page.route('**/api/wheel-size/**', async (route) => {
    const requestUrl = new URL(route.request().url());
    const path = requestUrl.pathname;
    const url = requestUrl;
    const responses: Record<string, unknown> = {
      '/api/wheel-size/makes': {
        data: [
          { name: 'Porsche', slug: 'porsche' },
          { name: 'Toyota', slug: 'toyota' },
        ],
      },
      '/api/wheel-size/models': {
        data: [
          {
            name: url.searchParams.get('make') === 'toyota' ? 'Supra' : '911',
            slug: url.searchParams.get('make') === 'toyota' ? 'supra' : '911',
          },
        ],
      },
      '/api/wheel-size/years': {
        data: [
          {
            name: url.searchParams.get('model') === 'supra' ? '2024' : '2025',
            slug: url.searchParams.get('model') === 'supra' ? '2024' : '2025',
          },
        ],
      },
      '/api/wheel-size/modifications': {
        data: [
          {
            name: url.searchParams.get('year') === '2024' ? '3.0 Premium' : 'Carrera GTS',
            slug: url.searchParams.get('year') === '2024' ? '3-0-premium' : 'carrera-gts',
          },
        ],
      },
      '/api/wheel-size/search/by_model': {
        data: [
          {
            type: 'oe',
            technical: {
              bolt_pattern: url.searchParams.get('make') === 'toyota' ? '5x112' : '5x130',
              centre_bore: 71.6,
            },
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
}

async function choose(page: Page, selector: string, value: string) {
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
}

test('guest can save multiple vehicles and set an active vehicle without signing in', async ({
  page,
}) => {
  await mockVehicleCatalogue(page);
  await page.goto('/my-garage/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('OURANOS | My Vehicles');
  await expect(page.locator('#garage-mode')).toContainText('GUEST GARAGE');
  await expect(page.locator('#garage-make')).toBeEnabled();

  await choose(page, '#garage-make', 'porsche');
  await expect(page.locator('#garage-model')).toBeEnabled();
  await choose(page, '#garage-model', '911');
  await expect(page.locator('#garage-year')).toBeEnabled();
  await choose(page, '#garage-year', '2025');
  await expect(page.locator('#garage-modification')).toBeEnabled();
  await choose(page, '#garage-modification', 'carrera-gts');
  await page.locator('#garage-add-button').click();

  await expect(page.locator('.garage-vehicle')).toHaveCount(1);
  await expect(page.locator('.garage-vehicle')).toContainText('2025 Porsche 911');
  await expect(page.locator('.garage-vehicle')).toContainText('5x130');
  await expect(page.locator('.garage-vehicle')).toContainText('ACTIVE VEHICLE');
  await expect(page.locator('#garage-mode')).toContainText('2025 PORSCHE 911');

  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('ouranos.vehicle-garage.v1') || '{}'),
  );
  expect(saved.vehicles).toHaveLength(1);
  expect(saved.vehicles[0].factorySpecs).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ diameter: 20, pcd: '5x130' }),
      expect.objectContaining({ diameter: 21, pcd: '5x130' }),
    ]),
  );

  await choose(page, '#garage-make', 'toyota');
  await expect(page.locator('#garage-model')).toBeEnabled();
  await choose(page, '#garage-model', 'supra');
  await expect(page.locator('#garage-year')).toBeEnabled();
  await choose(page, '#garage-year', '2024');
  await expect(page.locator('#garage-modification')).toBeEnabled();
  await choose(page, '#garage-modification', '3-0-premium');
  await page.locator('#garage-add-button').click();
  await expect(page.locator('.garage-vehicle')).toHaveCount(2);
  await page.locator('.garage-vehicle [data-activate]').first().click();
  const multiVehicleGarage = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('ouranos.vehicle-garage.v1') || '{}'),
  );
  expect(multiVehicleGarage.vehicles).toHaveLength(2);
  expect(multiVehicleGarage.activeId).toBe(multiVehicleGarage.vehicles[0].id);

  await page.goto('/discover/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#finder-vehicle-status')).toContainText('2025 Porsche 911');
  await expect(page.locator('#finder-vehicle-status')).toContainText(
    'Forged designs remain available',
  );
});

test('garage and optional account entry are available from the shared sidebar', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const drilldown = page.locator('#nav-drilldown');
  await expect(drilldown.locator('a[href="/my-garage/"]')).toHaveText('My Vehicles');
  await expect(drilldown.locator('a[href="/account/"]')).toHaveText('Sign in / My Account');
  await page.goto('/account/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Your OURANOS account.' })).toBeVisible();
  await expect(page.getByText('Guest access is available')).toBeVisible();
  await expect(page.getByText('Email delivery setup is pending.')).toBeVisible();
});

test('garage account callout uses PDS dark scheme with readable heading and action', async ({
  page,
}) => {
  await page.goto('/my-garage/', { waitUntil: 'domcontentloaded' });
  const callout = page.locator('.garage-note');
  await expect(callout).toHaveClass(/scheme-dark/);
  await expect(callout.locator('p-heading')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(callout.locator('p-button')).toBeVisible();
});
