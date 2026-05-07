import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

/**
 * Run with: CROSS_BROWSER=1 npx playwright test --project=firefox --project=webkit
 *
 * Same suite, executed on all 3 browser engines, validates rendering
 * portability of critical pages.
 */
test.describe('Cross-browser › critical-page smoke', () => {
  for (const [name, route] of Object.entries({
    'login-redirected': Routes.adminDashboard,
    payroll: Routes.payroll,
    announcements: Routes.announcements,
    'staff-overview': Routes.staffOverview,
  })) {
    test(`TC-CROSS-${name}: ${route} renders`, async ({ adminPage, browserName }, testInfo) => {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await attachFullPage(adminPage, testInfo, `${browserName}-${name}.png`);
    });
  }
});
