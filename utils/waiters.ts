import { Page } from '@playwright/test';

/** Stable navigation wait — handles SPAs where networkidle is unreliable. */
export async function waitForStable(page: Page, ms = 1500): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(ms);
}

/** Resolve true if any of the candidate locators becomes visible within timeout. */
export async function anyVisible(
  page: Page,
  selectors: string[],
  timeout = 5000,
): Promise<boolean> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    for (const sel of selectors) {
      if (await page.locator(sel).first().isVisible().catch(() => false)) return true;
    }
    await page.waitForTimeout(150);
  }
  return false;
}
