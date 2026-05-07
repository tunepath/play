import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';

test.describe('Authentication › Login — case studies', () => {
  test('TC-AUTH-LOGIN-01: login page renders all required controls', async ({ freshPage }) => {
    await freshPage.goto('/');
    await expect(freshPage.getByPlaceholder(/email/i)).toBeVisible();
    await expect(freshPage.getByPlaceholder(/password/i)).toBeVisible();
    await expect(freshPage.getByRole('button', { name: /^login$/i })).toBeVisible();
    await expect(freshPage.getByRole('button', { name: /forgot password/i })).toBeVisible();
    await expect(freshPage.getByRole('link', { name: /create an account/i })).toBeVisible();
  });

  test('TC-AUTH-LOGIN-02: valid admin credentials → /admin/dashboard', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(/\/admin\/dashboard/, { timeout: 30_000 });
    await expect(freshPage).toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-03: empty form submission stays on login', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(1500);
    await expect(freshPage).not.toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-04: missing password is rejected', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(1500);
    await expect(freshPage).not.toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-05: missing email is rejected', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(1500);
    await expect(freshPage).not.toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-06: invalid password rejected', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill('wrong-password-x');
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(2500);
    await expect(freshPage).not.toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-07: unknown user rejected', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill('nobody-no-such@example.com');
    await freshPage.getByPlaceholder(/password/i).fill('whatever123');
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForTimeout(2500);
    await expect(freshPage).not.toHaveURL(/\/admin\/dashboard/);
  });

  test('TC-AUTH-LOGIN-08: forgot password button is reachable', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByRole('button', { name: /forgot password/i }).click();
    await freshPage.waitForTimeout(2000);
    expect(freshPage.url()).not.toEqual('about:blank');
  });

  test('TC-AUTH-LOGIN-09: signup link → /signup', async ({ freshPage }) => {
    await freshPage.goto('/');
    await freshPage.getByRole('link', { name: /create an account/i }).click();
    await expect(freshPage).toHaveURL(/\/signup/);
  });

  test('TC-AUTH-LOGIN-10: password input is masked (type=password)', async ({ freshPage }) => {
    await freshPage.goto('/');
    const pwd = freshPage.getByPlaceholder(/password/i);
    await expect(pwd).toHaveAttribute('type', 'password');
  });

  test('TC-AUTH-LOGIN-11: response time for valid login under 8s', async ({ freshPage }) => {
    await freshPage.goto('/');
    const start = Date.now();
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(/\/admin\/dashboard/, { timeout: 15_000 });
    const elapsed = Date.now() - start;
    expect.soft(elapsed, `login took ${elapsed}ms`).toBeLessThan(8_000);
  });
});
