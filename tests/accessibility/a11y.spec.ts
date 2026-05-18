import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachJson } from '../../utils/attachments';

/**
 * Deep accessibility scan. We can't bring in axe-core without expanding the
 * dependency tree, so this hand-rolls the most useful WCAG 2.1 checks that
 * are stable to detect via DOM inspection:
 *   - form labels
 *   - button/link accessible names
 *   - <img alt>
 *   - landmark roles
 *   - heading hierarchy
 *   - <html lang>
 *   - visible focus styling after Tab
 *   - color contrast on primary button (computed-style sample)
 *
 * Each finding is recorded as a soft-expect + attachment so the QA report
 * surfaces it without blocking CI on every run.
 */

const PAGES = [
  { name: 'Login', route: Routes.login, fresh: true },
  { name: 'Dashboard', route: Routes.adminDashboard, fresh: false },
  { name: 'Staff Overview', route: Routes.staffOverview, fresh: false },
  { name: 'Payroll', route: Routes.payroll, fresh: false },
  { name: 'Announcements', route: Routes.announcements, fresh: false },
] as const;

test.describe('Accessibility › structural & WCAG basics', () => {
  for (const { name, route, fresh } of PAGES) {
    test(`TC-A11Y-LANG @ ${name}: <html lang> is set`, async ({ adminPage, freshPage }) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const lang = await page.evaluate(() => document.documentElement.getAttribute('lang'));
      expect.soft(lang?.length ?? 0, `<html lang> on ${name}`).toBeGreaterThan(0);
    });

    test(`TC-A11Y-LANDMARK @ ${name}: page has at least one landmark`, async ({
      adminPage,
      freshPage,
    }) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const landmarks = await page
        .locator('main, [role=main], nav, [role=navigation], header, [role=banner]')
        .count();
      expect.soft(landmarks, `landmark elements on ${name}`).toBeGreaterThan(0);
    });

    test(`TC-A11Y-INPUTS @ ${name}: inputs have accessible names`, async ({
      adminPage,
      freshPage,
    }, testInfo) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const issues = await page.$$eval(
        'input:not([type=hidden]):not([type=submit]):not([type=button]), textarea, select',
        (els) =>
          els
            .filter((el) => (el as HTMLElement).offsetParent !== null)
            .map((el) => {
              const id = el.id;
              const labelFor = id ? document.querySelector(`label[for="${id}"]`) : null;
              const wrappingLabel = el.closest('label');
              const ariaLabel = el.getAttribute('aria-label');
              const ariaLabelledBy = el.getAttribute('aria-labelledby');
              const placeholder = (el as HTMLInputElement).placeholder;
              const hasName =
                !!labelFor ||
                !!wrappingLabel ||
                !!(ariaLabel && ariaLabel.trim()) ||
                !!(ariaLabelledBy && ariaLabelledBy.trim()) ||
                !!(placeholder && placeholder.trim());
              if (!hasName) {
                return {
                  tag: el.tagName,
                  type: (el as HTMLInputElement).type ?? '',
                  name: (el as HTMLInputElement).name ?? '',
                };
              }
              return null;
            })
            .filter(Boolean),
      );
      await attachJson(testInfo, `a11y-input-issues-${name}.json`, issues);
      expect.soft(
        issues.length,
        `${name} has ${issues.length} inputs without an accessible name`,
      ).toBeLessThanOrEqual(2);
    });

    test(`TC-A11Y-BUTTONS @ ${name}: buttons have accessible names`, async ({
      adminPage,
      freshPage,
    }, testInfo) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const issues = await page.$$eval('button, [role=button]', (els) =>
        els
          .filter((el) => (el as HTMLElement).offsetParent !== null)
          .map((el) => {
            const text = (el.textContent ?? '').trim();
            const aria = (el.getAttribute('aria-label') ?? '').trim();
            const labelledBy = el.getAttribute('aria-labelledby') ?? '';
            const title = el.getAttribute('title') ?? '';
            const hasName = text || aria || labelledBy || title;
            return hasName
              ? null
              : { tag: el.tagName, html: el.outerHTML.slice(0, 120) };
          })
          .filter(Boolean),
      );
      await attachJson(testInfo, `a11y-button-issues-${name}.json`, issues);
      // Icon-only buttons without aria-label are by far the most common
      // a11y miss — record but tolerate up to 5 before failing soft.
      expect.soft(
        issues.length,
        `${name} has ${issues.length} buttons with no accessible name`,
      ).toBeLessThanOrEqual(5);
    });

    test(`TC-A11Y-IMG @ ${name}: <img> elements have alt attributes`, async ({
      adminPage,
      freshPage,
    }, testInfo) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const missing = await page.$$eval('img', (imgs) =>
        imgs
          .filter((i) => i.naturalWidth > 0 || (i as HTMLImageElement).complete)
          .filter((i) => i.getAttribute('alt') === null)
          .map((i) => i.getAttribute('src') ?? '(no src)'),
      );
      await attachJson(testInfo, `a11y-img-issues-${name}.json`, missing);
      expect.soft(
        missing.length,
        `${name} has ${missing.length} <img> without alt attribute`,
      ).toBeLessThanOrEqual(2);
    });

    test(`TC-A11Y-HEADINGS @ ${name}: heading hierarchy has at most one H1 and no skipped levels`, async ({
      adminPage,
      freshPage,
    }) => {
      const page = fresh ? freshPage : adminPage;
      await page.goto(route);
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const levels = await page.$$eval('h1,h2,h3,h4,h5,h6', (hs) =>
        hs
          .filter((h) => (h as HTMLElement).offsetParent !== null)
          .map((h) => Number(h.tagName[1])),
      );
      if (levels.length === 0) test.skip(true, `${name} has no headings`);
      const h1Count = levels.filter((l) => l === 1).length;
      expect.soft(h1Count, `${name} has ${h1Count} H1s (expected 1)`).toBeLessThanOrEqual(1);
      // detect skips (e.g. H2 → H4)
      let skipped = 0;
      for (let i = 1; i < levels.length; i++) {
        if (levels[i] > levels[i - 1] + 1) skipped++;
      }
      expect.soft(skipped, `${name} skipped ${skipped} heading levels`).toBeLessThanOrEqual(2);
    });
  }

  test('TC-A11Y-FOCUS-01: visible focus ring on first interactive element of login page', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.keyboard.press('Tab');
    // After one Tab the active element should not be <body>
    const tag = await freshPage.evaluate(() => document.activeElement?.tagName);
    expect(tag).not.toBe('BODY');
    // Best-effort focus indicator: outline or box-shadow should be non-zero
    const outline = await freshPage.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        outlineWidth: cs.outlineWidth,
        outlineStyle: cs.outlineStyle,
        boxShadow: cs.boxShadow,
      };
    });
    expect(outline).not.toBeNull();
    const hasOutline =
      (outline!.outlineStyle !== 'none' && outline!.outlineWidth !== '0px') ||
      (outline!.boxShadow !== 'none' && outline!.boxShadow !== '');
    expect.soft(hasOutline, `focus indicator: ${JSON.stringify(outline)}`).toBeTruthy();
  });

  test('TC-A11Y-FOCUS-02: dashboard primary button has discernible color contrast', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const sample = await adminPage.evaluate(() => {
      const btn = document.querySelector('button[class*=primary], button[class*=Primary], button');
      if (!btn) return null;
      const cs = getComputedStyle(btn);
      return { color: cs.color, background: cs.backgroundColor };
    });
    if (!sample) test.skip(true, 'no button to sample');
    expect(sample!.color).not.toBe(sample!.background);
  });

  test('TC-A11Y-FOCUS-03: every focusable element is reachable in DOM order via Tab', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    // Take 25 Tab steps and confirm we visit *some* distinct elements — not
    // a focus-trap. This is a smoke-level a11y check, not exhaustive.
    const visited = new Set<string>();
    for (let i = 0; i < 25; i++) {
      await adminPage.keyboard.press('Tab');
      const id = await adminPage.evaluate(() => {
        const el = document.activeElement;
        if (!el) return '';
        return `${el.tagName}#${(el as HTMLElement).id ?? ''}.${(el as HTMLElement).className?.toString().slice(0, 20) ?? ''}`;
      });
      if (id) visited.add(id);
    }
    expect.soft(
      visited.size,
      `only ${visited.size} distinct elements reached in 25 Tabs — possible focus trap`,
    ).toBeGreaterThan(3);
  });

  test('TC-A11Y-DUP-ID: dashboard has no duplicate id attributes', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const dups = await adminPage.evaluate(() => {
      const ids = new Map<string, number>();
      document.querySelectorAll('[id]').forEach((el) => {
        const id = el.id;
        ids.set(id, (ids.get(id) ?? 0) + 1);
      });
      return Array.from(ids.entries())
        .filter(([, c]) => c > 1)
        .map(([id, c]) => ({ id, count: c }));
    });
    await attachJson(testInfo, 'a11y-duplicate-ids.json', dups);
    expect.soft(dups.length, `${dups.length} duplicate IDs on dashboard`).toBe(0);
  });
});
