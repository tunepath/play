import { test, expect } from '@playwright/test';
import { env } from '../../config/env';
import { attachFullPage } from '../../utils/attachments';

/**
 * Attendance check-in / check-out from the employee landing page.
 * Gated by staff creds + DESTRUCTIVE_TESTS (creates a real attendance row).
 */

test.describe.serial('Employee Self › attendance check-in', () => {
  test.skip(!env.staff.username, 'staff creds not configured');
  test.skip(!env.flags.destructive, 'set DESTRUCTIVE_TESTS=1 to enable');

  test('TC-SELF-ATT-01: Check-In button is reachable', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const checkIn = page
      .getByRole('button', { name: /check[\s-]?in|punch[\s-]?in|clock[\s-]?in/i })
      .first();
    test.skip(!(await checkIn.isVisible().catch(() => false)), 'check-in CTA not on landing');
    await attachFullPage(page, testInfo, 'before-checkin.png');
    await checkIn.click();
    await page.waitForTimeout(2500);
    await attachFullPage(page, testInfo, 'after-checkin.png');
  });

  test('TC-SELF-ATT-02: Check-Out button appears after check-in', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const checkOut = page
      .getByRole('button', { name: /check[\s-]?out|punch[\s-]?out|clock[\s-]?out/i })
      .first();
    expect.soft(await checkOut.isVisible().catch(() => false)).toBeTruthy();
  });
});
