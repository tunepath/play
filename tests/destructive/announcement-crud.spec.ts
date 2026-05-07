import { test, expect } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { env } from '../../config/env';
import { fakeAnnouncement } from '../../test-data/generators';

test.describe.serial('Destructive › Announcement CRUD', () => {
  test.skip(!env.flags.destructive, 'set DESTRUCTIVE_TESTS=1 to enable');

  const ann = fakeAnnouncement();

  test('TC-DESTR-ANN-01: create announcement', async ({ adminPage }) => {
    await adminPage.goto(Routes.announcements);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const addBtn = adminPage
      .getByRole('button', { name: /add|create|new\s+announcement/i })
      .first();
    await addBtn.click();

    await adminPage.getByPlaceholder(/title/i).first().fill(ann.title);
    await adminPage.getByPlaceholder(/body|description|message/i).first().fill(ann.body);
    await adminPage.getByRole('button', { name: /save|submit|publish/i }).first().click();
    await adminPage.waitForTimeout(2500);
  });

  test('TC-DESTR-ANN-02: created announcement appears in list', async ({ adminPage }) => {
    await adminPage.goto(Routes.announcements);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    await expect(adminPage.getByText(ann.title).first()).toBeVisible();
  });

  test('TC-DESTR-ANN-03: delete created announcement', async ({ adminPage }) => {
    await adminPage.goto(Routes.announcements);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);
    const row = adminPage.getByText(ann.title).first();
    await row.click();
    const deleteBtn = adminPage.getByRole('button', { name: /delete|remove|archive/i }).first();
    await deleteBtn.click();
    const confirm = adminPage.getByRole('button', { name: /^(yes|confirm|delete|ok)$/i }).first();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await adminPage.waitForTimeout(2500);
  });
});
