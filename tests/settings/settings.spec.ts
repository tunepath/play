import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Settings module', () => {
  test('TC-SET-01: Settings expands and reveals User Management', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Settings$/i).first().click();
    await adminPage.waitForTimeout(800);
    await expect(adminPage.getByText(/^User Management$/i).first()).toBeVisible();
    await attachFullPage(adminPage, testInfo, 'settings-expanded.png');
  });

  test('TC-SET-02: User Management page opens', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Settings$/i).first().click();
    await adminPage.waitForTimeout(800);
    await adminPage.getByText(/^User Management$/i).first().click();
    await adminPage.waitForTimeout(2500);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(adminPage.url()).not.toMatch(/\/admin\/dashboard$/);
    await attachFullPage(adminPage, testInfo, 'user-management.png');
  });

  test('TC-SET-03: User Management page renders without page errors', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Settings$/i).first().click();
    await adminPage.waitForTimeout(800);
    await adminPage.getByText(/^User Management$/i).first().click();
    await adminPage.waitForTimeout(2500);
    expect.soft(errors).toHaveLength(0);
  });
});
