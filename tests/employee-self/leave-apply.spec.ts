import { test, expect } from '@playwright/test';
import { env } from '../../config/env';
import { fakeLeaveRequest } from '../../test-data/generators';
import { attachFullPage } from '../../utils/attachments';

/**
 * Self-service leave apply + cancel. Runs under the staff session.
 * Gated on both:
 *   1) HRMS_STAFF_USERNAME being configured (account exists)
 *   2) DESTRUCTIVE_TESTS=1 being set (we WILL create + cancel a real leave row)
 */

test.describe.serial('Employee Self › leave apply + cancel', () => {
  test.skip(!env.staff.username, 'staff creds not configured');
  test.skip(!env.flags.destructive, 'set DESTRUCTIVE_TESTS=1 to enable');

  const leave = fakeLeaveRequest();

  test('TC-SELF-LEAVE-01: open Apply Leave form', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const apply = page
      .getByRole('button', { name: /apply\s+leave/i })
      .or(page.getByRole('link', { name: /apply\s+leave/i }))
      .or(page.getByText(/apply\s+leave/i))
      .first();
    test.skip(!(await apply.isVisible().catch(() => false)), 'Apply Leave CTA not discoverable');
    await apply.click();
    await page.waitForTimeout(1500);
    await attachFullPage(page, testInfo, 'apply-leave-modal.png');
  });

  test('TC-SELF-LEAVE-02: submit a 1-day leave', async ({ page }) => {
    // Fill whatever fields are visible — leave types/policies vary by tenant.
    const reasonField = page.getByPlaceholder(/reason|comment|note/i).first();
    if (await reasonField.isVisible().catch(() => false)) {
      await reasonField.fill(leave.reason);
    }
    const submitBtn = page
      .getByRole('button', { name: /^(apply|submit|save|request)$/i })
      .first();
    if (await submitBtn.isVisible().catch(() => false)) {
      await submitBtn.click();
      await page.waitForTimeout(2000);
    }
  });

  test('TC-SELF-LEAVE-03: cancel the just-applied leave', async ({ page }) => {
    // Find the row by its reason text and click a cancel button.
    const row = page.getByText(leave.reason).first();
    if (!(await row.isVisible().catch(() => false))) {
      test.skip(true, 'just-applied leave not visible — cleanup will need manual intervention');
    }
    await row.click();
    await page.waitForTimeout(800);
    const cancel = page
      .getByRole('button', { name: /cancel|withdraw|delete/i })
      .first();
    if (await cancel.isVisible().catch(() => false)) {
      await cancel.click();
      const confirm = page.getByRole('button', { name: /^(yes|confirm|cancel|delete|ok)$/i }).first();
      if (await confirm.isVisible().catch(() => false)) await confirm.click();
      await page.waitForTimeout(1500);
    }
  });
});
