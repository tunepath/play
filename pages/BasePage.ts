import { Page, expect, Locator } from '@playwright/test';

/**
 * Common page object behavior: navigation, network-idle waits, console-error
 * recording, screenshot helpers. All page objects extend this.
 */
export abstract class BasePage {
  readonly page: Page;
  readonly consoleErrors: string[] = [];
  readonly pageErrors: string[] = [];

  constructor(page: Page) {
    this.page = page;
    page.on('console', (msg) => {
      if (msg.type() === 'error') this.consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => this.pageErrors.push(err.message));
  }

  abstract get url(): string;

  async goto(opts?: { waitForNetworkIdle?: boolean }): Promise<void> {
    await this.page.goto(this.url);
    if (opts?.waitForNetworkIdle !== false) {
      await this.page.waitForLoadState('networkidle').catch(() => undefined);
    }
  }

  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle').catch(() => undefined);
  }

  async expectUrlMatches(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }

  /** Errors that aren't from third-party trackers, blocked CSP, or favicon. */
  blockingErrors(): string[] {
    const all = [...this.consoleErrors, ...this.pageErrors];
    return all.filter(
      (e) =>
        !/favicon|sentry|gtag|google|analytics|tracker|hotjar|net::ERR_BLOCKED|cookie|recaptcha/i.test(
          e,
        ),
    );
  }

  /**
   * Pick the first locator in `candidates` that resolves to a visible element.
   * Useful when an HRMS form may render different selectors across versions.
   */
  protected async firstVisible(candidates: Locator[]): Promise<Locator> {
    for (const c of candidates) {
      try {
        const count = await c.count();
        for (let i = 0; i < count; i++) {
          const item = c.nth(i);
          if (await item.isVisible().catch(() => false)) return item;
        }
      } catch {
        /* keep trying */
      }
    }
    throw new Error('No visible candidate locator matched');
  }
}
