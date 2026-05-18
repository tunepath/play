import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { attachFullPage, attachJson } from '../../utils/attachments';

/**
 * Discovery spec: log in fresh, expand each top-level sidebar parent in
 * turn, and dump every visible link, button, and href that becomes
 * available. Used to map the actual live submenu structure so the
 * email-claims verification can find the correct entry points.
 *
 * Read-only — no submits, no destructive actions.
 */

async function loginFresh(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByPlaceholder(/email/i).fill(env.admin.username);
  await page.getByPlaceholder(/password/i).fill(env.admin.password);
  await page.getByRole('button', { name: /^login$/i }).click();
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(2500);
}

async function dumpInteractives(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const visible = (el: HTMLElement) => el.offsetParent !== null;
    const links = (Array.from(document.querySelectorAll('a')) as HTMLAnchorElement[])
      .filter(visible)
      .map((a) => ({
        text: (a.innerText ?? '').trim().slice(0, 80),
        href: a.getAttribute('href') ?? '',
      }))
      .filter((r) => r.text || r.href);
    const buttons = (Array.from(document.querySelectorAll('button')) as HTMLButtonElement[])
      .filter(visible)
      .map((b) => ({
        text: (b.innerText ?? '').trim().slice(0, 80),
        aria: b.getAttribute('aria-label') ?? '',
      }))
      .filter((r) => r.text || r.aria);
    return { links, buttons };
  });
}

test('DISCOVER: dump sidebar submenus and dashboard URL post-login', async ({
  freshPage,
}, testInfo) => {
  await loginFresh(freshPage);
  await attachFullPage(freshPage, testInfo, 'dashboard.png');
  const initial = await dumpInteractives(freshPage);
  await attachJson(testInfo, 'dashboard-interactives.json', initial);
  console.log(`[DISCOVER] post-login URL: ${freshPage.url()}`);
  console.log(`[DISCOVER] dashboard total links=${initial.links.length} buttons=${initial.buttons.length}`);

  const parents = [
    'Interview',
    'Staff',
    'HRMS Geo',
    'Performance',
    'LMS',
    'Interaction',
    'Grievance',
    'Asset Management',
    'Settings',
  ];

  for (const parent of parents) {
    const item = freshPage.getByText(new RegExp(`^${parent}$`, 'i')).first();
    if (!(await item.isVisible().catch(() => false))) {
      console.log(`[DISCOVER] ${parent}: parent NOT visible`);
      continue;
    }
    await item.click().catch(() => undefined);
    await freshPage.waitForTimeout(1000);
    const after = await dumpInteractives(freshPage);
    // Only print links/buttons that are NEW vs the baseline dashboard view
    const baselineHrefs = new Set(initial.links.map((l) => l.href));
    const baselineTexts = new Set(initial.buttons.map((b) => b.text));
    const newLinks = after.links.filter((l) => !baselineHrefs.has(l.href));
    const newButtons = after.buttons.filter((b) => !baselineTexts.has(b.text));
    console.log(`[DISCOVER] ${parent} → ${newLinks.length} new links, ${newButtons.length} new buttons`);
    for (const l of newLinks.slice(0, 20)) {
      console.log(`  link  "${l.text}" → ${l.href}`);
    }
    for (const b of newButtons.slice(0, 12)) {
      console.log(`  btn   "${b.text}" aria="${b.aria}"`);
    }
    await attachJson(testInfo, `submenu-${parent.replace(/\s+/g, '-').toLowerCase()}.json`, {
      newLinks,
      newButtons,
    });
    // Collapse back by clicking the parent again so the next iteration starts clean
    await item.click().catch(() => undefined);
    await freshPage.waitForTimeout(500);
  }

  // Always pass — this is a discovery test
  expect(true).toBeTruthy();
});
