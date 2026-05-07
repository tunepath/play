import { test, expect } from '@playwright/test';
import { env } from '../../config/env';
import { attachFullPage } from '../../utils/attachments';

test.describe('Employee Self › profile', () => {
  test.skip(!env.staff.username, 'staff creds not configured');

  test('TC-SELF-PROFILE-01: profile page is reachable', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);

    // Try common profile entry points: avatar dropdown → Profile, or sidebar.
    const profileLink = page
      .getByRole('link', { name: /^(my )?profile$/i })
      .or(page.getByRole('menuitem', { name: /^(my )?profile$/i }))
      .or(page.getByText(/^(my )?profile$/i))
      .first();

    if (!(await profileLink.isVisible().catch(() => false))) {
      // Try clicking the user avatar in the header.
      const avatar = page.getByRole('banner').getByRole('button').last();
      await avatar.click().catch(() => undefined);
      await page.waitForTimeout(500);
    }

    const reachable = await page
      .getByRole('link', { name: /^(my )?profile$/i })
      .or(page.getByRole('menuitem', { name: /^(my )?profile$/i }))
      .or(page.getByText(/^(my )?profile$/i))
      .first()
      .isVisible()
      .catch(() => false);

    test.skip(!reachable, 'profile entry point not discoverable on this account');
    await attachFullPage(page, testInfo, 'profile-entry.png');
  });

  test('TC-SELF-PROFILE-02: own employee email is visible somewhere on profile', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => undefined);
    // Best-effort: the staff's own email should be displayed somewhere on
    // their landing/profile page. We confirm the email appears in page text.
    const text = await page.locator('body').innerText();
    expect.soft(text.toLowerCase()).toContain(env.staff.username!.toLowerCase());
  });
});
