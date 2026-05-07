import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('HRMS Geo (geo-tracking) module', () => {
  test('TC-GEO-01: HRMS Geo sidebar item is visible', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByText(/^HRMS Geo$/i).first()).toBeVisible();
  });

  test('TC-GEO-02: clicking HRMS Geo opens a submenu', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^HRMS Geo$/i).first().click();
    await adminPage.waitForTimeout(1200);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });
});
