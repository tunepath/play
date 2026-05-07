import { Page, expect } from '@playwright/test';

/**
 * Capture-all toast/alert helper. Many HRMS frontends use react-toastify,
 * notistack, antd message — we match across common variants.
 */
export class ToastComponent {
  constructor(private readonly page: Page) {}

  private locator() {
    return this.page
      .locator('[role=alert], [role=status], [class*=toast i], [class*=notification i], [class*=Toastify i]')
      .first();
  }

  async waitForAny(timeout = 8_000): Promise<string | null> {
    const t = this.locator();
    try {
      await t.waitFor({ state: 'visible', timeout });
      return (await t.textContent())?.trim() ?? null;
    } catch {
      return null;
    }
  }

  async expectMessageMatching(re: RegExp): Promise<void> {
    await expect(this.locator()).toBeVisible({ timeout: 8_000 });
    await expect(this.locator()).toContainText(re);
  }
}
