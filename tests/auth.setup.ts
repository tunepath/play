import { test as setup, expect } from '@playwright/test';
import { env } from '../config/env';

setup('authenticate as admin', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle').catch(() => undefined);

  await page.getByPlaceholder(/email/i).fill(env.admin.username);
  await page.getByPlaceholder(/password/i).fill(env.admin.password);
  await page.getByRole('button', { name: /^login$/i }).click();

  await page.waitForURL(/\/admin\/dashboard/, { timeout: 30_000 });
  await expect(page).toHaveURL(/\/admin\/dashboard/);

  await page.context().storageState({ path: env.storageStatePath });
});
