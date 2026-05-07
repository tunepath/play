import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Generic page object for any HRMS list page that follows the standard layout:
 * heading + (optional) search + table or grid + (optional) pagination.
 *
 * Used by modules where we don't need a dedicated POM (e.g. Loans, Expense
 * Claims, Payslip Requests, Asset Management list, etc.).
 */
export class GenericListPage extends BasePage {
  readonly searchInput: Locator;
  readonly tableOrGrid: Locator;

  constructor(page: Page, public readonly route: string) {
    super(page);
    this.searchInput = page
      .locator('input[type=search], input[placeholder*=search i]')
      .first();
    this.tableOrGrid = page
      .locator('table, [role=table], [class*=card i], [class*=grid i]')
      .first();
  }

  get url(): string {
    return this.route;
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(escapeRegex(this.route)));
  }

  async expectStructureRendered(): Promise<void> {
    // Either a table/grid renders, or the page shows an empty-state message.
    const structureVisible = await this.tableOrGrid.isVisible().catch(() => false);
    const emptyState = await this.page
      .getByText(/no\s+(records|data|results)|empty|nothing\s+to\s+show/i)
      .first()
      .isVisible()
      .catch(() => false);
    expect(structureVisible || emptyState, 'should render data or empty state').toBeTruthy();
  }
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
