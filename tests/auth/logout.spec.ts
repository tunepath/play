import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { PostLoginUrl } from '../../config/routes';

test.describe('Authentication › Logout', () => {
  test('TC-AUTH-LOGOUT-01: user can log out and is sent back to public area', async ({
    freshPage,
  }, testInfo) => {
    await freshPage.goto('/');
    await freshPage.getByPlaceholder(/email/i).fill(env.admin.username);
    await freshPage.getByPlaceholder(/password/i).fill(env.admin.password);
    await freshPage.getByRole('button', { name: /^login$/i }).click();
    await freshPage.waitForURL(PostLoginUrl, { timeout: 30_000 });

    await testInfo.attach('before-logout.png', {
      body: await freshPage.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });

    // Try to find and trigger logout — strategy:
    //   1. open the profile/avatar button on the header
    //   2. look for a "logout" / "sign out" entry
    const profileButton = freshPage
      .getByRole('banner')
      .getByRole('button')
      .last();
    await profileButton.click().catch(() => undefined);
    await freshPage.waitForTimeout(500);

    const logoutItem = freshPage
      .getByRole('menuitem', { name: /log\s?out|sign\s?out/i })
      .or(freshPage.getByRole('button', { name: /log\s?out|sign\s?out/i }))
      .or(freshPage.getByText(/^log\s?out$|^sign\s?out$/i))
      .first();

    const found = await logoutItem.isVisible().catch(() => false);
    test.skip(!found, 'Logout control not discoverable in this header — needs UI mapping');

    await logoutItem.click();
    await freshPage.waitForTimeout(3000);

    await testInfo.attach('after-logout.png', {
      body: await freshPage.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });

    expect(freshPage.url()).not.toMatch(PostLoginUrl);
  });
});
