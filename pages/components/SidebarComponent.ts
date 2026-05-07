import { Page, Locator, expect } from '@playwright/test';

/**
 * Models the EKTA HR left sidebar. Some items are direct nav links, others
 * are expandable parents that reveal a submenu on click.
 */
export class SidebarComponent {
  constructor(private readonly page: Page) {}

  private item(label: string): Locator {
    return this.page.getByText(new RegExp(`^${escape(label)}`, 'i')).first();
  }

  link(label: string): Locator {
    return this.page.getByRole('link', { name: label }).first();
  }

  async clickItem(label: string): Promise<void> {
    await this.item(label).click();
  }

  async expandParent(label: string): Promise<void> {
    await this.item(label).click();
    await this.page.waitForTimeout(600);
  }

  async openSubmenuItem(parent: string, child: string): Promise<void> {
    await this.expandParent(parent);
    await this.link(child).click();
    await this.page.waitForLoadState('networkidle').catch(() => undefined);
  }

  async expectVisible(): Promise<void> {
    await expect(this.page.getByRole('navigation').first()).toBeVisible();
  }

  async expectItemVisible(label: string): Promise<void> {
    await expect(this.item(label)).toBeVisible();
  }
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
