import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { env } from '../../config/env';
import { fakeEmployee } from '../../test-data/generators';

/**
 * Destructive CRUD on employees. Skipped unless DESTRUCTIVE_TESTS=1.
 *
 * Implementation notes:
 *   - Uses serial mode so the same record flows through Create → Read →
 *     Update → Delete in one ordered run.
 *   - Locators are intentionally written against placeholder/role rather
 *     than fragile CSS classes. They WILL need tightening once we run
 *     these against a staging environment and inspect the real form.
 */

test.describe.serial('Destructive › Employee CRUD', () => {
  test.skip(!env.flags.destructive, 'set DESTRUCTIVE_TESTS=1 to enable');

  const employee = fakeEmployee();

  test('TC-DESTR-EMP-01: create new employee', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);

    const addBtn = adminPage
      .getByRole('button', { name: /add\s+(employee|staff|new)/i })
      .or(adminPage.getByRole('link', { name: /add\s+(employee|staff|new)/i }))
      .first();
    await addBtn.click();

    await adminPage.getByPlaceholder(/first\s*name/i).first().fill(employee.firstName);
    await adminPage.getByPlaceholder(/last\s*name/i).first().fill(employee.lastName);
    await adminPage.getByPlaceholder(/email/i).first().fill(employee.email);
    await adminPage.getByPlaceholder(/mobile|phone/i).first().fill(employee.mobile);

    await adminPage.getByRole('button', { name: /save|submit|create/i }).first().click();
    await adminPage.waitForTimeout(2500);
  });

  test('TC-DESTR-EMP-02: created employee appears in the list', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
    if (await search.isVisible().catch(() => false)) await search.fill(employee.email);
    await adminPage.waitForTimeout(1500);
    await expect(adminPage.getByText(employee.email).first()).toBeVisible();
  });

  test('TC-DESTR-EMP-03: edit employee mobile number', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
    if (await search.isVisible().catch(() => false)) await search.fill(employee.email);
    await adminPage.waitForTimeout(1500);

    await adminPage.getByText(employee.email).first().click();
    await adminPage.waitForTimeout(2000);

    const editBtn = adminPage.getByRole('button', { name: /edit/i }).first();
    if (await editBtn.isVisible().catch(() => false)) await editBtn.click();

    const newMobile = '9' + Math.random().toString().slice(2, 11);
    await adminPage.getByPlaceholder(/mobile|phone/i).first().fill(newMobile);
    await adminPage.getByRole('button', { name: /save|update|submit/i }).first().click();
    await adminPage.waitForTimeout(2500);
  });

  test('TC-DESTR-EMP-04: delete created employee', async ({ adminPage }) => {
    await adminPage.goto(Routes.staffOverview);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const search = adminPage.locator('input[type=search], input[placeholder*=search i]').first();
    if (await search.isVisible().catch(() => false)) await search.fill(employee.email);
    await adminPage.waitForTimeout(1500);

    await adminPage.getByText(employee.email).first().click();
    await adminPage.waitForTimeout(2000);

    const deleteBtn = adminPage.getByRole('button', { name: /delete|remove|archive/i }).first();
    await deleteBtn.click();

    const confirm = adminPage.getByRole('button', { name: /^(yes|confirm|delete|ok)$/i }).first();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await adminPage.waitForTimeout(2500);
  });
});
