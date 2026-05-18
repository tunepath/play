import { test, expect } from '../../fixtures/auth.fixture';
import { PostLoginUrl } from '../../config/routes';
import {
  invalidEmails,
  invalidPasswords,
  longText,
  unicodePayloads,
} from '../../test-data/security-payloads';

/**
 * Validation-only tests: feed bad inputs to the login form and verify it
 * never authorises us. We DO NOT persist anything — the form is the boundary.
 */
test.describe('Authentication › Login validation', () => {
  for (const [i, email] of invalidEmails.entries()) {
    test(`TC-AUTH-VAL-EMAIL-${(i + 1).toString().padStart(2, '0')}: invalid email "${email.slice(0, 30)}" rejected`, async ({
      freshPage,
    }) => {
      await freshPage.goto('/');
      await freshPage.getByPlaceholder(/email/i).fill(email);
      await freshPage.getByPlaceholder(/password/i).fill('Anything123!');
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(1500);
      await expect(freshPage).not.toHaveURL(PostLoginUrl);
    });
  }

  for (const [i, pwd] of invalidPasswords.entries()) {
    test(`TC-AUTH-VAL-PWD-${(i + 1).toString().padStart(2, '0')}: weak/empty password "${pwd}" rejected`, async ({
      freshPage,
    }) => {
      await freshPage.goto('/');
      await freshPage.getByPlaceholder(/email/i).fill('user@example.com');
      await freshPage.getByPlaceholder(/password/i).fill(pwd);
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(1500);
      await expect(freshPage).not.toHaveURL(PostLoginUrl);
    });
  }

  test('TC-AUTH-VAL-LONG-01: 1000-char email is rejected without crash', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(longText(1000) + '@x.com');
    await freshPage.getByPlaceholder(/password/i).fill('Anything123!');
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(2000);
    await expect(freshPage).not.toHaveURL(PostLoginUrl);
  });

  test('TC-AUTH-VAL-LONG-02: 5000-char password is rejected without crash', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill('user@example.com');
    await freshPage.getByPlaceholder(/password/i).fill(longText(5000));
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(2500);
    await expect(freshPage).not.toHaveURL(PostLoginUrl);
  });

  for (const [i, payload] of unicodePayloads.entries()) {
    test(`TC-AUTH-VAL-UNICODE-${(i + 1).toString().padStart(2, '0')}: unicode "${payload}" handled without crash`, async ({
      freshPage,
    }) => {
      await freshPage.goto('/');
      await freshPage.getByPlaceholder(/email/i).fill(`${payload}@x.com`);
      await freshPage.getByPlaceholder(/password/i).fill(payload);
      await freshPage.getByRole('button', { name: /^login$/i }).click();
      await freshPage.waitForTimeout(1500);
      await expect(freshPage).not.toHaveURL(PostLoginUrl);
    });
  }
});
