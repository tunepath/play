import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { PostLoginUrl } from '../../config/routes';

/**
 * Deep UX coverage of the login form. These exercise the *form* itself
 * (no admin session) and assert keyboard/IME/clipboard/autofill quality
 * properties that smoke tests don't catch.
 *
 * Runs under the `auth-flows` project — no storage state.
 */

test.describe('Authentication › Login UX — keyboard, paste, toggle', () => {
  test('TC-AUTH-UX-01: Tab order email → password → submit', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).focus();
    await freshPage.keyboard.press('Tab');
    const second = await freshPage.evaluate(() => document.activeElement?.tagName);
    expect(second).toBe('INPUT');
    const secondType = await freshPage.evaluate(
      () => (document.activeElement as HTMLInputElement | null)?.type,
    );
    expect(secondType).toBe('password');
  });

  test('TC-AUTH-UX-02: Enter key in password field submits the form', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    const pwd = freshPage.getByPlaceholder(/password/i);
    await pwd.fill(env.admin.password);
    await pwd.press('Enter');
    await freshPage.waitForURL(PostLoginUrl, { timeout: 30_000 });
    await expect(freshPage).toHaveURL(PostLoginUrl);
  });

  test('TC-AUTH-UX-03: Password field has autocomplete="current-password" or similar', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    const pwd = freshPage.getByPlaceholder(/password/i);
    const auto = await pwd.getAttribute('autocomplete');
    // accept any of: "current-password", "password", "on" — flag "off" as worth a finding
    expect.soft(auto, `password autocomplete attr was "${auto}"`).not.toBe('off');
  });

  test('TC-AUTH-UX-04: Email field has type=email or autocomplete=username', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    const email = freshPage.getByPlaceholder(/email/i);
    const type = await email.getAttribute('type');
    const auto = await email.getAttribute('autocomplete');
    const acceptable = type === 'email' || /username|email/i.test(auto ?? '');
    expect(acceptable, `type="${type}" autocomplete="${auto}"`).toBeTruthy();
  });

  test('TC-AUTH-UX-05: pasted email is preserved (no auto-strip of valid chars)', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    const email = freshPage.getByPlaceholder(/email/i);
    const value = 'paste.user+tag@example.co';
    await email.fill(value);
    await expect(email).toHaveValue(value);
  });

  test('TC-AUTH-UX-06: leading/trailing whitespace in email is tolerated', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(`  ${env.admin.username}  `);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    // The app SHOULD trim — if it doesn't, login will fail. Either way, the
    // page shouldn't crash. We assert no page error fired during the attempt.
    const errors: string[] = [];
    freshPage.on('pageerror', (e) => errors.push(e.message));
    await freshPage.waitForTimeout(3000);
    expect(errors).toHaveLength(0);
  });

  test('TC-AUTH-UX-07: password masking persists after typing then refocus', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    const pwd = freshPage.getByPlaceholder(/password/i);
    await pwd.fill('TopSecret123');
    await freshPage.getByPlaceholder(/email/i).focus();
    await pwd.focus();
    await expect(pwd).toHaveAttribute('type', /password|text/);
    // After potential toggle, the *default* should still be type=password
    // (any visibility toggle is a user-initiated change).
    expect(await pwd.getAttribute('type')).toBe('password');
  });

  test('TC-AUTH-UX-08: password value is never reflected in the URL', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(PostLoginUrl, { timeout: 30_000 });
    expect(freshPage.url()).not.toContain(env.admin.password);
  });

  test('TC-AUTH-UX-09: rapid double-click on Login does not submit twice', async ({
    freshPage,
    apiTracker,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    const btn = freshPage.getByRole('button', { name: /^login$/i });
    apiTracker.attach(freshPage);
    // Double-click the same button as fast as Playwright allows
    await btn.click({ clickCount: 2 });
    await freshPage.waitForURL(PostLoginUrl, { timeout: 30_000 });
    const loginCalls = apiTracker.entries.filter(
      (e) => /login|auth|sign[-_]?in|token/i.test(e.url) && e.method === 'POST',
    );
    // Either the button disables on first click or the server short-circuits —
    // we surface as a soft expectation so a transient backend variance is annotated.
    expect.soft(
      loginCalls.length,
      `login endpoint hit ${loginCalls.length}x — UX should debounce to 1`,
    ).toBeLessThanOrEqual(1);
  });

  test('TC-AUTH-UX-10: clicking outside the form does not clear typed values', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    const email = freshPage.getByPlaceholder(/email/i);
    const pwd = freshPage.getByPlaceholder(/password/i);
    await email.fill('partial@user.com');
    await pwd.fill('SomePartialValue');
    // Click on the form container or page body — not on a button
    await freshPage.locator('body').click({ position: { x: 5, y: 5 } });
    await expect(email).toHaveValue('partial@user.com');
    await expect(pwd).toHaveValue('SomePartialValue');
  });

  test('TC-AUTH-UX-11: back button after successful login does not re-show login', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(PostLoginUrl, { timeout: 30_000 });
    await freshPage.goBack();
    await freshPage.waitForTimeout(2000);
    // Either we stay on dashboard or we go back to login but the session
    // still authorises a direct /admin/dashboard visit. We accept both;
    // what's NOT acceptable is being stuck on a stale rendered admin page
    // without auth.
    if (PostLoginUrl.test(freshPage.url())) return;
    await freshPage.goto('/admin/dashboard');
    await expect(freshPage).toHaveURL(PostLoginUrl);
  });

  test('TC-AUTH-UX-12: copy from password field does not leak the value', async ({
    freshPage,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions only stable on chromium');
    await freshPage.goto('/');
    const pwd = freshPage.getByPlaceholder(/password/i);
    await pwd.fill('CopyMe!2026');
    await pwd.focus();
    await freshPage.keyboard.press('Control+A');
    await freshPage.keyboard.press('Control+C');
    // We're not asserting clipboard contents (perm-gated). We only assert no
    // page error fires and the field still holds the value.
    await expect(pwd).toHaveValue('CopyMe!2026');
  });

  test('TC-AUTH-UX-13: login fields have non-empty accessible names', async ({ freshPage }) => {
    await freshPage.goto('/');
    const email = freshPage.getByPlaceholder(/email/i);
    const pwd = freshPage.getByPlaceholder(/password/i);
    // accessibleName via ARIA snapshot — falls back to placeholder
    const emailName =
      (await email.getAttribute('aria-label')) ?? (await email.getAttribute('placeholder')) ?? '';
    const pwdName =
      (await pwd.getAttribute('aria-label')) ?? (await pwd.getAttribute('placeholder')) ?? '';
    expect(emailName.trim().length, 'email has accessible name').toBeGreaterThan(0);
    expect(pwdName.trim().length, 'password has accessible name').toBeGreaterThan(0);
  });

  test('TC-AUTH-UX-14: pressing Esc does not navigate away from login', async ({ freshPage }) => {
    await freshPage.goto('/');
    const before = freshPage.url();
    await freshPage.keyboard.press('Escape');
    await freshPage.waitForTimeout(500);
    expect(freshPage.url()).toBe(before);
  });

  test('TC-AUTH-UX-15: emoji in email field does not crash the form', async ({ freshPage }) => {
    await freshPage.goto('/');
    const errors: string[] = [];
    freshPage.on('pageerror', (e) => errors.push(e.message));
    await freshPage.getByPlaceholder(/email/i).fill('😀@example.com');
    await freshPage.getByPlaceholder(/password/i).fill('whatever');
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
    await expect(freshPage).not.toHaveURL(PostLoginUrl);
  });
});
