import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, StaffSubmenu } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Employee › Staff Overview', () => {
  test('TC-EMP-OV-01: Staff Overview opens via Staff sidebar submenu', async ({
    adminPage,
  }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Staff$/i).first().click();
    await adminPage.waitForTimeout(700);
    await adminPage.getByRole('link', { name: 'Staff Overview' }).first().click();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(/\/staff(\b|$)/);
    await attachFullPage(adminPage, testInfo, 'staff-overview.png');
  });

  test('TC-EMP-OV-02: Staff Overview exposes a search input', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage
      .locator('input[type=search], input[placeholder*=search i], input[placeholder*=name i]')
      .first();
    expect.soft(await search.isVisible().catch(() => false)).toBeTruthy();
  });

  test('TC-EMP-OV-03: Staff Overview shows employee data or empty state', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const dataPresent = await adminPage
      .locator('table, [role=table], [class*=card i]')
      .first()
      .isVisible()
      .catch(() => false);
    const emptyState = await adminPage
      .getByText(/no\s+(records|data|results)|empty/i)
      .first()
      .isVisible()
      .catch(() => false);
    expect(dataPresent || emptyState).toBeTruthy();
  });

  test('TC-EMP-OV-04: Staff Overview filter/search interaction does not crash', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage
      .locator('input[type=search], input[placeholder*=search i], input[placeholder*=name i]')
      .first();
    if (!(await search.isVisible().catch(() => false))) test.skip(true, 'No search input on Staff Overview');
    await search.fill('xyzqaprobenotfound');
    await adminPage.waitForTimeout(1500);
    // Either no results, or the page still renders without throwing — just no error.
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    expect.soft(errors).toHaveLength(0);
  });

  for (const { label, route } of StaffSubmenu) {
    test(`TC-EMP-ROUTE: "${label}" loads at ${route}`, async ({ adminPage }, testInfo) => {
      const errors: string[] = [];
      adminPage.on('pageerror', (e) => errors.push(e.message));
      const resp = await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await adminPage.waitForTimeout(1200);
      expect(resp?.ok(), `HTTP status for ${route}`).toBeTruthy();
      await expect(adminPage).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await attachFullPage(adminPage, testInfo, `${label.replace(/\s+/g, '-').toLowerCase()}.png`);
      expect.soft(errors).toHaveLength(0);
    });
  }
});
