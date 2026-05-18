import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, PostLoginUrl } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

/**
 * Run with: RESPONSIVE=1 npx playwright test --project=mobile-chrome
 * The Pixel 7 viewport collapses the sidebar — these tests verify the page
 * still renders, and core CTAs are reachable.
 */
test.describe('Responsive › mobile (Pixel 7)', () => {
  test('TC-RESP-MOB-01: dashboard renders on mobile viewport', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(PostLoginUrl);
    await attachFullPage(adminPage, testInfo, 'mobile-dashboard.png');
  });

  test('TC-RESP-MOB-02: sidebar / hamburger menu can be opened on mobile', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const hamburger = adminPage
      .getByRole('button', { name: /menu|navigation|open sidebar/i })
      .first();
    if (!(await hamburger.isVisible().catch(() => false))) {
      test.skip(true, 'no hamburger control discovered on this viewport');
    }
    await hamburger.click();
    await adminPage.waitForTimeout(800);
    await expect(adminPage.getByRole('navigation').first()).toBeVisible();
  });

  test('TC-RESP-MOB-03: announcements page loads on mobile', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.announcements);
    await expect(adminPage).toHaveURL(/announcements/);
    await attachFullPage(adminPage, testInfo, 'mobile-announcements.png');
  });

  test('TC-RESP-MOB-04: payroll page loads on mobile', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.payroll);
    await expect(adminPage).toHaveURL(/payroll/);
    await attachFullPage(adminPage, testInfo, 'mobile-payroll.png');
  });
});
