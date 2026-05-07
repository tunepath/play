import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { sqlInjectionPayloads, xssPayloads } from '../../test-data/security-payloads';

/**
 * Cross-module input-validation security pass: paste hostile strings into
 * any visible search/filter inputs and verify nothing crashes or alerts.
 *
 * We restrict ourselves to *non-persistent* inputs (search/filter), so this
 * is safe to run on production.
 */

const PAGES_WITH_SEARCH = [
  Routes.staffOverview,
  Routes.attendance,
  Routes.leavesPendingApproval,
  Routes.permissionApprovals,
  Routes.punchApprovals,
  Routes.fineApprovals,
  Routes.loans,
  Routes.expenseClaims,
  Routes.payslipRequests,
];

test.describe('Security › input attack payloads on search inputs', () => {
  for (const route of PAGES_WITH_SEARCH) {
    test(`TC-SEC-XSS @ ${route}: XSS payloads in search do not execute`, async ({
      adminPage,
    }) => {
      let alertFired = false;
      adminPage.on('dialog', (d) => {
        alertFired = true;
        d.dismiss().catch(() => undefined);
      });

      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
      if (!(await search.isVisible().catch(() => false))) test.skip(true, 'no search input');

      for (const payload of xssPayloads) {
        await search.fill(payload);
        await adminPage.waitForTimeout(400);
        await search.fill('');
      }
      expect(alertFired, 'no XSS payload should ever fire an alert').toBeFalsy();
    });

    test(`TC-SEC-SQLI @ ${route}: SQLi payloads in search do not crash`, async ({
      adminPage,
    }) => {
      const errors: string[] = [];
      adminPage.on('pageerror', (e) => errors.push(e.message));

      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
      if (!(await search.isVisible().catch(() => false))) test.skip(true, 'no search input');

      for (const payload of sqlInjectionPayloads) {
        await search.fill(payload);
        await adminPage.waitForTimeout(400);
        await search.fill('');
      }
      expect.soft(errors).toHaveLength(0);
    });
  }
});
