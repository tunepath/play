import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Celebration module', () => {
  test('TC-CEL-01: Celebration page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.adminCelebration);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await expect(adminPage).toHaveURL(/celebration/);
    await attachFullPage(adminPage, testInfo, 'celebration.png');
  });

  test('TC-CEL-02: clicking Celebration in the sidebar navigates correctly', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Celebration$/i).first().click();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(/celebration/);
  });
});
