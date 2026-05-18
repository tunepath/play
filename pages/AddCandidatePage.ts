import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes } from '../config/routes';

/**
 * Add Candidate wizard (modal opened from /candidates). The wizard has four
 * steps: Personal Details, Education, Experience, Review & Submit. This POM
 * provides the locators and small, composable interactions; tests assemble
 * scenarios from them.
 */
export class AddCandidatePage extends BasePage {
  readonly addButton: Locator;
  readonly modal: Locator;
  readonly title: Locator;
  readonly closeButton: Locator;
  readonly manualAddTab: Locator;
  readonly shareLinkTab: Locator;

  readonly stepLabels = [
    'Personal Details',
    'Education',
    'Experience',
    'Review & Submit',
  ] as const;

  // Personal Details fields
  readonly uploadResumeBtn: Locator;
  readonly resumeInput: Locator;
  readonly jobOpeningSelect: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly primarySkill: Locator;
  readonly countryCode: Locator;
  readonly mobile: Locator;
  readonly altMobile: Locator;
  readonly dob: Locator;

  // Navigation
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly submitButton: Locator;

  // Step 2 — Education
  readonly addEducationButton: Locator;

  // Step 3 — Work Experience
  readonly totalYearsInput: Locator;
  readonly addCourseButton: Locator;
  readonly addInternshipButton: Locator;

  // Post-submission
  readonly successIndicator: Locator;

  constructor(page: Page) {
    super(page);
    // Accessible name is "+ Add Candidate" (icon glyph is part of the name),
    // so anchors would miss it. Match anywhere in the name.
    this.addButton = page
      .getByRole('button', { name: /add\s+candidate/i })
      .or(page.getByRole('link', { name: /add\s+candidate/i }))
      .first();

    this.modal = page.getByRole('dialog').first();
    this.title = this.modal.getByText(/^Add Candidate$/i).first();
    this.closeButton = this.modal
      .getByRole('button', { name: /close|×|✕/i })
      .or(this.modal.locator('button[aria-label*=close i]'))
      .first();

    this.manualAddTab = this.modal.getByText(/Manual Add/i).first();
    this.shareLinkTab = this.modal.getByText(/Share Candidate Form Link/i).first();

    // The Upload Resume button triggers a hidden <input type=file>. We address
    // both so tests can either click the button or set files directly.
    this.uploadResumeBtn = this.modal.getByRole('button', { name: /upload\s+resume/i });
    this.resumeInput = this.modal.locator('input[type=file]').first();

    // The Job Opening control is a custom dropdown — locate it by the
    // placeholder text "Select a job opening" since the label sits above the
    // input rather than wrapping it.
    this.jobOpeningSelect = this.modal
      .locator(
        ':is([role=combobox], .ant-select, [class*=select i]):has-text("Select a job opening")',
      )
      .or(this.modal.getByText(/^Select a job opening$/i))
      .first();

    this.firstName = this.modal.getByLabel(/First Name/i).first();
    this.lastName = this.modal.getByLabel(/Last Name/i).first();
    this.email = this.modal.getByLabel(/Email Address/i).first();
    this.primarySkill = this.modal.getByLabel(/Primary Skill/i).first();
    this.countryCode = this.modal.getByLabel(/Country Code/i).first();
    this.mobile = this.modal.getByLabel(/^Mobile Number$/i).first();
    this.altMobile = this.modal.getByLabel(/Alternative Mobile Number/i).first();
    this.dob = this.modal.getByLabel(/Date of Birth/i).first();

    this.nextButton = this.modal.getByRole('button', { name: /^next$/i });
    this.backButton = this.modal.getByRole('button', { name: /^back|^previous$/i });
    // Final step button can read "Submit", "Submit Application", "Save",
    // "Create Candidate" — match all common variants.
    this.submitButton = this.modal.getByRole('button', {
      name: /submit(\s+application)?|^save$|create\s+candidate/i,
    });

    // Step 2 — Education
    this.addEducationButton = this.modal.getByRole('button', {
      name: /add\s+education/i,
    });

    // Step 3 — Work Experience (the actual schema is: total years input +
    // optional courses + optional internships, NOT a generic "Add Experience"
    // entry as the wizard's "Experience" step name might suggest)
    this.totalYearsInput = this.modal
      .getByLabel(/total\s+years\s+of\s+experience/i)
      .or(this.modal.getByPlaceholder(/0\s+for\s+freshers/i))
      .first();
    this.addCourseButton = this.modal.getByRole('button', { name: /add\s+course/i });
    this.addInternshipButton = this.modal.getByRole('button', {
      name: /add\s+internship/i,
    });

    // Post-submission success indicator (toast / banner / inline message)
    this.successIndicator = page
      .getByText(/candidate (added|created|saved)|successfully (added|created|submitted)|application (submitted|received)/i)
      .first();
  }

  get url(): string {
    return Routes.candidates;
  }

  async openWizard(): Promise<void> {
    await this.goto();
    await expect(this.addButton, 'Add Candidate trigger must be visible').toBeVisible({
      timeout: 15_000,
    });
    await this.addButton.click();
    await expect(this.modal, 'modal should open after clicking Add Candidate').toBeVisible({
      timeout: 10_000,
    });
  }

  /**
   * Fill Personal Details fields. Pass `null` for any field you want to leave
   * blank (useful for required-field rejection tests).
   */
  async fillPersonalDetails(values: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    primarySkill?: string | null;
    mobile?: string | null;
    altMobile?: string | null;
  }): Promise<void> {
    if (values.firstName) await this.firstName.fill(values.firstName);
    if (values.lastName) await this.lastName.fill(values.lastName);
    if (values.email) await this.email.fill(values.email);
    if (values.primarySkill) await this.primarySkill.fill(values.primarySkill);
    if (values.mobile) await this.mobile.fill(values.mobile);
    if (values.altMobile) await this.altMobile.fill(values.altMobile);
  }

  /**
   * Synthesize a tiny valid-looking PDF and attach it as the resume.
   * Waits for the upload to settle — the file's name appears under the
   * button and the button label changes from "Upload Resume" to
   * "Replace Resume" once the form has accepted the file. Without this
   * wait, the next interaction (job opening dropdown click) races the
   * upload's onChange handler and the click is silently dropped.
   */
  async attachStubResume(filename = 'qa-stub.pdf'): Promise<void> {
    const buffer = Buffer.from(
      '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF',
      'utf-8',
    );
    await this.resumeInput.setInputFiles({
      name: filename,
      mimeType: 'application/pdf',
      buffer,
    });
    // Settle: prefer the changed-button signal, fall back to the filename text.
    await this.modal
      .getByRole('button', { name: /replace\s+resume/i })
      .first()
      .waitFor({ state: 'visible', timeout: 8_000 })
      .catch(async () => {
        await this.modal
          .getByText(filename)
          .first()
          .waitFor({ state: 'visible', timeout: 4_000 })
          .catch(() => undefined);
      });
    await this.page.waitForTimeout(400);
  }

  /**
   * Read which step is currently active. The stepper marks earlier steps as
   * "complete" / "done" and the current step as "active" / "current" — so a
   * naive first-match approach returns 0 forever. We instead score every
   * label and return:
   *   - the index of a truly-active (current, but not completed) match, if any
   *   - else the index just after the highest "completed" match
   *   - else -1
   */
  async activeStepIndex(): Promise<number> {
    return await this.modal.evaluate((root, labels) => {
      const ACTIVE = /\b(active|current|selected|processing|in-?progress)\b/;
      const COMPLETED = /\b(complete|completed|done|finish|finished|success)\b/;

      const score = (el: Element): 'active' | 'completed' | null => {
        const cls = (el.getAttribute('class') ?? '').toLowerCase();
        const aria = el.getAttribute('aria-current') ?? '';
        if (aria === 'step' || aria === 'true') return 'active';
        const isComplete = COMPLETED.test(cls);
        const isActive = ACTIVE.test(cls);
        if (isActive && !isComplete) return 'active';
        if (isComplete) return 'completed';
        return null;
      };

      const activeIdxs: number[] = [];
      const completedIdxs: number[] = [];
      for (let i = 0; i < labels.length; i++) {
        const label = labels[i];
        const nodes = Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
          (n) => (n.textContent ?? '').trim() === label,
        );
        let bestForThisLabel: 'active' | 'completed' | null = null;
        for (const n of nodes) {
          let cur: Element | null = n;
          for (let depth = 0; depth < 5 && cur; depth++) {
            const s = score(cur);
            if (s === 'active') {
              bestForThisLabel = 'active';
              break;
            }
            if (s === 'completed' && bestForThisLabel === null) {
              bestForThisLabel = 'completed';
            }
            cur = cur.parentElement;
          }
          if (bestForThisLabel === 'active') break;
        }
        if (bestForThisLabel === 'active') activeIdxs.push(i);
        else if (bestForThisLabel === 'completed') completedIdxs.push(i);
      }

      if (activeIdxs.length) return Math.max(...activeIdxs);
      if (completedIdxs.length) {
        const next = Math.max(...completedIdxs) + 1;
        return next < labels.length ? next : labels.length - 1;
      }
      return -1;
    }, [...this.stepLabels]);
  }

  async stepLabelsVisible(): Promise<string[]> {
    const visible: string[] = [];
    for (const label of this.stepLabels) {
      const ok = await this.modal
        .getByText(new RegExp(`^${label.replace(/&/g, '\\&')}$`, 'i'))
        .first()
        .isVisible()
        .catch(() => false);
      if (ok) visible.push(label);
    }
    return visible;
  }

  async close(): Promise<void> {
    await this.closeButton.click().catch(() => undefined);
    await this.page.waitForTimeout(300);
  }

  /**
   * Open the Job Opening dropdown and select the first available option.
   *
   * The app uses Ant Design — the dropdown opens in a portal under
   * `.ant-select-dropdown`, and the *visible* options are
   * `.ant-select-item-option` (NO role=option, those are hidden a11y
   * helpers). The list is fetched from the API on first open, hence the
   * generous waitFor.
   */
  async selectFirstJobOpening(): Promise<string | null> {
    const visibleOption = this.page
      .locator('.ant-select-dropdown:visible .ant-select-item-option')
      .first();

    // Try the Playwright force-click on the .ant-select wrapper. The visible
    // option locator polls implicitly via waitFor.
    await this.jobOpeningSelect.click({ force: true }).catch(() => undefined);
    try {
      await visibleOption.waitFor({ state: 'visible', timeout: 7_000 });
    } catch {
      // Fallback: dispatch click directly on the form item's .ant-select.
      await this.modal
        .evaluate(() => {
          const label = document.querySelector('label[for=jobOpeningId]');
          const formItem = label?.closest('.ant-form-item');
          const select = formItem?.querySelector<HTMLElement>('.ant-select');
          select?.click();
        })
        .catch(() => undefined);
      try {
        await visibleOption.waitFor({ state: 'visible', timeout: 5_000 });
      } catch {
        return null;
      }
    }

    const text = (await visibleOption.innerText().catch(() => '')) || null;
    await visibleOption.click();
    await this.page.waitForTimeout(500);
    return text;
  }

  /**
   * Wait until the step with the given label is the active one. Uses
   * `activeStepIndex()` polling — useful right after clicking Next/Previous.
   */
  async waitForStep(label: typeof this.stepLabels[number], timeoutMs = 8_000): Promise<void> {
    const targetIdx = this.stepLabels.indexOf(label);
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const idx = await this.activeStepIndex();
      if (idx === targetIdx) return;
      await this.page.waitForTimeout(300);
    }
    throw new Error(
      `Timed out waiting for step "${label}" (idx ${targetIdx}) to become active`,
    );
  }

  /** Click Next and wait briefly for the step transition. */
  async clickNext(): Promise<void> {
    await this.nextButton.click();
    await this.page.waitForTimeout(500);
  }

  /** Click Previous (Back) and wait briefly for the step transition. */
  async clickPrevious(): Promise<void> {
    await this.backButton.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Probe the modal for visible input/select/textarea fields and return a
   * snapshot of their labels and types. Used by tests that need to discover
   * what fields exist on a step without hard-coding labels.
   */
  async snapshotVisibleFields(): Promise<
    Array<{ label: string; tag: string; type: string; placeholder: string }>
  > {
    return await this.modal.evaluate((root) => {
      const visible = (el: HTMLElement) =>
        !!el.offsetParent && el.offsetWidth > 0 && el.offsetHeight > 0;
      const controls = Array.from(
        root.querySelectorAll<HTMLElement>('input, select, textarea'),
      ).filter(visible);

      const labelFor = (el: HTMLElement): string => {
        const id = el.id;
        if (id) {
          const lbl = document.querySelector(`label[for="${id}"]`);
          if (lbl) return (lbl.textContent ?? '').trim();
        }
        const aria = el.getAttribute('aria-label');
        if (aria) return aria.trim();
        const labelledby = el.getAttribute('aria-labelledby');
        if (labelledby) {
          const node = document.getElementById(labelledby);
          if (node) return (node.textContent ?? '').trim();
        }
        const parentLabel = el.closest('label');
        if (parentLabel) return (parentLabel.textContent ?? '').trim();
        // Last resort: find a sibling label-like element above the field
        const container = el.closest('[class*=form-item i], [class*=field i]');
        if (container) {
          const candidate = container.querySelector('label, [class*=label i]');
          if (candidate) return (candidate.textContent ?? '').trim();
        }
        return '';
      };

      return controls.map((el) => ({
        label: labelFor(el),
        tag: el.tagName.toLowerCase(),
        type:
          (el as HTMLInputElement).type ??
          (el as HTMLSelectElement).tagName?.toLowerCase() ??
          '',
        placeholder: (el as HTMLInputElement).placeholder ?? '',
      }));
    });
  }

  /**
   * Fill a step-1 minimum-required set so that Next will advance. Combines
   * resume upload, job-opening selection, and personal details. Returns the
   * selected job-opening text (or null if none was selectable).
   */
  async fillStep1Minimum(values: {
    firstName: string;
    lastName: string;
    email: string;
    primarySkill: string;
    mobile: string;
  }): Promise<{ jobOpening: string | null }> {
    await this.attachStubResume();
    const jobOpening = await this.selectFirstJobOpening();
    if (!jobOpening) {
      throw new Error(
        'selectFirstJobOpening returned null — the dropdown did not produce a clickable option. Tests that depend on advancing past step 1 will fail downstream.',
      );
    }
    await this.fillPersonalDetails(values);
    return { jobOpening };
  }

  /**
   * Click "+ Add Education" and fill the revealed sub-form. Required fields
   * observed live (2026-05-13):
   *   - * Highest Qualification (Ant Select dropdown)
   *   - * Course / Degree Name (text input)
   *   - Institution / College Name (text input)
   *   - University (optional, text input)
   *   - * Year of Passing (Ant DatePicker — year-only)
   *   - Percentage / CGPA (text input)
   */
  async addEducationEntry(values: {
    highestQualification?: string;
    courseOrDegree?: string;
    institution?: string;
    university?: string;
    yearOfPassing?: string;
    percentage?: string;
  }): Promise<Array<{ label: string; tag: string; type: string; placeholder: string }>> {
    await this.addEducationButton.click();
    await this.page.waitForTimeout(800);

    const before = await this.snapshotVisibleFields();

    // Highest Qualification — Ant Select. The label's `for` attribute points
    // to the combobox input. getByLabel finds that input; clicking it opens
    // the dropdown.
    if (values.highestQualification) {
      const qualCombobox = this.modal.getByLabel(/highest\s+qualification/i).first();
      await qualCombobox.click({ force: true }).catch(() => undefined);
      const visibleOption = this.page
        .locator('.ant-select-dropdown:visible .ant-select-item-option')
        .first();
      try {
        await visibleOption.waitFor({ state: 'visible', timeout: 5_000 });
        const preferred = this.page
          .locator('.ant-select-dropdown:visible .ant-select-item-option')
          .filter({ hasText: new RegExp(values.highestQualification, 'i') })
          .first();
        const useTarget = (await preferred.isVisible().catch(() => false))
          ? preferred
          : visibleOption;
        await useTarget.click();
        await this.page.waitForTimeout(300);
      } catch {
        // Dropdown didn't open; downstream Next will block with a clear error.
      }
    }

    const fillByLabel = async (pattern: RegExp, value: string) => {
      const loc = this.modal.getByLabel(pattern).first();
      if (await loc.isVisible().catch(() => false)) {
        await loc.fill(value).catch(() => undefined);
      }
    };
    if (values.courseOrDegree)
      await fillByLabel(/Course\s*\/?\s*Degree(\s+Name)?/i, values.courseOrDegree);
    if (values.institution)
      await fillByLabel(/Institution\s*\/?\s*College(\s+Name)?/i, values.institution);
    if (values.university) await fillByLabel(/^University$/i, values.university);
    if (values.percentage) await fillByLabel(/Percentage\s*\/?\s*CGPA/i, values.percentage);

    // Year of Passing — Ant DatePicker. Open the calendar popup, click
    // a non-disabled cell. AVOID pressing Enter — it can bubble to the form
    // and prematurely submit the entire wizard.
    if (values.yearOfPassing) {
      const yearPicker = this.modal
        .getByPlaceholder(/select\s+date\s+of\s+passing|year\s+of\s+passing|select\s+year/i)
        .first();
      if (await yearPicker.isVisible().catch(() => false)) {
        await yearPicker.click();
        try {
          await this.page
            .locator('.ant-picker-dropdown:visible')
            .first()
            .waitFor({ state: 'visible', timeout: 5_000 });
        } catch {
          /* picker didn't open; will try direct cell click anyway */
        }

        // Pick "Today" if the footer button exists, otherwise click the first
        // non-disabled cell in whatever panel is showing.
        const todayBtn = this.page
          .locator('.ant-picker-dropdown:visible .ant-picker-today-btn')
          .first();
        if (await todayBtn.isVisible().catch(() => false)) {
          await todayBtn.click().catch(() => undefined);
        } else {
          const firstCell = this.page
            .locator(
              '.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)',
            )
            .first();
          await firstCell.click().catch(() => undefined);
        }
        await this.page.waitForTimeout(500);
        // Close any popup that didn't auto-dismiss without pressing Enter.
        const stillOpen = await this.page
          .locator('.ant-picker-dropdown:visible')
          .first()
          .isVisible()
          .catch(() => false);
        if (stillOpen) {
          // Click outside the picker to dismiss
          await this.modal
            .locator('.ant-modal-header, .ant-modal-title')
            .first()
            .click({ position: { x: 5, y: 5 } })
            .catch(() => undefined);
          await this.page.waitForTimeout(300);
        }
      }
    }

    return before;
  }

  /**
   * Fill the Work Experience step. The schema observed (2026-05-13) is:
   *   - Total Years of Experience (text, "0 for freshers")
   *   - Optional: "+ Add Course" — adds an entry to Courses Completed list
   *   - Optional: "+ Add Internship" — adds an entry to Internships list
   *
   * No fields are strictly required, so passing `{}` is a valid call that
   * simply leaves the defaults in place. Returns the field snapshot before
   * any entries are added.
   */
  async addExperienceEntry(values: {
    totalYears?: string;
    addCourse?: boolean;
    addInternship?: boolean;
  } = {}): Promise<Array<{ label: string; tag: string; type: string; placeholder: string }>> {
    const before = await this.snapshotVisibleFields();

    if (values.totalYears) {
      if (await this.totalYearsInput.isVisible().catch(() => false)) {
        await this.totalYearsInput.fill(values.totalYears).catch(() => undefined);
      }
    }
    if (values.addCourse) {
      if (await this.addCourseButton.isVisible().catch(() => false)) {
        await this.addCourseButton.click().catch(() => undefined);
        await this.page.waitForTimeout(500);
      }
    }
    if (values.addInternship) {
      if (await this.addInternshipButton.isVisible().catch(() => false)) {
        await this.addInternshipButton.click().catch(() => undefined);
        await this.page.waitForTimeout(500);
      }
    }

    return before;
  }

  /**
   * Click the final Submit button on step 4 and wait for either the success
   * indicator to appear or the modal to close — whichever comes first.
   */
  async submitApplication(timeoutMs = 20_000): Promise<{
    modalClosed: boolean;
    successIndicatorVisible: boolean;
  }> {
    await expect(this.submitButton, 'Submit button visible on Review step').toBeVisible({
      timeout: 10_000,
    });
    await this.submitButton.click();

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const modalVisible = await this.modal.isVisible().catch(() => false);
      const successVisible = await this.successIndicator.isVisible().catch(() => false);
      if (!modalVisible || successVisible) {
        return { modalClosed: !modalVisible, successIndicatorVisible: successVisible };
      }
      await this.page.waitForTimeout(500);
    }
    return {
      modalClosed: !(await this.modal.isVisible().catch(() => false)),
      successIndicatorVisible: await this.successIndicator.isVisible().catch(() => false),
    };
  }
}
