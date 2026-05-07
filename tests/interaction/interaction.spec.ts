import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('Interaction (chat) module', () => {
  test('TC-INT-01: Interaction sidebar item expands or navigates', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const startUrl = adminPage.url();
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^Interaction$/i).first().click();
    await adminPage.waitForTimeout(1500);
    const navigated = adminPage.url() !== startUrl;
    const expanded = (await adminPage.locator('a, button').count()) > before;
    expect(navigated || expanded).toBeTruthy();
  });
});
