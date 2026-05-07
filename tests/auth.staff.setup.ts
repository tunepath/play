import { test as setup, expect } from '@playwright/test';
import { env } from '../config/env';

/**
 * Logs in as the non-admin staff user and saves storageState. Skipped if
 * staff credentials aren't configured in .env.
 *
 * Saves to .auth/staff.json which is consumed by the `chromium-staff` and
 * `rbac` projects.
 */

setup('authenticate as staff (non-admin)', async ({ page }) => {
  setup.skip(
    !env.staff.username || !env.staff.password,
    'HRMS_STAFF_USERNAME / HRMS_STAFF_PASSWORD not set — staff suites will skip',
  );

  await page.goto('/');
  await page.waitForLoadState('networkidle').catch(() => undefined);

  await page.getByPlaceholder(/email/i).fill(env.staff.username!);
  await page.getByPlaceholder(/password/i).fill(env.staff.password!);
  await page.getByRole('button', { name: /^login$/i }).click();

  // Staff lands somewhere other than /admin/dashboard — the exact route
  // varies by tenant config (often /staff/me, /me, /dashboard, /home).
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(3000);
  expect(page.url(), 'staff login should land us SOMEWHERE other than the login page').not.toMatch(
    /\/$|\/login/,
  );

  await page.context().storageState({ path: env.staffStorageStatePath });
});
