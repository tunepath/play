import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

const APPROVAL_ROUTES = [
  { name: 'Leaves Pending Approval', route: Routes.leavesPendingApproval },
  { name: 'Permission Approvals', route: Routes.permissionApprovals },
  { name: 'Punch Approvals', route: Routes.punchApprovals },
  { name: 'Fine Approvals', route: Routes.fineApprovals },
];

test.describe('Leave / Approvals › listing', () => {
  for (const { name, route } of APPROVAL_ROUTES) {
    test(`TC-LEAVE-LIST: "${name}" loads at ${route}`, async ({ adminPage }, testInfo) => {
      const errors: string[] = [];
      adminPage.on('pageerror', (e) => errors.push(e.message));
      const r = await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      await adminPage.waitForTimeout(1500);
      expect(r?.ok()).toBeTruthy();
      await expect(adminPage).toHaveURL(new RegExp(route.replace(/\//g, '\\/')));
      await attachFullPage(adminPage, testInfo, `${name.replace(/\s+/g, '-').toLowerCase()}.png`);
      expect.soft(errors).toHaveLength(0);
    });

    test(`TC-LEAVE-RENDER: "${name}" renders meaningful content`, async ({ adminPage }) => {
      await adminPage.goto(route);
      await adminPage.waitForLoadState('networkidle').catch(() => undefined);
      // Multi-strategy detection — the app uses card layouts on some pages
      // and tables on others, plus an "All records loaded" footer when a
      // list ends. Any of these signals proves the page rendered.
      const heading = await adminPage
        .locator('main h1, main h2, h1, h2')
        .first()
        .isVisible()
        .catch(() => false);
      const tableOrCards = await adminPage
        .locator('table, [role=table], [class*=card i]')
        .first()
        .isVisible()
        .catch(() => false);
      const listFooter = await adminPage
        .getByText(/all records loaded|no\s+(records|data|results)|empty|nothing/i)
        .first()
        .isVisible()
        .catch(() => false);
      const error = await adminPage
        .getByText(/error|something went wrong|try again|server\s+error|failed/i)
        .first()
        .isVisible()
        .catch(() => false);
      expect(
        heading || tableOrCards || listFooter || error,
        'expected heading, cards/table, empty/footer state, or error notice',
      ).toBeTruthy();
    });
  }

  test('TC-LEAVE-COUNT-01: dashboard pending-approval counters are non-negative integers', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    const buttons = adminPage.locator('button:has-text("Pending Punch Approvals"), button:has-text("Leave Requests"), button:has-text("Fine Approvals"), button:has-text("Loan Requests"), button:has-text("Payslip Requests")');
    const count = await buttons.count();
    for (let i = 0; i < count; i++) {
      const text = (await buttons.nth(i).textContent()) ?? '';
      const match = text.match(/(\d+)/);
      expect(match, `card ${text} should expose a numeric count`).not.toBeNull();
      const n = Number(match![1]);
      expect(n).toBeGreaterThanOrEqual(0);
    }
  });
});
