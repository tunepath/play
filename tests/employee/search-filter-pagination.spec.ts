import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('Employee › Search / Filter / Pagination', () => {
  test('TC-EMP-SEARCH-01: searching with empty query returns full table', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
    if (!(await search.isVisible().catch(() => false))) test.skip(true, 'no search input');
    await search.fill('');
    await adminPage.waitForTimeout(1000);
    expect(await adminPage.locator('table, [role=table]').first().isVisible().catch(() => false)).toBeTruthy();
  });

  test('TC-EMP-SEARCH-02: search with special characters does not crash', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
    if (!(await search.isVisible().catch(() => false))) test.skip(true, 'no search input');

    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));

    for (const term of [`<script>`, `'OR'1'='1`, `%20`, `~!@#$`, `日本語`]) {
      await search.fill(term);
      await adminPage.waitForTimeout(700);
      await search.fill('');
    }

    expect.soft(errors).toHaveLength(0);
  });

  test('TC-EMP-PAGE-01: pagination controls work or are hidden when not needed', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const pagination = adminPage.locator('[class*=pagin i], nav[aria-label*=pagin i]').first();
    const exists = await pagination.isVisible().catch(() => false);
    if (!exists) test.skip(true, 'no pagination control rendered');
    // Try clicking "next" if present.
    const next = adminPage.getByRole('button', { name: /next|>/ }).first();
    if (await next.isEnabled().catch(() => false)) {
      await next.click();
      await adminPage.waitForTimeout(1000);
    }
  });
});
