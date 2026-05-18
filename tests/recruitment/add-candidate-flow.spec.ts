import { test, expect } from '../../fixtures/auth.fixture';
import { env } from '../../config/env';
import { Routes } from '../../config/routes';
import { AddCandidatePage } from '../../pages/AddCandidatePage';
import { attachFullPage, attachJson } from '../../utils/attachments';
import {
  fakeEducation,
  fakeEmail,
  fakeExperience,
  fakeMobile,
  fakeName,
  stamp,
} from '../../test-data/generators';

/**
 * Deep end-to-end flow of the Add Candidate wizard:
 *   Step 1 (Personal Details)  →  Step 2 (Education)  →
 *   Step 3 (Experience)        →  Step 4 (Review & Submit)  →  Submit
 *
 * Tests 01-08 are NON-DESTRUCTIVE — they fill / navigate up to the Review
 * step but never click Submit, so no candidate record is created. Tests 09
 * and 10 are gated behind `DESTRUCTIVE_TESTS=1` and exercise the real
 * submission path including post-submit verification in the candidate list.
 *
 * The shape of each step's inner form is probed at runtime via
 * `snapshotVisibleFields()` so the suite still works if the HRMS adds or
 * renames fields between releases.
 */

test.describe('Recruitment › Add Candidate end-to-end flow', () => {
  let wizard: AddCandidatePage;

  const baseCandidate = () => ({
    firstName: fakeName().split(' ')[0],
    lastName: fakeName().split(' ')[1] ?? 'QA',
    email: fakeEmail(`qa-flow-${stamp()}`),
    primarySkill: 'Automated QA',
    mobile: fakeMobile().slice(-10),
  });

  test.beforeEach(async ({ adminPage }) => {
    wizard = new AddCandidatePage(adminPage);
  });

  test('TC-CAND-FLOW-01: Step 1 → Step 2 advances after filling required Personal Details', async ({}, testInfo) => {
    await wizard.openWizard();
    const candidate = baseCandidate();
    const { jobOpening } = await wizard.fillStep1Minimum(candidate);
    await attachJson(testInfo, 'step1-values.json', { candidate, jobOpening });
    await attachFullPage(wizard.page, testInfo, 'step1-filled.png');

    await wizard.clickNext();
    await attachFullPage(wizard.page, testInfo, 'step2-after-next.png');
    await wizard.waitForStep('Education');
    const idx = await wizard.activeStepIndex();
    expect(idx, 'should be on Education (index 1)').toBe(1);
  });

  test('TC-CAND-FLOW-02: Step 2 (Education) renders "+ Add Education" button', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    await expect(wizard.addEducationButton, '"+ Add Education" button visible').toBeVisible({
      timeout: 8_000,
    });
    await attachFullPage(wizard.page, testInfo, 'step2-empty-state.png');
  });

  test('TC-CAND-FLOW-03: Clicking "+ Add Education" reveals an editable education sub-form', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    const fieldsBefore = await wizard.snapshotVisibleFields();
    const education = fakeEducation();
    const fieldsAfter = await wizard.addEducationEntry(education);
    await attachJson(testInfo, 'education-fields.json', {
      educationData: education,
      visibleFieldsBefore: fieldsBefore,
      visibleFieldsAfter: fieldsAfter,
      newFieldsCount: fieldsAfter.length - fieldsBefore.length,
    });
    await attachFullPage(wizard.page, testInfo, 'step2-with-entry.png');

    expect(
      fieldsAfter.length,
      'adding an education entry should reveal more form fields',
    ).toBeGreaterThan(fieldsBefore.length);
  });

  test('TC-CAND-FLOW-04: Step 2 → Step 3 advances (with or without entries — record behavior)', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    // Try advancing without adding any education first.
    await wizard.clickNext();
    await wizard.page.waitForTimeout(800);
    let idx = await wizard.activeStepIndex();
    const advancedWithoutEntry = idx === 2;
    await attachJson(testInfo, 'education-advance-without-entry.json', {
      activeStep: idx,
      advancedWithoutEntry,
    });

    if (!advancedWithoutEntry) {
      // Education is required — add one and retry.
      testInfo.annotations.push({
        type: 'finding',
        description:
          'Education step blocks Next when empty — at least one education entry is required.',
      });
      await wizard.addEducationEntry(fakeEducation());
      await wizard.clickNext();
      await wizard.waitForStep('Experience');
      idx = await wizard.activeStepIndex();
    }
    expect(idx, 'should now be on Experience (index 2)').toBe(2);
  });

  test('TC-CAND-FLOW-05: Step 3 (Work Experience) renders the expected controls', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');
    // Try empty-advance; if blocked, populate then advance.
    await wizard.clickNext();
    await wizard.page.waitForTimeout(800);
    if ((await wizard.activeStepIndex()) !== 2) {
      await wizard.addEducationEntry(fakeEducation());
      await wizard.clickNext();
    }
    await wizard.waitForStep('Experience');

    // The Experience step is "Work Experience" with: Total Years of
    // Experience input + optional Add Course / Add Internship buttons.
    await expect(wizard.totalYearsInput, '"Total Years of Experience" input visible').toBeVisible({
      timeout: 8_000,
    });
    await expect(wizard.addCourseButton, '"+ Add Course" button visible').toBeVisible();
    await expect(wizard.addInternshipButton, '"+ Add Internship" button visible').toBeVisible();
    await attachFullPage(wizard.page, testInfo, 'step3-state.png');
  });

  test('TC-CAND-FLOW-06: Work Experience step accepts a years-of-experience value', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');
    await wizard.clickNext();
    if ((await wizard.activeStepIndex()) !== 2) {
      await wizard.addEducationEntry(fakeEducation());
      await wizard.clickNext();
    }
    await wizard.waitForStep('Experience');

    const before = await wizard.snapshotVisibleFields();
    const exp = fakeExperience();
    await wizard.addExperienceEntry(exp);
    const after = await wizard.snapshotVisibleFields();
    await attachJson(testInfo, 'experience-fields.json', {
      experienceData: exp,
      visibleFieldsBefore: before,
      visibleFieldsAfter: after,
      totalYearsValue: await wizard.totalYearsInput.inputValue().catch(() => ''),
    });
    await attachFullPage(wizard.page, testInfo, 'step3-filled.png');
    const storedYears = await wizard.totalYearsInput.inputValue().catch(() => '');
    expect(storedYears, 'Total Years input accepted our value').toBe(exp.totalYears);
  });

  test('TC-CAND-FLOW-07: Step 4 (Review & Submit) shows the data entered in earlier steps', async ({}, testInfo) => {
    await wizard.openWizard();
    const candidate = baseCandidate();
    await wizard.fillStep1Minimum(candidate);
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    await wizard.clickNext();
    if ((await wizard.activeStepIndex()) !== 2) {
      await wizard.addEducationEntry(fakeEducation());
      await wizard.clickNext();
    }
    await wizard.waitForStep('Experience');

    await wizard.clickNext();
    if ((await wizard.activeStepIndex()) !== 3) {
      await wizard.addExperienceEntry(fakeExperience());
      await wizard.clickNext();
    }
    await wizard.waitForStep('Review & Submit');

    await attachFullPage(wizard.page, testInfo, 'step4-review.png');
    const reviewText = (await wizard.modal.innerText().catch(() => '')) ?? '';
    await attachJson(testInfo, 'review-summary-text.json', {
      candidate,
      includesFirstName: reviewText.includes(candidate.firstName),
      includesEmail: reviewText.includes(candidate.email),
      includesPrimarySkill: reviewText.includes(candidate.primarySkill),
      reviewTextSample: reviewText.slice(0, 1200),
    });
    expect.soft(
      reviewText.includes(candidate.firstName),
      'Review step should reflect the first name entered in step 1',
    ).toBeTruthy();
    expect.soft(
      reviewText.includes(candidate.email),
      'Review step should reflect the email entered in step 1',
    ).toBeTruthy();
    await expect(wizard.submitButton, 'Submit button must be visible on Review step').toBeVisible(
      { timeout: 8_000 },
    );
  });

  test('TC-CAND-FLOW-08: Previous button returns to the prior step', async ({}, testInfo) => {
    await wizard.openWizard();
    await wizard.fillStep1Minimum(baseCandidate());
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    // Step 2 → Step 1 via Previous
    await wizard.clickPrevious();
    await wizard.waitForStep('Personal Details');
    expect(await wizard.activeStepIndex(), 'back on Personal Details').toBe(0);
    // Form values should still be there after going back.
    const firstName = await wizard.firstName.inputValue().catch(() => '');
    await attachJson(testInfo, 'after-back-values.json', { firstName });
    expect.soft(
      firstName.length > 0,
      'Personal Details values should persist after Previous',
    ).toBeTruthy();
  });

  test('TC-CAND-FLOW-09: full happy-path submission [DESTRUCTIVE — gated]', async ({}, testInfo) => {
    test.skip(
      !env.flags.destructive,
      'DESTRUCTIVE_TESTS=1 not set — skipping real candidate creation',
    );
    await wizard.openWizard();
    const candidate = baseCandidate();
    const education = fakeEducation();
    const experience = fakeExperience();
    await attachJson(testInfo, 'submission-payload.json', { candidate, education, experience });

    // Step 1
    await wizard.fillStep1Minimum(candidate);
    await attachFullPage(wizard.page, testInfo, 'submit-step1.png');
    await wizard.clickNext();
    await wizard.waitForStep('Education');

    // Step 2 — add an education entry (covers both required and optional cases)
    await wizard.addEducationEntry(education);
    await attachFullPage(wizard.page, testInfo, 'submit-step2.png');
    await wizard.clickNext();
    await wizard.waitForStep('Experience');

    // Step 3 — add an experience entry
    await wizard.addExperienceEntry(experience);
    await attachFullPage(wizard.page, testInfo, 'submit-step3.png');
    await wizard.clickNext();
    await wizard.waitForStep('Review & Submit');

    // Step 4 — submit
    await attachFullPage(wizard.page, testInfo, 'submit-step4-review.png');
    const result = await wizard.submitApplication();
    await wizard.page.waitForTimeout(1500);
    await attachFullPage(wizard.page, testInfo, 'submit-post.png');
    await attachJson(testInfo, 'submission-result.json', result);

    expect(
      result.modalClosed || result.successIndicatorVisible,
      'expected the modal to close or a success toast/banner to appear',
    ).toBeTruthy();
  });

  test('TC-CAND-FLOW-10: submitted candidate appears in /candidates list [DESTRUCTIVE — gated]', async ({
    adminPage,
  }, testInfo) => {
    test.skip(
      !env.flags.destructive,
      'DESTRUCTIVE_TESTS=1 not set — skipping post-submit verification',
    );
    await wizard.openWizard();
    const candidate = baseCandidate();
    await attachJson(testInfo, 'verify-candidate.json', candidate);

    await wizard.fillStep1Minimum(candidate);
    await wizard.clickNext();
    await wizard.waitForStep('Education');
    await wizard.addEducationEntry(fakeEducation());
    await wizard.clickNext();
    await wizard.waitForStep('Experience');
    await wizard.addExperienceEntry(fakeExperience());
    await wizard.clickNext();
    await wizard.waitForStep('Review & Submit');
    const result = await wizard.submitApplication();
    await attachJson(testInfo, 'submission-result.json', result);

    // Navigate back to the candidate list (in case submission left us elsewhere)
    // and search for the just-created candidate by email.
    await adminPage.goto(Routes.candidates);
    await adminPage.waitForLoadState('networkidle').catch(() => undefined);

    const search = adminPage
      .getByPlaceholder(/search\s+candidates/i)
      .or(adminPage.getByRole('searchbox'))
      .first();
    if (await search.isVisible().catch(() => false)) {
      await search.fill(candidate.email);
      await adminPage.waitForTimeout(1500);
    }
    await attachFullPage(adminPage, testInfo, 'candidates-after-submit.png');

    const visible = await adminPage
      .getByText(candidate.email, { exact: false })
      .first()
      .isVisible()
      .catch(() => false);
    expect(visible, `newly-created candidate (${candidate.email}) should appear in the list`).toBeTruthy();
  });
});
