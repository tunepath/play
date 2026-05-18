import { test } from '../../fixtures/auth.fixture';
import { Routes } from '../../config/routes';
import { AddCandidatePage } from '../../pages/AddCandidatePage';
import { attachFullPage, attachJson } from '../../utils/attachments';
import * as fs from 'fs';
import * as path from 'path';

/**
 * One-off DOM probe: open the Add Candidate wizard and dump the HTML around
 * the Job Opening field, then try every plausible click strategy and report
 * which (if any) actually opens the dropdown.
 *
 * Delete this file once the dropdown locator is stable.
 */

test('debug: dump Job Opening dropdown DOM', async ({ adminPage }, testInfo) => {
  await adminPage.goto(Routes.candidates);
  await adminPage.waitForLoadState('networkidle').catch(() => undefined);
  const wizard = new AddCandidatePage(adminPage);
  await wizard.addButton.click();
  await adminPage.waitForTimeout(2000);
  await attachFullPage(adminPage, testInfo, 'debug-modal-open.png');

  // Dump the HTML of the form-item containing "Job Opening"
  const snapshot = await wizard.modal.evaluate((root) => {
    const labels = Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
      (el) => /^[\s\*]*Job Opening\s*$/.test((el.textContent ?? '').trim()),
    );
    const out: Array<{ tag: string; classes: string; html: string }> = [];
    for (const lbl of labels.slice(0, 3)) {
      const container = lbl.closest('[class*=form-item i]') ?? lbl.parentElement;
      if (!container) continue;
      out.push({
        tag: container.tagName,
        classes: container.className,
        html: container.outerHTML.slice(0, 2000),
      });
    }
    // Also dump all elements with class containing "select" inside the modal
    const selects = Array.from(root.querySelectorAll<HTMLElement>('[class*=select i]'))
      .slice(0, 10)
      .map((el) => ({
        tag: el.tagName,
        classes: el.className,
        role: el.getAttribute('role'),
        text: (el.textContent ?? '').slice(0, 100),
      }));
    return { jobOpeningContainers: out, allSelectElements: selects };
  });

  await attachJson(testInfo, 'dom-probe.json', snapshot);
  const debugDir = path.resolve(__dirname, '..', '..', '_debug');
  fs.mkdirSync(debugDir, { recursive: true });
  fs.writeFileSync(
    path.join(debugDir, 'dom-probe.json'),
    JSON.stringify(snapshot, null, 2),
  );

  // Try clicking and see if anything opens
  await wizard.jobOpeningSelect.click({ force: true }).catch(() => undefined);
  await adminPage.waitForTimeout(1200);
  const optionCount = await adminPage.getByRole('option').count();
  const visibleOptionCount = await adminPage.locator('[role=option]:visible').count();
  const anyDropdownVisible = await adminPage
    .locator('[class*=dropdown i]:visible, [class*=popup i]:visible, [class*=menu i]:visible')
    .count();
  const afterClick = { optionCount, visibleOptionCount, anyDropdownVisible };
  await attachJson(testInfo, 'after-click.json', afterClick);
  fs.writeFileSync(
    path.join(debugDir, 'after-click.json'),
    JSON.stringify(afterClick, null, 2),
  );
  // Also dump the post-click HTML of any popup elements
  const popupHtml = await adminPage.evaluate(() => {
    const popups = Array.from(
      document.querySelectorAll('[class*=dropdown i], [class*=popup i], [class*=menu i], [role=listbox]'),
    ) as HTMLElement[];
    return popups.slice(0, 5).map((p) => ({
      tag: p.tagName,
      classes: p.className,
      role: p.getAttribute('role'),
      visible: p.offsetParent !== null,
      html: p.outerHTML.slice(0, 1500),
    }));
  });
  fs.writeFileSync(
    path.join(debugDir, 'popups.json'),
    JSON.stringify(popupHtml, null, 2),
  );
  await attachFullPage(adminPage, testInfo, 'debug-after-click.png');
});
