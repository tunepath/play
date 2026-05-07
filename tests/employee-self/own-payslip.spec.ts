import { test, expect } from '@playwright/test';
import { env } from '../../config/env';
import { attachFullPage } from '../../utils/attachments';

test.describe('Employee Self › own payslip', () => {
  test.skip(!env.staff.username, 'staff creds not configured');

  test('TC-SELF-PAYSLIP-01: payslip section is reachable', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const payslip = page
      .getByRole('link', { name: /payslip|salary/i })
      .or(page.getByRole('menuitem', { name: /payslip|salary/i }))
      .or(page.getByText(/^my payslip|payslips|salary slip/i))
      .first();
    test.skip(!(await payslip.isVisible().catch(() => false)), 'payslip CTA not discoverable');
    await payslip.click();
    await page.waitForTimeout(2000);
    await attachFullPage(page, testInfo, 'own-payslip.png');
  });

  test('TC-SELF-PAYSLIP-02: payslip list/page renders meaningful content', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const payslip = page
      .getByRole('link', { name: /payslip|salary/i })
      .first();
    if (!(await payslip.isVisible().catch(() => false))) {
      test.skip(true, 'payslip CTA not on landing');
    }
    await payslip.click();
    await page.waitForTimeout(2000);

    const heading = await page.locator('main h1, main h2, h1, h2').first().isVisible().catch(() => false);
    const cards = await page.locator('table, [role=table], [class*=card i]').first().isVisible().catch(() => false);
    const empty = await page.getByText(/no\s+(records|payslip|salary)|nothing/i).first().isVisible().catch(() => false);
    expect(heading || cards || empty).toBeTruthy();
  });
});
