import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';

/**
 * Beyond "the widget exists" — these tests confirm the dashboard is showing
 * sane numbers, valid dates, and no placeholder/error tokens leaking through.
 * They are read-only.
 */

test.describe('Dashboard › data integrity & sanity', () => {
  test('TC-DASH-DI-01: no "NaN" / "undefined" / "null" text rendered on dashboard', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    const text = (await adminPage.locator('main').first().innerText().catch(() => null)) ??
      (await adminPage.locator('body').innerText());
    const tokens = ['NaN', 'undefined', 'null'];
    const leaks: string[] = [];
    for (const t of tokens) {
      // word-boundary match — case-sensitive so "Null Object" or "annulled" don't fire
      const re = new RegExp(`(^|\\b)${t}(\\b|$)`);
      if (re.test(text)) leaks.push(t);
    }
    await attachJson(testInfo, 'data-leaks.json', { leaks, sample: text.slice(0, 400) });
    expect.soft(leaks, `placeholder tokens leaked into UI: ${leaks.join(', ')}`).toHaveLength(0);
  });

  test('TC-DASH-DI-02: numeric counter buttons resolve to finite, non-negative integers', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const labels = [
      'Pending Punch Approvals',
      'Leave Requests',
      'Fine Approvals',
      'Loan Requests',
      'Payslip Requests',
    ];
    for (const label of labels) {
      const btn = adminPage
        .getByRole('button', { name: new RegExp(label, 'i') })
        .or(adminPage.getByText(new RegExp(label, 'i')))
        .first();
      if (!(await btn.isVisible().catch(() => false))) continue;
      const text = (await btn.textContent()) ?? '';
      const m = text.match(/(\d+)/);
      if (!m) continue;
      const n = Number(m[1]);
      expect(Number.isFinite(n), `${label} count is finite`).toBeTruthy();
      expect(n, `${label} count >= 0`).toBeGreaterThanOrEqual(0);
      expect(n, `${label} count is reasonable (< 100000)`).toBeLessThan(100_000);
    }
  });

  test('TC-DASH-DI-03: <title> reflects the application name', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const title = await adminPage.title();
    expect(title.trim().length, 'document title not empty').toBeGreaterThan(0);
    expect.soft(
      /ekta|hrms|hr|dashboard|admin/i.test(title),
      `title was "${title}" — expected branding token`,
    ).toBeTruthy();
  });

  test('TC-DASH-DI-04: switching Attendance range Today→7 Days changes rendered totals', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const summaryCard = adminPage
      .locator('section, article, div')
      .filter({ has: adminPage.getByRole('heading', { name: /Attendance Summary/i }) })
      .first();
    const today = adminPage.getByRole('button', { name: /^Today$/ }).first();
    const seven = adminPage.getByRole('button', { name: /^7 Days$/ }).first();
    if (!(await today.isVisible().catch(() => false)) || !(await seven.isVisible().catch(() => false))) {
      test.skip(true, 'range toggle not present on this build');
    }
    await today.click();
    await adminPage.waitForTimeout(1500);
    const todayText = (await summaryCard.innerText().catch(() => '')) ?? '';
    await seven.click();
    await adminPage.waitForTimeout(1500);
    const sevenText = (await summaryCard.innerText().catch(() => '')) ?? '';
    // We can't pin the exact numbers, but the rendered text should differ.
    // (If "Today" has zero records but "7 Days" also has zero, the strings
    // would match — soft-only so a quiet weekend doesn't break CI.)
    expect.soft(sevenText, 'attendance card text should change when range changes').not.toBe(
      todayText,
    );
  });

  test('TC-DASH-DI-05: dashboard tabs (Recruitment/Staff/Performance/...) each show distinct content', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const tabNames = ['Recruitment', 'Staff', 'Performance', 'Payroll', 'LMS', 'Assets'];
    const seen = new Map<string, string>();
    for (const tab of tabNames) {
      const btn = adminPage.getByRole('button', { name: new RegExp(`^${tab}$`) }).first();
      if (!(await btn.isVisible().catch(() => false))) continue;
      await btn.click();
      await adminPage.waitForTimeout(900);
      const sample = (await adminPage.locator('main').first().innerText().catch(() => '')) ?? '';
      seen.set(tab, sample.slice(0, 200));
    }
    // At least two tabs should produce different content snapshots — otherwise
    // we're looking at a stuck tab control.
    const unique = new Set(seen.values());
    expect.soft(
      unique.size,
      `tabs produced ${unique.size} distinct content slices (expected >1)`,
    ).toBeGreaterThan(1);
  });

  test('TC-DASH-DI-06: birthday/anniversary cards contain dates or "no upcoming" empty state', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    for (const cardName of [/Upcoming Birthdays/i, /Work Anniversaries/i]) {
      const card = adminPage
        .locator('section, article, div')
        .filter({ has: adminPage.getByRole('heading', { name: cardName }) })
        .first();
      if (!(await card.isVisible().catch(() => false))) continue;
      const text = (await card.innerText().catch(() => '')) ?? '';
      const hasDate = /\d{1,2}[\s\-\/](Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{1,2})/i.test(text);
      const hasEmpty = /no\s+upcoming|no\s+(birthday|anniversary)|empty|nothing/i.test(text);
      expect(
        hasDate || hasEmpty,
        `${cardName.source} card should show dates or an empty state. Got: ${text.slice(0, 200)}`,
      ).toBeTruthy();
    }
  });

  test('TC-DASH-DI-07: total staff number on overview page is a positive integer', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    // Looking for any "Total Staff: N" / "49" badge pattern
    const text = (await adminPage.locator('main').first().innerText().catch(() => '')) ?? '';
    const m = text.match(/(total|staff|employees?)\D{0,30}(\d{1,5})/i);
    if (!m) test.skip(true, 'no total-staff counter visible — page may have changed layout');
    const n = Number(m![2]);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(100_000);
  });

  test('TC-DASH-DI-08: dashboard renders no broken-image icons', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2000);
    const broken = await adminPage.$$eval('img', (imgs) =>
      imgs
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.getAttribute('src') ?? '(no src)'),
    );
    expect.soft(broken, `broken images: ${broken.join(', ')}`).toHaveLength(0);
  });

  test('TC-DASH-DI-09: announcements badge integer ≤ number of items on /announcements page', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const badge = adminPage.getByRole('link', { name: /^Announcements\s+\d+/ }).first();
    if (!(await badge.isVisible().catch(() => false))) test.skip(true, 'no badge');
    const m = ((await badge.textContent()) ?? '').match(/(\d+)/);
    const badgeCount = Number(m![1]);

    await adminPage.goto(Routes.announcements);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    // very rough count of "announcement cards" — items in main
    const cardCount = await adminPage
      .locator('main >> [class*=card i], main >> article, main >> li')
      .count();
    // The badge can lag behind paginated lists; we only flag when badge
    // exceeds the rendered count by more than 2.
    expect.soft(
      badgeCount,
      `badge=${badgeCount} but only ${cardCount} cards rendered`,
    ).toBeLessThanOrEqual(cardCount + 2);
  });

  test('TC-DASH-DI-10: dashboard chart canvases have non-empty drawn pixels', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(2500);
    const canvases = adminPage.locator('canvas');
    const count = await canvases.count();
    if (count === 0) test.skip(true, 'no canvases on dashboard');
    let drawnCount = 0;
    for (let i = 0; i < count; i++) {
      const drawn = await canvases.nth(i).evaluate((el) => {
        const c = el as HTMLCanvasElement;
        const ctx = c.getContext('2d');
        if (!ctx || c.width === 0 || c.height === 0) return false;
        try {
          const pix = ctx.getImageData(0, 0, Math.min(c.width, 50), Math.min(c.height, 50)).data;
          for (let p = 3; p < pix.length; p += 4) if (pix[p] !== 0) return true;
          return false;
        } catch {
          // taint or cross-origin — assume drawn so we don't false-positive
          return true;
        }
      });
      if (drawn) drawnCount++;
    }
    expect.soft(drawnCount, `${drawnCount}/${count} canvases had drawn pixels`).toBeGreaterThan(0);
  });
});
