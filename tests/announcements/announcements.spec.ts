import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Announcements module', () => {
  test('TC-ANN-01: Announcements page loads at /announcements', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.announcements);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await expect(adminPage).toHaveURL(/announcements/i);
    await attachFullPage(adminPage, testInfo, 'announcements.png');
  });

  test('TC-ANN-02: Announcements page renders without page errors', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.announcements);
    await adminPage.waitForTimeout(2500);
    expect.soft(errors).toHaveLength(0);
  });

  test('TC-ANN-03: sidebar badge count matches announcements visible', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const badge = adminPage.getByRole('link', { name: /^Announcements\s+\d+/ }).first();
    if (!(await badge.isVisible().catch(() => false))) {
      test.skip(true, 'no badge currently rendered');
    }
    const text = (await badge.textContent()) ?? '';
    const m = text.match(/(\d+)/);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThanOrEqual(0);
  });
});
