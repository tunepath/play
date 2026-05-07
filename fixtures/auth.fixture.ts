import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { env } from '../config/env';

/**
 * Authenticated fixture set:
 *  - `loginPage` / `dashboardPage` — POM helpers
 *  - `adminPage`     — fully logged-in page (uses storageState from auth.setup)
 *  - `freshPage`     — incognito-like page with NO storageState, for login flow tests
 *  - `apiTracker`    — collects request/response pairs for API validation tests
 */

type Fixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminPage: Page;
  freshPage: Page;
  apiTracker: ApiTracker;
};

export class ApiTracker {
  readonly entries: Array<{
    url: string;
    method: string;
    status: number;
    durationMs: number;
    contentType: string;
  }> = [];

  attach(page: Page) {
    const started = new Map<string, number>();
    page.on('request', (req) => started.set(req.url() + req.method(), Date.now()));
    page.on('response', async (res) => {
      const req = res.request();
      const start = started.get(req.url() + req.method()) ?? Date.now();
      this.entries.push({
        url: res.url(),
        method: req.method(),
        status: res.status(),
        durationMs: Date.now() - start,
        contentType: res.headers()['content-type'] ?? '',
      });
    });
  }

  failures(): typeof this.entries {
    return this.entries.filter((e) => e.status >= 500);
  }

  slow(thresholdMs = 3000): typeof this.entries {
    return this.entries.filter((e) => e.durationMs > thresholdMs);
  }

  json() {
    return this.entries.filter((e) => /application\/json/i.test(e.contentType));
  }
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminPage: async ({ page }, use) => {
    await use(page);
  },
  freshPage: async ({ browser }, use) => {
    const ctx = await browser.newContext({ storageState: undefined });
    const page = await ctx.newPage();
    await use(page);
    await ctx.close();
  },
  apiTracker: async ({ page }, use) => {
    const t = new ApiTracker();
    t.attach(page);
    await use(t);
  },
});

export { expect } from '@playwright/test';
export const adminCredentials = env.admin;
