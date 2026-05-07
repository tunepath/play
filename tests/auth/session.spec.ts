import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';

test.describe('Authentication › Session lifecycle', () => {
  test('TC-AUTH-SESS-01: protected URL without auth redirects to login', async ({
    freshPage,
  }) => {
    await freshPage.goto('/admin/dashboard');
    await freshPage.waitForTimeout(3000);
    expect(freshPage.url(), 'should land somewhere other than the admin dashboard').not.toMatch(
      /\/admin\/dashboard/,
    );
  });

  test('TC-AUTH-SESS-02: session persists across reload after login', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(/\/admin\/dashboard/, { timeout: 30_000 });

    await freshPage.reload();
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(freshPage).toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-SESS-03: cleared cookies → next request hits login', async ({
    freshPage,
  }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(/\/admin\/dashboard/, { timeout: 30_000 });

    await freshPage.context().clearCookies();
    await freshPage.evaluate(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        /* fine */
      }
    });
    await freshPage.goto('/admin/dashboard');
    await freshPage.waitForTimeout(3000);
    expect(freshPage.url()).not.toMatch(/\/admin\/dashboard/);
  });
});
