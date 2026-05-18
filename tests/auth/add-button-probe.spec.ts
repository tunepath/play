import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { attachFullPage, attachJson } from '../../utils/attachments';

/**
 * Probe specifically: on /job-openings and /performance/cycles, what
 * Add-style controls actually exist? Dump every visible button + link so
 * VERIFY-06/07 can use the correct selector next iteration.
 */

async function loginFresh(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByPlaceholder(/email/i).fill(env.admin.username);
  await page.getByPlaceholder(/password/i).fill(env.admin.password);
  await page.getByRole('button', { name: /^login$/i }).click();
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(2500);
}

async function dumpButtons(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const visible = (el: HTMLElement) => el.offsetParent !== null;
    return (Array.from(document.querySelectorAll('button, a, [role=button]')) as HTMLElement[])
      .filter(visible)
      .map((b) => ({
        tag: b.tagName,
        text: ((b as HTMLElement).innerText ?? '').trim().slice(0, 100),
        aria: b.getAttribute('aria-label') ?? '',
        href: (b as HTMLAnchorElement).getAttribute?.('href') ?? '',
        cls: b.getAttribute('class')?.slice(0, 80) ?? '',
      }))
      .filter((r) => r.text || r.aria);
  });
}

for (const route of ['/job-openings', '/performance/cycles']) {
  test(`PROBE @ ${route}: dump add-controls`, async ({ freshPage }, testInfo) => {
    await loginFresh(freshPage);
    await freshPage.goto(route);
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(2500);
    await attachFullPage(freshPage, testInfo, `${route.replace(/\//g, '_')}-page.png`);
    const controls = await dumpButtons(freshPage);
    await attachJson(testInfo, `controls-${route.replace(/\//g, '_')}.json`, controls);
    // Filter for add-y candidates
    const addy = controls.filter((c) =>
      /add|new|create|\+|publish|post/i.test(`${c.text} ${c.aria} ${c.cls}`),
    );
    console.log(`[PROBE] ${route} → ${controls.length} total clickable, ${addy.length} match add-style`);
    for (const a of addy.slice(0, 20)) {
      console.log(
        `  ${a.tag} "${a.text.replace(/\s+/g, ' ').slice(0, 60)}" aria="${a.aria}" href="${a.href}" cls="${a.cls.slice(0, 40)}"`,
      );
    }
    expect(true).toBeTruthy();
  });
}
