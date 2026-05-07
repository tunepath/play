import { test, expect } from '../../fixtures/auth.fixture';

test.describe('Authentication › Forgot password', () => {
  test('TC-AUTH-FP-01: forgot-password CTA visible on login page', async ({ freshPage }) => {
    await freshPage.goto('/');
    await expect(freshPage.getByRole('button', { name: /forgot password/i })).toBeVisible();
  });

  test('TC-AUTH-FP-02: clicking forgot-password opens a reachable view', async ({
    freshPage,
  }, testInfo) => {
    await freshPage.goto('/');
    const before = freshPage.url();
    await freshPage.getByRole('button', { name: /forgot password/i }).click();
    await freshPage.waitForTimeout(2500);
    const after = freshPage.url();

    const screenshotted = await freshPage.screenshot({ fullPage: true });
    await testInfo.attach('forgot-password.png', {
      body: screenshotted,
      contentType: 'image/png',
    });

    // Either the URL changes OR a modal/email-entry input appears.
    const urlChanged = before !== after;
    const emailField = await freshPage
      .locator('input[type=email], input[placeholder*=email i]')
      .first()
      .isVisible()
      .catch(() => false);

    expect(urlChanged || emailField, 'forgot-password should change view or show an email input').toBeTruthy();
  });
});
