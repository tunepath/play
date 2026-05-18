import { test, expect } from '../../fixtures/auth.fixture';
import { Routes, SidebarTopLevel, PostLoginUrl } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Admin Dashboard › widgets and layout', () => {
  test('TC-DASH-01: dashboard URL and core sidebar items render', async ({ adminPage }, testInfo) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage).toHaveURL(PostLoginUrl);

    for (const { label } of SidebarTopLevel.direct) {
      await expect(
        adminPage.getByText(new RegExp(`^${label}`, 'i')).first(),
        `direct nav "${label}" should be visible`,
      ).toBeVisible();
    }
    for (const label of SidebarTopLevel.expandable) {
      await expect(
        adminPage.getByText(new RegExp(`^${label}`, 'i')).first(),
        `expandable nav "${label}" should be visible`,
      ).toBeVisible();
    }

    await attachFullPage(adminPage, testInfo, 'dashboard.png');
  });

  test('TC-DASH-02: Analytics Overview heading is the page H1', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage.getByRole('heading', { level: 1 })).toContainText(/Analytics|Overview|Dashboard/i);
  });

  test('TC-DASH-03: dashboard shows Attendance Summary card', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Attendance Summary/i })).toBeVisible();
  });

  test('TC-DASH-04: dashboard shows Pending Approvals card', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Pending Approvals/i })).toBeVisible();
  });

  test('TC-DASH-05: dashboard shows Upcoming Birthdays card', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Upcoming Birthdays/i })).toBeVisible();
  });

  test('TC-DASH-06: dashboard shows Work Anniversaries card', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Work Anniversaries/i })).toBeVisible();
  });

  test('TC-DASH-07: dashboard shows tabs (Recruitment, Staff, Performance, Payroll, LMS, Assets)', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    for (const tab of ['Recruitment', 'Staff', 'Performance', 'Payroll', 'LMS', 'Assets']) {
      await expect(adminPage.getByRole('button', { name: new RegExp(`^${tab}$`) })).toBeVisible();
    }
  });

  test('TC-DASH-08: switching Attendance Summary range from Today to 7 Days does not error', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    const sevenDays = adminPage.getByRole('button', { name: /^7 Days$/ });
    await sevenDays.click();
    await adminPage.waitForTimeout(1500);
    await expect(adminPage.getByRole('heading', { name: /Attendance Summary/i })).toBeVisible();
  });

  test('TC-DASH-09: dashboard renders without blocking console errors', async ({
    adminPage,
  }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    adminPage.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.waitForTimeout(2500);
    const blocking = errors.filter(
      (e) => !/favicon|sentry|gtag|google|analytics|tracker|hotjar/i.test(e),
    );
    expect.soft(blocking, blocking.join('\n')).toHaveLength(0);
  });

  test('TC-DASH-10: announcement count badge is a number', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const link = adminPage.getByRole('link', { name: /^Announcements\s+\d+/ }).first();
    const visible = await link.isVisible().catch(() => false);
    if (!visible) test.skip(true, 'No announcements badge present right now');
    const text = (await link.textContent()) ?? '';
    expect(text).toMatch(/Announcements\s+\d+/);
  });
});
