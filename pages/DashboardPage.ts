import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes, PostLoginUrl } from '../config/routes';
import { SidebarComponent } from './components/SidebarComponent';
import { HeaderComponent } from './components/HeaderComponent';

export class DashboardPage extends BasePage {
  readonly sidebar: SidebarComponent;
  readonly header: HeaderComponent;
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = new SidebarComponent(page);
    this.header = new HeaderComponent(page);
    this.heading = page.getByRole('heading', { level: 1 }).first();
  }

  get url(): string {
    return Routes.adminDashboard;
  }

  async expectLoaded(): Promise<void> {
    await this.expectUrlMatches(PostLoginUrl);
    await expect(this.heading).toBeVisible();
  }

  async openModule(moduleLabel: string): Promise<void> {
    await this.sidebar.clickItem(moduleLabel);
  }
}
