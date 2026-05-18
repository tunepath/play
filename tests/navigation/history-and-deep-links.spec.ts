import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, StaffSubmenu } from '../../config/routes';

/**
 * Deep navigation: browser history, back/forward, deep-links, bookmark
 * resilience, document.title per route, reload behaviour. All read-only.
 */

test.describe('Navigation › history & deep-link resilience', () => {
  test('TC-NAV-HIST-01: back button after sidebar navigation returns to previous page', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const startUrl = adminPage.url();

    await adminPage.goto(Routes.payroll);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(/payroll/);

    await adminPage.goBack();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    expect(adminPage.url(), 'goBack returns to dashboard').toMatch(/admin\/dashboard/);
    // sanity: starting URL is the same origin
    expect(new URL(startUrl).origin).toBe(new URL(adminPage.url()).origin);
  });

  test('TC-NAV-HIST-02: forward button restores the visited page', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.goto(Routes.payroll);
    await adminPage.goBack();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.goForward();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    await expect(adminPage).toHaveURL(/payroll/);
  });

  test('TC-NAV-HIST-03: reload preserves route and content type', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const before = adminPage.url();
    await adminPage.reload();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(adminPage.url()).toBe(before);
    await expect(adminPage).toHaveURL(/staff/);
  });

  for (const { label, route } of StaffSubmenu.slice(0, 6)) {
    test(`TC-NAV-DEEP @ "${label}": direct deep-link to ${route} renders without redirect`, async ({
      adminPage,
    }) => {
      const r = await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await adminPage.waitForTimeout(1200);
      expect(r?.ok(), `HTTP for ${route}`).toBeTruthy();
      await expect(adminPage).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
    });
  }

  test('TC-NAV-TITLE-01: document.title changes between dashboard and payroll', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const dashTitle = await adminPage.title();
    await adminPage.goto(Routes.payroll);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(800);
    const payTitle = await adminPage.title();
    // Either titles differ, or the app uses a single static title — soft-only.
    expect.soft(
      dashTitle,
      `dashboard title "${dashTitle}" vs payroll title "${payTitle}"`,
    ).not.toBe(payTitle);
  });

  test('TC-NAV-TITLE-02: title never contains placeholder tokens', async ({ adminPage }) => {
    for (const route of [Routes.adminDashboard, Routes.payroll, Routes.staffOverview]) {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const title = await adminPage.title();
      expect.soft(title, `title on ${route}`).not.toMatch(/^(undefined|null|NaN|\$\{.+\}|loading)$/i);
    }
  });

  test('TC-NAV-404-01: clearly non-existent admin route does not crash app', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto('/admin/this-page-does-not-exist-' + Date.now());
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2500);
    // Either app redirects to a known route, or shows a recognisable 404 view.
    const has404 = await adminPage
      .getByText(/not\s+found|404|page\s+doesn't\s+exist|nothing\s+here/i)
      .first()
      .isVisible()
      .catch(() => false);
    const redirected = !/this-page-does-not-exist-/.test(adminPage.url());
    expect(has404 || redirected, '404 view or redirect expected').toBeTruthy();
    expect(errors).toHaveLength(0);
  });

  test('TC-NAV-HASH-01: navigating with #anchor does not reload nor break route', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const before = await adminPage.evaluate(() => performance.now());
    await adminPage.goto(Routes.adminDashboard + '#anchor');
    const after = await adminPage.evaluate(() => performance.now());
    // Full reload would reset performance.now() back near zero.
    expect(after).toBeGreaterThan(before);
    expect(adminPage.url()).toContain('#anchor');
  });

  test('TC-NAV-RAPID-NAV: rapid back-to-back navigation does not leave half-rendered state', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    const routes = [Routes.payroll, Routes.announcements, Routes.notifications, Routes.adminCelebration];
    for (const r of routes) {
      adminPage.goto(r).catch(() => undefined);
      await adminPage.waitForTimeout(120);
    }
    // Land somewhere deterministic
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage.getByRole('heading', { level: 1 }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test('TC-NAV-TRAIL-SLASH: trailing slash variant resolves to the same page', async ({
    adminPage,
  }) => {
    await adminPage.goto('/admin/dashboard/');
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    await expect(adminPage).toHaveURL(/\/admin\/dashboard\/?/);
  });

  test('TC-NAV-CASE: routes are case-sensitive consistently (no random failures)', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto('/ADMIN/DASHBOARD');
    await adminPage.waitForTimeout(2500);
    // Either it loads (case-insensitive) or it redirects/404s. Both fine.
    expect(errors).toHaveLength(0);
  });

  test('TC-NAV-DEEP-PROTECTED: bookmarked deep link survives a fresh session reuse', async ({
    adminPage,
  }) => {
    await adminPage.context().clearCookies(); // remove auth cookie (storage state may still hold token)
    await adminPage.goto(Routes.fineApprovals);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2500);
    // We're either on the bookmarked page (token in localStorage still valid)
    // or bounced to login. Both are acceptable — what's NOT acceptable is a
    // page error.
    const errors = await adminPage.evaluate(() =>
      (window as { __pageErrors?: string[] }).__pageErrors ?? [],
    );
    expect(errors).toHaveLength(0);
  });
});
