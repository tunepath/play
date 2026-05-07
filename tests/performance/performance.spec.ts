import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Performance Management module', () => {
  test('TC-PERF-01: Performance is an expandable sidebar item', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^Performance$/i).first().click();
    await adminPage.waitForTimeout(1000);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });

  test('TC-PERF-02: dashboard "Performance" tab is rendered and clickable', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    const tab = adminPage.getByRole('button', { name: /^Performance$/ });
    await expect(tab).toBeVisible();
    await tab.click();
    await adminPage.waitForTimeout(1000);
    await attachFullPage(adminPage, testInfo, 'dashboard-performance-tab.png');
  });
});
