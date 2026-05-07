import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Payroll › overview', () => {
  test('TC-PAY-01: Payroll page loads at /payroll/management', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.payroll);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await expect(adminPage).toHaveURL(/payroll\/management/);
    await attachFullPage(adminPage, testInfo, 'payroll.png');
  });

  test('TC-PAY-02: Payroll page renders without page errors', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.payroll);
    await adminPage.waitForTimeout(2500);
    expect.soft(errors).toHaveLength(0);
  });

  test('TC-PAY-03: clicking Payroll from sidebar lands on Payroll route', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await adminPage.getByText(/Payroll/i).first().click();
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await adminPage.waitForTimeout(1500);
    expect(adminPage.url()).toMatch(/payroll/i);
  });
});

test.describe('Payroll › Salary Overview', () => {
  test('TC-PAY-SAL-OV-01: Salary Overview page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.salaryOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await attachFullPage(adminPage, testInfo, 'salary-overview.png');
  });
});

test.describe('Payroll › Salary Structure', () => {
  test('TC-PAY-SAL-STR-01: Salary Structure page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.salaryStructure);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await attachFullPage(adminPage, testInfo, 'salary-structure.png');
  });
});

test.describe('Payroll › Loans / Expense Claims / Payslip Requests', () => {
  test('TC-PAY-LOAN-01: Loans page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.loans);
    expect(r?.ok()).toBeTruthy();
    await attachFullPage(adminPage, testInfo, 'loans.png');
  });

  test('TC-PAY-EXP-01: Expense Claims page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.expenseClaims);
    expect(r?.ok()).toBeTruthy();
    await attachFullPage(adminPage, testInfo, 'expense-claims.png');
  });

  test('TC-PAY-PAYSLIP-01: Payslip Requests page loads', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.payslipRequests);
    expect(r?.ok()).toBeTruthy();
    await attachFullPage(adminPage, testInfo, 'payslip-requests.png');
  });
});
