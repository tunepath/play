import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('Asset Management module', () => {
  test('TC-ASSET-01: Asset Management sidebar item is reachable', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByText(/^Asset Management$/i).first()).toBeVisible();
  });

  test('TC-ASSET-02: clicking Asset Management expands a submenu', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^Asset Management$/i).first().click();
    await adminPage.waitForTimeout(1000);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });

  test('TC-ASSET-03: dashboard "Assets" tab is reachable', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const tab = adminPage.getByRole('button', { name: /^Assets$/ });
    await expect(tab).toBeVisible();
    await tab.click();
    await adminPage.waitForTimeout(1000);
  });
});
