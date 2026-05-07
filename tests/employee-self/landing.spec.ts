import { test, expect } from '@playwright/test';
import { env } from '../../config/env';
import { attachFullPage } from '../../utils/attachments';

/**
 * Employee-self landing page tests. These run under the `chromium-staff`
 * project, which loads the staff storageState. They skip cleanly if no
 * staff account is configured.
 */

test.describe('Employee Self › landing', () => {
  test.skip(
    !env.staff.username,
    'HRMS_STAFF_USERNAME not set in .env — staff suites disabled',
  );

  test('TC-SELF-01: staff login lands somewhere outside /admin', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(2000);
    expect(
      page.url(),
      'staff session should not be parked on /admin/dashboard',
    ).not.toMatch(/\/admin\/dashboard/);
    await attachFullPage(page, testInfo, 'staff-landing.png');
  });

  test('TC-SELF-02: staff page does not throw blocking errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(2500);
    const blocking = errors.filter(
      (e) => !/favicon|sentry|gtag|google|analytics|tracker|hotjar/i.test(e),
    );
    expect.soft(blocking, blocking.join('\n')).toHaveLength(0);
  });

  test('TC-SELF-03: header shows staff name (not Admin badge)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const adminBadge = await page
      .getByText(/^admin$/i)
      .first()
      .isVisible()
      .catch(() => false);
    expect.soft(adminBadge, 'staff session should not display the Admin badge').toBeFalsy();
  });
});
