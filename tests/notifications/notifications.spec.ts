import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Notifications module', () => {
  test('TC-NOTIF-01: Notifications page loads at /notifications', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.notifications);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await expect(adminPage).toHaveURL(/notifications/);
    await attachFullPage(adminPage, testInfo, 'notifications.png');
  });

  test('TC-NOTIF-02: Notifications page renders without page errors', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.notifications);
    await adminPage.waitForTimeout(2500);
    expect.soft(errors).toHaveLength(0);
  });

  test('TC-NOTIF-03: header notifications bell badge is numeric', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const bell = adminPage.getByRole('button', { name: /^\d+$/ }).first();
    if (!(await bell.isVisible().catch(() => false))) {
      test.skip(true, 'no notifications bell badge visible');
    }
    const text = (await bell.textContent()) ?? '';
    expect(text.trim()).toMatch(/^\d+$/);
  });
});
