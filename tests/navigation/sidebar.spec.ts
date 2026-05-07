import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, SidebarTopLevel, StaffSubmenu } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Navigation › Sidebar', () => {
  for (const { label, route } of SidebarTopLevel.direct) {
    test(`TC-NAV-DIRECT: "${label}" navigates directly to ${route}`, async ({ adminPage }, testInfo) => {
      await adminPage.goto(Routes.adminDashboard);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await adminPage.getByText(new RegExp(`^${label}`, 'i')).first().click();
      await adminPage.waitForTimeout(2000);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await expect(adminPage).toHaveURL(new RegExp(escapeRegex(route)));
      await attachFullPage(adminPage, testInfo, `${label.toLowerCase()}.png`);
    });
  }

  for (const label of SidebarTopLevel.expandable) {
    test(`TC-NAV-EXPAND: "${label}" expands a submenu (more interactives appear)`, async ({
      adminPage,
    }, testInfo) => {
      await adminPage.goto(Routes.adminDashboard);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      const before = await adminPage.locator('a, button').count();
      await adminPage.getByText(new RegExp(`^${label}`, 'i')).first().click();
      await adminPage.waitForTimeout(1200);
      const after = await adminPage.locator('a, button').count();
      expect(
        after,
        `clicking "${label}" should reveal more interactive elements`,
      ).toBeGreaterThan(before);
      await attachFullPage(adminPage, testInfo, `${label.toLowerCase().replace(/\s+/g, '-')}-expanded.png`);
    });
  }

  test('TC-NAV-STAFF-SUBMENU: Staff submenu lists every expected entry', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/^Staff$/i).first().click();
    await adminPage.waitForTimeout(800);
    for (const { label } of StaffSubmenu) {
      await expect(
        adminPage.getByRole('link', { name: label }).first(),
        `Staff submenu should contain "${label}"`,
      ).toBeVisible();
    }
  });

  test('TC-NAV-PIN: sidebar can be unpinned via the pin button', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const pinButton = adminPage.getByRole('button', { name: /unpin sidebar|pin sidebar/i }).first();
    if (!(await pinButton.isVisible().catch(() => false))) {
      test.skip(true, 'No pin/unpin sidebar control discovered');
    }
    await pinButton.click();
    await adminPage.waitForTimeout(800);
    // Re-pin to leave state clean.
    await pinButton.click().catch(() => undefined);
  });
});

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
