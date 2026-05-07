import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes } from '../config/routes';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly forgotPasswordButton: Locator;
  readonly signupLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByPlaceholder(/email/i);
    this.passwordInput = page.getByPlaceholder(/password/i);
    this.submitButton = page.getByRole('button', { name: /^login$/i });
    this.forgotPasswordButton = page.getByRole('button', { name: /forgot password/i });
    this.signupLink = page.getByRole('link', { name: /create an account/i });
  }

  get url(): string {
    return Routes.login;
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectOnLoginPage(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.submitButton).toBeVisible();
  }
}
