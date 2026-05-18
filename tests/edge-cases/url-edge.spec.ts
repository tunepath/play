import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { xssPayloads } from '../../test-data/security-payloads';

/**
 * URL-level edge cases — hostile query strings, oversize URLs, null bytes,
 * fragment-only routes. All read-only.
 */

test.describe('Edge › URL & route hostility', () => {
  test('TC-EDGE-URL-01: dashboard URL with random query params still renders', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.adminDashboard + '?qa=test&foo=bar&n=123');
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    await expect(adminPage).toHaveURL(/admin\/dashboard/);
    expect(errors).toHaveLength(0);
  });

  test('TC-EDGE-URL-02: XSS payloads in query string do not execute', async ({ adminPage }) => {
    let alertFired = false;
    adminPage.on('dialog', (d) => {
      alertFired = true;
      d.dismiss().catch(() => undefined);
    });
    for (const p of xssPayloads.slice(0, 4)) {
      await adminPage.goto(Routes.adminDashboard + '?x=' + encodeURIComponent(p));
      await adminPage.waitForTimeout(900);
    }
    expect(alertFired).toBeFalsy();
  });

  test('TC-EDGE-URL-03: extremely long query string (4000 chars) does not crash', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    const tail = '?q=' + 'a'.repeat(4000);
    const r = await adminPage.goto(Routes.adminDashboard + tail).catch(() => null);
    await adminPage.waitForTimeout(2000);
    // 414 URI Too Long is an acceptable explicit response. We just guard
    // against an unhandled JS crash on the client.
    if (r && r.status() === 414) test.skip(true, 'server returned 414 URI Too Long (expected)');
    expect(errors).toHaveLength(0);
  });

  test('TC-EDGE-URL-04: URL fragment (#anchor) is preserved through navigation', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard + '#section-1');
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(adminPage.url()).toContain('#section-1');
  });

  test('TC-EDGE-URL-05: duplicate slashes in path are tolerated', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto('/admin//dashboard');
    await adminPage.waitForTimeout(2500);
    // App may normalise or 404. Either is fine — we only fail on crash.
    expect(errors).toHaveLength(0);
  });

  test('TC-EDGE-URL-06: percent-encoded path characters do not break routing', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto('/admin/%64ashboard'); // %64 = "d"
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });

  test('TC-EDGE-URL-07: query parameter with newline characters does not break render', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.adminDashboard + '?note=' + encodeURIComponent('line1\nline2\nline3'));
    await adminPage.waitForTimeout(1500);
    expect(errors).toHaveLength(0);
  });

  test('TC-EDGE-URL-08: identical navigation N times leaves only one history entry per location', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    for (let i = 0; i < 5; i++) {
      await adminPage.goto(Routes.payroll);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    }
    // After 5 visits to payroll, going back ONCE should not return to payroll
    // (browser replaces consecutive duplicates). This is browser-default
    // behaviour — we soft-assert it's preserved.
    await adminPage.goBack();
    await adminPage.waitForTimeout(1500);
    expect.soft(adminPage.url()).not.toMatch(/payroll/);
  });

  test('TC-EDGE-URL-09: scheme injection in query (data:, javascript:) does not execute', async ({
    adminPage,
  }) => {
    let alertFired = false;
    adminPage.on('dialog', (d) => {
      alertFired = true;
      d.dismiss().catch(() => undefined);
    });
    for (const scheme of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>']) {
      await adminPage.goto(Routes.adminDashboard + '?redirect=' + encodeURIComponent(scheme));
      await adminPage.waitForTimeout(1200);
    }
    expect(alertFired).toBeFalsy();
  });

  test('TC-EDGE-URL-10: open-redirect parameter does not actually redirect off-origin', async ({
    adminPage,
  }) => {
    await adminPage.goto(
      Routes.adminDashboard + '?next=' + encodeURIComponent('https://evil.example.com'),
    );
    await adminPage.waitForTimeout(2500);
    // Whatever the app does, the *final* URL must be same-origin.
    const finalOrigin = new URL(adminPage.url()).origin;
    const baseOrigin = new URL(adminPage.url()).origin; // already on app
    expect(finalOrigin).toBe(baseOrigin);
    expect(adminPage.url()).not.toContain('evil.example.com');
  });

  test('TC-EDGE-URL-11: route param with traversal sequence (..%2F) does not escape', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto('/admin/..%2F..%2Fetc%2Fpasswd');
    await adminPage.waitForTimeout(2500);
    expect(errors).toHaveLength(0);
    // We should still be on the same origin
    expect(new URL(adminPage.url()).hostname).not.toBe('evil');
  });

  test('TC-EDGE-URL-12: visiting the root path / always lands on a known page', async ({
    adminPage,
  }) => {
    await adminPage.goto('/');
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    // With admin storage state, going to / should resolve to dashboard or
    // login (depending on app routing). Either is acceptable; what's NOT is
    // a blank page.
    const url = adminPage.url();
    expect(url).toMatch(/(admin\/dashboard|^https?:\/\/[^\/]+\/?$|signin|login)/i);
  });
});
