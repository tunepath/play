import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { PostLoginUrl } from '../../config/routes';
import { attachFullPage, attachJson } from '../../utils/attachments';

/**
 * One-off verification of bug claims from the "Playwright automation status"
 * email (2026-05-12). Runs under auth-flows project (no shared state), does
 * a fresh login, then performs read-only observations only — no submits,
 * no destructive writes. Each finding is attached so we have evidence.
 *
 * Routes used here were discovered via tests/auth/submenu-discovery.spec.ts
 * against the live admin account.
 */

function log(
  testInfo: import('@playwright/test').TestInfo,
  ann: { type: string; description: string },
) {
  testInfo.annotations.push(ann);
  // eslint-disable-next-line no-console
  console.log(`[FINDING] ${testInfo.title} :: ${ann.description}`);
}

async function loginFresh(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByPlaceholder(/email/i).fill(env.admin.username);
  await page.getByPlaceholder(/password/i).fill(env.admin.password);
  await page.getByRole('button', { name: /^login$/i }).click();
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(2500);
}

test.describe('Email-claims verification (read-only)', () => {
  test('VERIFY-01: post-login URL is some dashboard variant — record which', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    const url = freshPage.url();
    const variant = /\/admin\/dashboard/.test(url)
      ? '/admin/dashboard'
      : /\/dashboard/.test(url)
        ? '/dashboard (no /admin prefix)'
        : 'NEITHER';
    await attachJson(testInfo, 'post-login-url.json', { url, variant });
    await attachFullPage(freshPage, testInfo, 'post-login.png');
    log(testInfo, {
      type: 'finding',
      description: `Post-login landing URL: "${url}" — matched variant: ${variant}`,
    });
    expect(url, 'post-login URL must be a dashboard route').toMatch(PostLoginUrl);
  });

  test('VERIFY-02: dashboard shows "Error loading dashboard data" banner on initial render', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    const text1 = await freshPage.locator('body').innerText().catch(() => '');
    await freshPage.waitForTimeout(3000);
    const text2 = await freshPage.locator('body').innerText().catch(() => '');
    const phrase = /error\s+loading\s+dashboard\s+data/i;
    const found = phrase.test(text1) || phrase.test(text2);
    await attachJson(testInfo, 'error-banner-search.json', {
      foundInInitial: phrase.test(text1),
      foundLater: phrase.test(text2),
      sampleInitial: text1.slice(0, 600),
    });
    log(testInfo, {
      type: 'finding',
      description: found
        ? 'Email claim CONFIRMED: "Error loading dashboard data" banner observed on initial render'
        : 'Email claim NOT REPRODUCED — no such banner found',
    });
    expect.soft(found, 'banner phrase present').toBeTruthy();
  });

  test('VERIFY-03: sidebar "Dashboard" link href vs actual landing URL', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    const landed = freshPage.url();
    const sidebarLink = freshPage.getByRole('link', { name: /^Dashboard$/i }).first();
    const visible = await sidebarLink.isVisible().catch(() => false);
    if (!visible) {
      test.skip(true, 'Dashboard sidebar link not located');
      return;
    }
    const href = await sidebarLink.getAttribute('href');
    await attachJson(testInfo, 'sidebar-href.json', { landed, sidebarHref: href });
    await sidebarLink.click();
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(1500);
    const afterClick = freshPage.url();
    await attachJson(testInfo, 'sidebar-click-result.json', { afterClick });
    if (href && /\/admin\/dashboard/.test(href) && !/\/admin\/dashboard/.test(landed)) {
      log(testInfo, {
        type: 'finding',
        description: `Email claim CONFIRMED: sidebar Dashboard link href="${href}" but post-login landing was "${landed}"`,
      });
    } else if (href) {
      log(testInfo, {
        type: 'finding',
        description: `Sidebar Dashboard link href="${href}"; landed="${landed}"; after click="${afterClick}"`,
      });
    }
  });

  test('VERIFY-04: Add Candidate wizard step count — 3 vs 4', async ({ freshPage }, testInfo) => {
    await loginFresh(freshPage);
    await freshPage.goto('/candidates'); // discovered route
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'candidates-page.png');

    const addBtn = freshPage
      .getByRole('button', {
        name: /add\s+candidate|new\s+candidate|create\s+candidate|add\s+new|^\+\s*add|^add$/i,
      })
      .or(freshPage.getByRole('link', { name: /add\s+candidate|add\s+new|^add$/i }))
      .first();
    if (!(await addBtn.isVisible().catch(() => false))) {
      log(testInfo, {
        type: 'finding',
        description: 'VERIFY-04 INCONCLUSIVE: no Add Candidate trigger found on /candidates',
      });
      test.skip(true, 'Add Candidate button not found');
      return;
    }
    await addBtn.click();
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'add-candidate-wizard-open.png');

    const stepInfo = await freshPage.evaluate(() => {
      const allElements = Array.from(document.querySelectorAll('*')) as HTMLElement[];
      const stepLike = allElements.filter(
        (el) =>
          el.offsetParent !== null &&
          /step|wizard|stepper/i.test(`${el.className} ${el.getAttribute('role') ?? ''}`),
      );
      return stepLike
        .map((el) => (el.innerText ?? '').trim())
        .filter((t) => t.length > 0 && t.length < 200)
        .slice(0, 15);
    });
    await attachJson(testInfo, 'wizard-step-text.json', { stepInfo });

    const expected = ['Personal', 'Education', 'Experience', 'Review', 'Documents'];
    const seen = expected.filter((label) =>
      stepInfo.some((t) => new RegExp(`\\b${label}\\b`, 'i').test(t)),
    );
    log(testInfo, {
      type: 'finding',
      description: `Add Candidate wizard step labels detected (of expected 4-step): [${seen.join(', ')}] (count=${seen.length}). Step texts (first 5): ${stepInfo.slice(0, 5).map((s) => s.replace(/\s+/g, ' ').slice(0, 80)).join(' | ')}`,
    });
    expect.soft(seen.length, `expected 3 or 4 wizard steps, found ${seen.length}`).toBeGreaterThanOrEqual(2);
  });

  test('VERIFY-05: Add Staff form — custom-field hygiene ("alternate ph num *" + orphan "test")', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    await freshPage.goto('/staff'); // discovered route
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'staff-overview.png');

    const addStaff = freshPage
      .getByRole('button', { name: /add\s+(staff|employee|new)|^\+\s*add|^add$/i })
      .or(freshPage.getByRole('link', { name: /add\s+(staff|employee|new)|^add$/i }))
      .first();
    if (!(await addStaff.isVisible().catch(() => false))) {
      log(testInfo, { type: 'finding', description: 'VERIFY-05 INCONCLUSIVE: Add Staff button not found' });
      test.skip(true, 'Add Staff button not found');
      return;
    }
    await addStaff.click();
    await freshPage.waitForTimeout(3000);
    await attachFullPage(freshPage, testInfo, 'add-staff-form.png');

    const labels = await freshPage.evaluate(() => {
      const out: string[] = [];
      document.querySelectorAll('label').forEach((l) => {
        const t = ((l as HTMLLabelElement).innerText ?? '').trim();
        if (t) out.push(t);
      });
      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((i) => {
        const p = i.getAttribute('placeholder');
        if (p) out.push('[placeholder] ' + p);
      });
      return out;
    });
    await attachJson(testInfo, 'add-staff-labels.json', labels);

    const typoMatch = labels.some((l) => /alternate\s+ph\s+num/i.test(l));
    const orphanTest = labels.some(
      (l) => /^\s*test\s*\*?\s*$/i.test(l) || /^\[placeholder\]\s+test\s*$/i.test(l),
    );
    log(testInfo, {
      type: 'finding',
      description: `Add Staff: typo "alternate ph num" present=${typoMatch}; orphan "test" field present=${orphanTest}. Captured ${labels.length} labels.`,
    });
    expect.soft(
      typoMatch || orphanTest,
      'expected at least one of the email-claimed hygiene issues',
    ).toBeTruthy();
  });

  test('VERIFY-06: Job Opening form — does it accept negative salary / 0 positions?', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    await freshPage.goto('/job-openings'); // discovered route
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'job-opening-list.png');

    // Discovered via add-button-probe.spec.ts: the literal label is "Add Job"
    const addBtn = freshPage.getByRole('button', { name: /^add\s+job$/i }).first();
    if (!(await addBtn.isVisible().catch(() => false))) {
      log(testInfo, { type: 'finding', description: 'VERIFY-06 INCONCLUSIVE: "Add Job" button not found' });
      test.skip(true, '"Add Job" button not found');
      return;
    }
    await addBtn.click();
    await freshPage.waitForTimeout(2500);
    await attachFullPage(freshPage, testInfo, 'add-job-opening.png');

    const constraints = await freshPage.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input')) as HTMLInputElement[];
      return inputs
        .filter((i) => i.offsetParent !== null)
        .map((i) => ({
          name: i.name,
          placeholder: i.placeholder,
          type: i.type,
          min: i.getAttribute('min'),
          max: i.getAttribute('max'),
          required: i.required,
          ariaLabel: i.getAttribute('aria-label'),
        }))
        .filter((row) =>
          /salary|position|opening|count|number|vacanc/i.test(
            `${row.name} ${row.placeholder} ${row.ariaLabel}`,
          ),
        );
    });
    await attachJson(testInfo, 'job-opening-numeric-inputs.json', constraints);

    const salaryField = constraints.find((c) =>
      /salary|ctc|compensation/i.test(`${c.name} ${c.placeholder} ${c.ariaLabel}`),
    );
    const positionsField = constraints.find((c) =>
      /position|opening|vacanc/i.test(`${c.name} ${c.placeholder} ${c.ariaLabel}`),
    );

    if (!salaryField && !positionsField) {
      log(testInfo, {
        type: 'finding',
        description: `VERIFY-06 INCONCLUSIVE: no salary/positions inputs detected. Inputs scanned: ${constraints.length}`,
      });
    }
    if (salaryField) {
      const allowsNeg = !salaryField.min || Number(salaryField.min) < 0;
      log(testInfo, {
        type: 'finding',
        description: `Job Opening salary field name="${salaryField.name}" placeholder="${salaryField.placeholder}" type="${salaryField.type}" min=${salaryField.min ?? '(unset)'} — UI-level ${allowsNeg ? 'ALLOWS' : 'BLOCKS'} negative input`,
      });
    }
    if (positionsField) {
      const allowsZero = !positionsField.min || Number(positionsField.min) < 1;
      log(testInfo, {
        type: 'finding',
        description: `Job Opening positions field name="${positionsField.name}" placeholder="${positionsField.placeholder}" type="${positionsField.type}" min=${positionsField.min ?? '(unset)'} — UI-level ${allowsZero ? 'ALLOWS' : 'BLOCKS'} zero/negative input`,
      });
    }
  });

  test('VERIFY-07: Review Cycle date picker — is it button-only (no free-text input)?', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    await freshPage.goto('/performance/cycles'); // discovered route
    await freshPage.waitForLoadState('networkidle').catch(() => undefined);
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'review-cycle-list.png');

    // Discovered via add-button-probe.spec.ts: literal label is "Create Cycle"
    const addBtn = freshPage.getByRole('button', { name: /^create\s+cycle$/i }).first();
    if (!(await addBtn.isVisible().catch(() => false))) {
      log(testInfo, {
        type: 'finding',
        description: 'VERIFY-07 INCONCLUSIVE: "Create Cycle" button not found',
      });
      test.skip(true, '"Create Cycle" button not found');
      return;
    }
    await addBtn.click();
    await freshPage.waitForTimeout(2000);
    await attachFullPage(freshPage, testInfo, 'review-cycle-modal.png');

    const dateState = await freshPage.evaluate(() => {
      const visible = (el: HTMLElement) => el.offsetParent !== null;
      const dateInputs = (Array.from(
        document.querySelectorAll('input[type=date], input[type=datetime-local]'),
      ) as HTMLInputElement[]).filter(visible);
      const calendarButtons = (Array.from(
        document.querySelectorAll(
          'button[class*=calendar i], button[class*=date i], button[aria-label*=date i], button[aria-label*=calendar i]',
        ),
      ) as HTMLElement[]).filter(visible);
      // Also count text inputs in the modal that hint at date entry
      const textDateInputs = (Array.from(document.querySelectorAll('input[type=text]')) as HTMLInputElement[])
        .filter(visible)
        .filter((i) => /date|cycle|start|end|from|to/i.test(`${i.name} ${i.placeholder} ${i.getAttribute('aria-label') ?? ''}`));
      return {
        nativeDateInputs: dateInputs.length,
        calendarButtons: calendarButtons.length,
        textDateInputs: textDateInputs.length,
      };
    });
    await attachJson(testInfo, 'review-cycle-date-controls.json', dateState);
    const buttonOnly = dateState.nativeDateInputs === 0 && (dateState.calendarButtons > 0 || dateState.textDateInputs === 0);
    log(testInfo, {
      type: 'finding',
      description: `Review Cycle modal: native date inputs=${dateState.nativeDateInputs}, calendar buttons=${dateState.calendarButtons}, text-date inputs=${dateState.textDateInputs}. Email claim "button-only / no free-text" => ${buttonOnly ? 'LIKELY CONFIRMED' : 'NOT REPRODUCED'}`,
    });
  });

  test('VERIFY-08: Holiday Template module is NOT visible anywhere in sidebar', async ({
    freshPage,
  }, testInfo) => {
    await loginFresh(freshPage);
    // Expand every parent and search for "Holiday Template"
    const parents = ['Interview', 'Staff', 'Performance', 'LMS', 'Settings', 'HRMS Geo', 'Asset Management'];
    let found = false;
    for (const p of parents) {
      const item = freshPage.getByText(new RegExp(`^${p}$`, 'i')).first();
      if (!(await item.isVisible().catch(() => false))) continue;
      await item.click().catch(() => undefined);
      await freshPage.waitForTimeout(700);
      const visible = await freshPage
        .getByRole('link', { name: /holiday\s+template/i })
        .first()
        .isVisible()
        .catch(() => false);
      if (visible) {
        found = true;
        break;
      }
      // collapse
      await item.click().catch(() => undefined);
      await freshPage.waitForTimeout(300);
    }
    log(testInfo, {
      type: 'finding',
      description: found
        ? 'Holiday Template link IS present in sidebar — email claim NOT reproduced'
        : 'Holiday Template link NOT FOUND in any sidebar submenu — email claim CONFIRMED',
    });
    expect.soft(found, 'Holiday Template visible?').toBeFalsy();
  });
});
