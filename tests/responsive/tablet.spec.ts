import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, PostLoginUrl } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

/**
 * Run with: RESPONSIVE=1 npx playwright test --project=tablet-ipad
 */
test.describe('Responsive › tablet (iPad Pro 11)', () => {
  test('TC-RESP-TAB-01: dashboard renders on tablet viewport', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(PostLoginUrl);
    await attachFullPage(adminPage, testInfo, 'tablet-dashboard.png');
  });

  test('TC-RESP-TAB-02: staff overview renders on tablet viewport', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await attachFullPage(adminPage, testInfo, 'tablet-staff.png');
  });
});
