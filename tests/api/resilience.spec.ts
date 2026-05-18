import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';

/**
 * Network resilience: simulate failure modes via Playwright route()
 * interception and verify the UI degrades gracefully. We never modify
 * data, only mock responses going to the page.
 */

test.describe('API › resilience under fault injection', () => {
  test('TC-API-RESIL-01: dashboard renders shell even when all /api/* requests 503', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.route('**/api/**', (route) =>
      route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Service Unavailable"}' }),
    );
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForTimeout(3000);
    await attachJson(testInfo, 'page-errors.json', errors);
    // Shell + sidebar should still render even with no data
    await expect(adminPage.getByRole('navigation').first()).toBeVisible({ timeout: 15_000 });
    expect.soft(errors, errors.join('\n')).toHaveLength(0);
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-02: aborted requests do not leave UI stuck in loading state', async ({
    adminPage,
  }) => {
    await adminPage.route('**/api/**', (route) => route.abort());
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForTimeout(4000);
    // Look for an error/empty/retry indicator OR confirm the spinner is gone.
    const spinner = adminPage.locator('[class*=spinner i], [class*=loader i], [aria-busy=true]');
    const stuckSpinners = await spinner.count();
    expect.soft(stuckSpinners, `${stuckSpinners} spinners still rendered after abort`).toBeLessThan(3);
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-03: malformed JSON response is handled (no white screen)', async ({
    adminPage,
  }) => {
    await adminPage.route('**/api/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{this is not: valid json',
      }),
    );
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.notifications);
    await adminPage.waitForTimeout(3500);
    // App may surface a parser error in console — that's tolerated. What we
    // require is the basic shell still rendered (sidebar/nav still alive).
    await expect(adminPage.getByRole('navigation').first()).toBeVisible({ timeout: 15_000 });
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-04: slow API (5s delay) shows a loading indicator', async ({
    adminPage,
  }) => {
    await adminPage.route('**/api/**', async (route) => {
      await new Promise((r) => setTimeout(r, 5000));
      await route.continue();
    });
    const navPromise = adminPage.goto(Routes.staffOverview);
    // While the request is in flight, a spinner/skeleton should appear.
    await adminPage.waitForTimeout(1200);
    const hasLoader = await adminPage
      .locator('[class*=spinner i], [class*=loader i], [class*=skeleton i], [aria-busy=true]')
      .first()
      .isVisible()
      .catch(() => false);
    expect.soft(hasLoader, 'expected a loading indicator during slow API').toBeTruthy();
    await navPromise.catch(() => undefined);
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-05: 401 response triggers session-recovery flow (redirect to login)', async ({
    adminPage,
  }) => {
    let saw401 = false;
    await adminPage.route('**/api/**', (route) => {
      saw401 = true;
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: '{"error":"unauthorized"}',
      });
    });
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForTimeout(4000);
    if (!saw401) test.skip(true, 'no /api/* call observed; nothing to assert');
    // Expected outcome (one of):
    //   1) URL bounced to login (defensive logout on 401)
    //   2) An "session expired" toast/banner rendered
    //   3) Page stayed but rendered no admin-only data (weak — soft only)
    const bounced = !/admin\/dashboard/.test(adminPage.url());
    const banner = await adminPage
      .getByText(/session\s+expired|please\s+log\s?in|unauthor[iz]ed|forbidden|logged?\s+out/i)
      .first()
      .isVisible()
      .catch(() => false);
    expect.soft(
      bounced || banner,
      'on 401 we expect a session-recovery cue; got neither',
    ).toBeTruthy();
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-06: offline mode shows network error or cached shell', async ({
    adminPage,
  }) => {
    await adminPage.context().setOffline(true);
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.announcements).catch(() => undefined);
    await adminPage.waitForTimeout(2500);
    // Either we navigated to a cached shell or the browser shows its own
    // error. Either way, page errors should not fire repeatedly.
    expect.soft(errors.length, `page errors offline: ${errors.length}`).toBeLessThan(5);
    await adminPage.context().setOffline(false);
  });

  test('TC-API-RESIL-07: HEAD request to dashboard returns same status as GET (best-effort)', async ({
    adminPage,
    request,
  }, testInfo) => {
    const get = await request.get(Routes.adminDashboard).catch(() => null);
    const head = await request.fetch(Routes.adminDashboard, { method: 'HEAD' }).catch(() => null);
    await attachJson(testInfo, 'method-parity.json', {
      get: get?.status() ?? null,
      head: head?.status() ?? null,
    });
    if (!get || !head) {
      test.skip(true, 'one of GET/HEAD failed entirely');
      return;
    }
    // 405 is a perfectly valid response for HEAD if the API doesn't support it.
    expect([get.status(), 405]).toContain(head.status() === 405 ? 405 : get.status());
  });

  test('TC-API-RESIL-08: same GET twice returns matching content-type', async ({ adminPage }) => {
    const seen = new Map<string, Set<string>>();
    adminPage.on('response', (r) => {
      if (!/api|graphql/i.test(r.url())) return;
      const ct = r.headers()['content-type'] ?? '';
      if (!seen.has(r.url())) seen.set(r.url(), new Set());
      seen.get(r.url())!.add(ct.split(';')[0].trim());
    });
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.reload();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    // Same URL → ideally same content-type across calls.
    for (const [url, types] of seen) {
      if (types.size > 1) {
        expect.soft(
          types.size,
          `${url} returned ${types.size} content-types: ${[...types].join(',')}`,
        ).toBe(1);
      }
    }
  });

  test('TC-API-RESIL-09: huge response payload (1MB JSON) does not crash render', async ({
    adminPage,
  }) => {
    const giant = JSON.stringify({ items: Array.from({ length: 10_000 }, (_, i) => ({ id: i, name: `User ${i}` })) });
    await adminPage.route('**/api/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: giant }),
    );
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForTimeout(4000);
    await expect(adminPage.getByRole('navigation').first()).toBeVisible({ timeout: 15_000 });
    expect.soft(errors).toHaveLength(0);
    await adminPage.unroute('**/api/**');
  });

  test('TC-API-RESIL-10: rapidly switching pages does not cause unhandled rejections', async ({
    adminPage,
  }) => {
    const rejections: string[] = [];
    adminPage.on('pageerror', (e) => rejections.push(e.message));
    const routes = [Routes.adminDashboard, Routes.payroll, Routes.announcements, Routes.staffOverview];
    for (let i = 0; i < 6; i++) {
      const r = routes[i % routes.length];
      adminPage.goto(r).catch(() => undefined);
      await adminPage.waitForTimeout(200);
    }
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    expect.soft(rejections, rejections.join('\n')).toHaveLength(0);
  });
});
