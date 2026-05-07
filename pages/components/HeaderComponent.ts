import { Page, expect } from '@playwright/test';

export class HeaderComponent {
  constructor(private readonly page: Page) {}

  async expectUserNameVisible(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: /admin|user|profile/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  }

  async openUserMenu(): Promise<void> {
    await this.page.getByRole('banner').getByRole('button').last().click();
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    const logout = this.page
      .getByRole('menuitem', { name: /log\s?out|sign\s?out/i })
      .or(this.page.getByRole('button', { name: /log\s?out|sign\s?out/i }))
      .or(this.page.getByText(/log\s?out|sign\s?out/i))
      .first();
    await logout.click();
  }
}
