import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('LMS (Learning Management System) module', () => {
  test('TC-LMS-01: LMS sidebar item expands a submenu', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^LMS$/i).first().click();
    await adminPage.waitForTimeout(1000);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });

  test('TC-LMS-02: dashboard "LMS" tab is reachable', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const tab = adminPage.getByRole('button', { name: /^LMS$/ });
    await expect(tab).toBeVisible();
    await tab.click();
    await adminPage.waitForTimeout(1000);
  });
});
