import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes } from '../config/routes';

export class StaffOverviewPage extends BasePage {
  readonly searchInput: Locator;
  readonly addButton: Locator;
  readonly table: Locator;
  readonly pagination: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page
      .locator('input[type=search], input[placeholder*=search i], input[placeholder*=name i]')
      .first();
    this.addButton = page
      .getByRole('button', { name: /add\s+(employee|staff|new)/i })
      .or(page.getByRole('link', { name: /add\s+(employee|staff|new)/i }))
      .first();
    this.table = page.locator('table, [role=table], [class*=table i]').first();
    this.pagination = page.locator('[class*=pagin i], nav[aria-label*=pagin i]').first();
  }

  get url(): string {
    return Routes.staffOverview;
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/staff(\b|$)/);
  }

  async search(query: string): Promise<void> {
    if (await this.searchInput.isVisible().catch(() => false)) {
      await this.searchInput.fill(query);
      await this.page.waitForTimeout(800);
    }
  }
}
