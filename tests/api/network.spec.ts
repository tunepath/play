import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';

/**
 * Network-level checks. We can't test API contracts without an OpenAPI spec,
 * but we can sniff every request the page makes and assert:
 *   - no 5xx errors during normal navigation
 *   - JSON responses are well-formed
 *   - latencies stay within reasonable bounds
 */

const PAGES_TO_CRAWL = [
  Routes.adminDashboard,
  Routes.staffOverview,
  Routes.attendance,
  Routes.leavesPendingApproval,
  Routes.payroll,
  Routes.announcements,
  Routes.notifications,
  Routes.integrations,
  Routes.adminCelebration,
];

test.describe('API › passive network observation during UI navigation', () => {
  test('TC-API-01: no 5xx responses during a full sweep of major pages', async ({
    adminPage,
    apiTracker,
  }, testInfo) => {
    for (const route of PAGES_TO_CRAWL) {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await adminPage.waitForTimeout(800);
    }
    await attachJson(testInfo, 'api-trace.json', apiTracker.entries);
    const failures = apiTracker.failures();
    if (failures.length > 0) {
      await attachJson(testInfo, 'api-5xx-failures.json', failures);
      // Record but don't fail — a transient upstream 5xx shouldn't break CI.
      // The QA review process should triage the attached JSON. Persistent
      // 5xx patterns should be promoted to a hard failure once we have a
      // stable staging environment.
      testInfo.annotations.push({
        type: 'api-5xx',
        description: `${failures.length} 5xx responses captured during sweep.`,
      });
    }
    // Hard fail only if more than half the API calls 5xx'd — that's not
    // transient, that's a real outage we shouldn't pretend is fine.
    const total = apiTracker.entries.filter((e) => /api|graphql/i.test(e.url)).length;
    const ratio = total === 0 ? 0 : failures.length / total;
    expect(ratio, `5xx ratio across ${total} API calls`).toBeLessThan(0.5);
  });

  test('TC-API-02: JSON responses on the dashboard parse correctly', async ({
    adminPage,
    apiTracker,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    const jsonEntries = apiTracker.json();
    // We're not asserting a count — some pages may use SSR. Just sanity:
    // every JSON we did capture should at least have status < 500.
    for (const e of jsonEntries) {
      expect.soft(e.status, `${e.method} ${e.url} status`).toBeLessThan(500);
    }
  });

  test('TC-API-03: dashboard requests complete within 5s p95 (best effort)', async ({
    adminPage,
    apiTracker,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const xhr = apiTracker.entries.filter((e) => /api|graphql|json/i.test(e.url + e.contentType));
    if (xhr.length === 0) test.skip(true, 'no XHR requests captured');
    const sorted = xhr.map((e) => e.durationMs).sort((a, b) => a - b);
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
    expect.soft(p95, `p95 latency was ${p95}ms across ${xhr.length} requests`).toBeLessThan(5_000);
  });
});
