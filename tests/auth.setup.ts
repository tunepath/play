import { test as setup, expect } from '@playwright/test';
import { env } from '../config/env';
import { PostLoginUrl } from '../config/routes';

setup('authenticate as admin', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle').catch(() => undefined);

  await page.getByPlaceholder(/email/i).fill(env.admin.username);
  await page.getByPlaceholder(/password/i).fill(env.admin.password);
  await page.getByRole('button', { name: /^login$/i }).click();

  try {
    await page.waitForURL(PostLoginUrl, { timeout: 30_000 });
  } catch (err) {
    // The whole admin suite gates on this setup, so a bare timeout is
    // unhelpful. Capture the actual landing URL + screenshot before failing.
    await testInfo.attach('post-login-url.txt', {
      body: page.url(),
      contentType: 'text/plain',
    });
    await testInfo.attach('post-login-failure.png', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
    throw err;
  }
  await expect(page).toHaveURL(PostLoginUrl);

  await page.context().storageState({ path: env.storageStatePath });
});
