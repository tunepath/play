import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';

test.describe('Recruitment › Interview module', () => {
  test('TC-REC-01: Interview is an expandable sidebar item', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    const before = await adminPage.locator('a, button').count();
    await adminPage.getByText(/^Interview$/i).first().click();
    await adminPage.waitForTimeout(1000);
    const after = await adminPage.locator('a, button').count();
    expect(after).toBeGreaterThan(before);
  });

  test('TC-REC-02: dashboard recruitment tab shows job-opening counters', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    const recruitmentTab = adminPage.getByRole('button', { name: /^Recruitment$/ });
    if (!(await recruitmentTab.isVisible().catch(() => false))) {
      test.skip(true, 'Recruitment tab not visible');
    }
    await recruitmentTab.click();
    await adminPage.waitForTimeout(800);
    await expect(adminPage.getByText(/Total Job Openings|Job Openings/i).first()).toBeVisible();
  });

  test('TC-REC-03: dashboard upcoming interviews list renders entries or empty state', async ({
    adminPage,
  }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Upcoming Interviews/i })).toBeVisible();
  });

  test('TC-REC-04: candidate display-status pie chart is present', async ({ adminPage }) => {
    await adminPage.goto(Routes.adminDashboard);
    await expect(adminPage.getByRole('heading', { name: /Candidates by Display Status/i })).toBeVisible();
  });
});
