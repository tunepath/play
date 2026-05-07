import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('Grievance module', () => {
  test('TC-GRV-01: Grievance sidebar item is reachable', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByText(/^Grievance$/i).first()).toBeVisible();
  });

  test('TC-GRV-02: clicking Grievance expands a submenu', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^Grievance$/i).first().click();
    await adminPage.waitForTimeout(1000);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });
});
