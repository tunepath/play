import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { attachFullPage } from '../../utils/attachments';

test.describe('Integrations module', () => {
  test('TC-INTG-01: Integrations page loads at /integrations', async ({ adminPage }, testInfo) => {
    const r = await adminPage.goto(Routes.integrations);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    expect(r?.ok()).toBeTruthy();
    await expect(adminPage).toHaveURL(/integrations/);
    await attachFullPage(adminPage, testInfo, 'integrations.png');
  });

  test('TC-INTG-02: Integrations page renders without page errors', async ({ adminPage }) => {
    const errors: string[] = [];
    adminPage.on('pageerror', (e) => errors.push(e.message));
    await adminPage.goto(Routes.integrations);
    await adminPage.waitForTimeout(2500);
    expect.soft(errors).toHaveLength(0);
  });
});
