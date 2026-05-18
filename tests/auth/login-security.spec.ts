import { test, expect } from '../../fixtures/auth.fixture';
import { PostLoginUrl } from '../../config/routes';
import { sqlInjectionPayloads, xssPayloads } from '../../test-data/security-payloads';

/**
 * Defensive checks: paste classic exploit payloads into the login form and
 * confirm they neither bypass auth nor execute. We're only firing them at
 * the auth boundary — they're not stored.
 */
test.describe('Authentication › Login security', () => {
  for (const [i, payload] of sqlInjectionPayloads.entries()) {
    test(`TC-AUTH-SEC-SQLI-${(i + 1).toString().padStart(2, '0')}: SQLi attempt "${payload.slice(0, 30)}" does not bypass auth`, async ({
      freshPage,
    }) => {
      await freshPage.goto('/');
      await freshPage.getByPlaceholder(/email/i).fill(payload);
      await freshPage.getByPlaceholder(/password/i).fill(payload);
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(2500);
      await expect(freshPage).not.toHaveURL(PostLoginUrl);
    });
  }

  for (const [i, payload] of xssPayloads.entries()) {
    test(`TC-AUTH-SEC-XSS-${(i + 1).toString().padStart(2, '0')}: XSS attempt "${payload.slice(0, 30)}" does not execute`, async ({
      freshPage,
    }) => {
      let alertFired = false;
      freshPage.on('dialog', (d) => {
        alertFired = true;
        d.dismiss().catch(() => undefined);
      });

      await freshPage.goto('/');
      await freshPage.getByPlaceholder(/email/i).fill(payload);
      await freshPage.getByPlaceholder(/password/i).fill('whatever');
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(2500);

      expect(alertFired, 'XSS payload should not fire an alert').toBeFalsy();
      await expect(freshPage).not.toHaveURL(PostLoginUrl);
    });
  }

  test('TC-AUTH-SEC-RATE-01: 5 rapid bad logins do not crash the app', async ({ freshPage }) => {
    await freshPage.goto('/');
    for (let i = 0; i < 5; i++) {
      await freshPage.getByPlaceholder(/email/i).fill('rate@test.com');
      await freshPage.getByPlaceholder(/password/i).fill('wrong' + i);
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(800);
    }
    // App should still respond — confirm the login form is still rendered and interactive.
    await expect(freshPage.getByPlaceholder(/email/i)).toBeVisible();
  });
});
