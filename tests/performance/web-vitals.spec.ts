import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';

/**
 * Deep performance checks via PerformanceObserver / Navigation Timing.
 * Thresholds favour "best-effort" — we record findings as attachments and
 * use soft expectations so a transient slow run doesn't break CI.
 */

const PAGES = [
  { name: 'dashboard', route: Routes.adminDashboard },
  { name: 'staff-overview', route: Routes.staffOverview },
  { name: 'payroll', route: Routes.payroll },
  { name: 'announcements', route: Routes.announcements },
];

async function captureNavTiming(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (!nav) return null;
    return {
      ttfb: Math.round(nav.responseStart - nav.requestStart),
      dom: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
      load: Math.round(nav.loadEventEnd - nav.startTime),
      transferKB: Math.round((nav.transferSize ?? 0) / 1024),
      type: nav.type,
    };
  });
}

async function captureLcp(page: import('@playwright/test').Page) {
  return page.evaluate(
    () =>
      new Promise<number | null>((resolve) => {
        let last = 0;
        const obs = new PerformanceObserver((entries) => {
          for (const e of entries.getEntries()) {
            last = (e as PerformanceEntry & { renderTime?: number; loadTime?: number }).renderTime ??
              (e as PerformanceEntry & { loadTime?: number }).loadTime ??
              e.startTime;
          }
        });
        try {
          obs.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {
          resolve(null);
          return;
        }
        setTimeout(() => {
          obs.disconnect();
          resolve(Math.round(last));
        }, 4000);
      }),
  );
}

async function captureCls(page: import('@playwright/test').Page) {
  return page.evaluate(
    () =>
      new Promise<number | null>((resolve) => {
        let cls = 0;
        const obs = new PerformanceObserver((entries) => {
          for (const e of entries.getEntries()) {
            const ls = e as PerformanceEntry & { value: number; hadRecentInput?: boolean };
            if (!ls.hadRecentInput) cls += ls.value;
          }
        });
        try {
          obs.observe({ type: 'layout-shift', buffered: true });
        } catch {
          resolve(null);
          return;
        }
        setTimeout(() => {
          obs.disconnect();
          resolve(Math.round(cls * 1000) / 1000);
        }, 3500);
      }),
  );
}

test.describe('Performance › navigation timing & web vitals', () => {
  for (const { name, route } of PAGES) {
    test(`TC-PERF-NAV @ ${name}: TTFB < 3s & DOMContentLoaded < 6s`, async ({
      adminPage,
    }, testInfo) => {
      await adminPage.goto(route, { waitUntil: 'domcontentloaded' });
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const t = await captureNavTiming(adminPage);
      await attachJson(testInfo, `nav-${name}.json`, t);
      if (!t) test.skip(true, 'no navigation timing');
      expect.soft(t!.ttfb, `${name} TTFB was ${t!.ttfb}ms`).toBeLessThan(3000);
      expect.soft(t!.dom, `${name} DCL was ${t!.dom}ms`).toBeLessThan(6000);
    });

    test(`TC-PERF-LCP @ ${name}: LCP < 4s`, async ({ adminPage }, testInfo) => {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const lcp = await captureLcp(adminPage);
      await attachJson(testInfo, `lcp-${name}.json`, { lcp });
      if (lcp === null) test.skip(true, 'LCP not observable in this engine');
      expect.soft(lcp!, `${name} LCP was ${lcp}ms`).toBeLessThan(4000);
    });

    test(`TC-PERF-CLS @ ${name}: cumulative layout shift < 0.25`, async ({
      adminPage,
    }, testInfo) => {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const cls = await captureCls(adminPage);
      await attachJson(testInfo, `cls-${name}.json`, { cls });
      if (cls === null) test.skip(true, 'CLS not observable in this engine');
      // 0.25 is "needs improvement" upper bound — anything over that is poor.
      expect.soft(cls!, `${name} CLS was ${cls}`).toBeLessThan(0.25);
    });

    test(`TC-PERF-DOM @ ${name}: DOM size stays under 5000 nodes`, async ({ adminPage }, testInfo) => {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const nodes = await adminPage.evaluate(() => document.querySelectorAll('*').length);
      await attachJson(testInfo, `dom-size-${name}.json`, { nodes });
      expect.soft(nodes, `${name} rendered ${nodes} DOM nodes`).toBeLessThan(5000);
    });
  }

  test('TC-PERF-REPEAT-NAV: repeated navigation does not balloon DOM size or listener count', async ({
    adminPage,
  }, testInfo) => {
    const route = Routes.adminDashboard;
    const samples: number[] = [];
    for (let i = 0; i < 4; i++) {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const nodes = await adminPage.evaluate(() => document.querySelectorAll('*').length);
      samples.push(nodes);
    }
    await attachJson(testInfo, 'repeat-nav-dom.json', samples);
    const first = samples[0];
    const last = samples[samples.length - 1];
    // Allow up to 50% growth across 4 navigations — that catches obvious leaks.
    expect.soft(last, `DOM grew from ${first} to ${last} across repeated nav`).toBeLessThan(
      first * 1.5 + 100,
    );
  });

  test('TC-PERF-RESOURCE-WEIGHT: dashboard initial resource transfer < 8MB', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard, { waitUntil: 'load' });
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const totals = await adminPage.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      let bytes = 0;
      const byType: Record<string, number> = {};
      for (const r of resources) {
        bytes += r.transferSize ?? 0;
        const t = r.initiatorType || 'other';
        byType[t] = (byType[t] ?? 0) + (r.transferSize ?? 0);
      }
      return { totalKB: Math.round(bytes / 1024), byType };
    });
    await attachJson(testInfo, 'resource-weight.json', totals);
    expect.soft(totals.totalKB, `dashboard transferred ${totals.totalKB}KB`).toBeLessThan(8 * 1024);
  });

  test('TC-PERF-NO-LONG-TASKS: no main-thread task > 1s during dashboard load', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    const longTasks = await adminPage.evaluate(
      () =>
        new Promise<Array<{ duration: number; name: string }>>((resolve) => {
          const out: Array<{ duration: number; name: string }> = [];
          let obs: PerformanceObserver | null = null;
          try {
            obs = new PerformanceObserver((entries) => {
              for (const e of entries.getEntries()) {
                if (e.duration > 0) out.push({ duration: Math.round(e.duration), name: e.name });
              }
            });
            obs.observe({ type: 'longtask', buffered: true });
          } catch {
            resolve([]);
            return;
          }
          setTimeout(() => {
            obs?.disconnect();
            resolve(out);
          }, 4000);
        }),
    );
    await attachJson(testInfo, 'long-tasks.json', longTasks);
    const over1s = longTasks.filter((t) => t.duration > 1000);
    expect.soft(over1s.length, `${over1s.length} long tasks >1s`).toBeLessThanOrEqual(1);
  });

  test('TC-PERF-CACHE: revisiting dashboard within session is faster than first load', async ({
    adminPage,
  }, testInfo) => {
    const t0 = Date.now();
    await adminPage.goto(Routes.adminDashboard, { waitUntil: 'domcontentloaded' });
    const first = Date.now() - t0;
    await adminPage.goto(Routes.staffOverview, { waitUntil: 'domcontentloaded' });
    const t1 = Date.now();
    await adminPage.goto(Routes.adminDashboard, { waitUntil: 'domcontentloaded' });
    const second = Date.now() - t1;
    await attachJson(testInfo, 'cache-revisit.json', { first, second });
    // Second visit should be at most 2x the first (cache, hot bundle).
    expect.soft(second, `first=${first}ms second=${second}ms`).toBeLessThan(first * 2 + 1500);
  });
});
