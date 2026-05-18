import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CourseBasics {
  title: string;
  description: string;
  categories?: string[];
  languages?: string[];
  qualificationScore?: number;
  /** Absolute or working-directory-relative path to a thumbnail file. */
  thumbnailPath?: string;
  /** Number of times to bump the completion-time spinner (default 0). */
  completionTimeSteps?: number;
  /** Flip the YES/NO toggle on Step 1 (e.g. certificate / mandatory flag). */
  toggleEnabled?: boolean;
}

export interface LessonInput {
  moduleTitle: string;
  /** Visible option text in the material-type dropdown. */
  materialType: string;
  /** Path to the material file (PDF, video, etc.) to upload. Optional. */
  filePath?: string;
}

export interface QuestionInput {
  questionText: string;
  /** At least two option strings. */
  options: string[];
  /** Index into `options` of the correct answer. */
  correctOptionIndex?: number;
}

/**
 * Create Course wizard, launched from CourseLibraryPage by clicking
 * "+ Create Course". The wizard is a multi-step flow:
 *   1. Basic info (title, categories, language, description, thumbnail,
 *      qualification score, completion time, YES/NO toggle)
 *   2. Curriculum overview (often skippable)
 *   3. Additional description / details
 *   4. Lessons — add module(s) with material uploads
 *   5. Quiz — questions with options + correct answer
 *   6. Publish
 *
 * Step boundaries are crossed with clickNext(). The POM exposes
 * step-specific fillers; tests assemble a scenario by chaining them.
 */
export class CreateCoursePage extends BasePage {
  // --- Step 1: basic info ---
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly categoriesField: Locator;
  readonly languagesField: Locator;
  readonly qualificationScoreInput: Locator;
  readonly completionTimeInput: Locator;
  readonly completionTimeIncreaseButton: Locator;
  readonly thumbnailFileInput: Locator;
  readonly yesNoSwitch: Locator;

  // --- Step nav ---
  readonly nextButton: Locator;
  readonly previousButton: Locator;

  // --- Lessons step ---
  readonly addLessonButton: Locator;
  readonly moduleTitleInput: Locator;
  readonly materialTypeCombobox: Locator;
  readonly lessonFileInput: Locator;
  readonly saveLessonGroupButton: Locator;

  // --- Quiz step ---
  readonly addQuestionButton: Locator;
  readonly questionTextInput: Locator;
  readonly correctAnswerCombobox: Locator;

  // --- Final ---
  readonly publishButton: Locator;

  constructor(page: Page) {
    super(page);

    // Step 1
    this.titleInput = page.getByRole('textbox', { name: /course\s+title/i });
    // The wizard has multiple "* Description" textboxes across steps;
    // .first() targets the one visible on the active step.
    this.descriptionInput = page
      .getByRole('textbox', { name: /^\*?\s*description/i })
      .first();
    this.qualificationScoreInput = page.getByRole('spinbutton', {
      name: /qualification\s+score/i,
    });
    this.completionTimeInput = page.locator('#completionTimeValue');
    this.completionTimeIncreaseButton = page
      .getByRole('button', { name: /increase\s+value/i })
      .last();
    // The thumbnail upload renders a 16:9 dropzone with a hidden file input.
    // The dropzone contains a sibling <input type=file> — picking .first()
    // works because the lessons file input only appears on a later step.
    this.thumbnailFileInput = page.locator('input[type="file"]').first();
    this.yesNoSwitch = page.getByRole('switch', { name: /yes|no/i }).first();

    // Multi-select category/language fields. Codegen captured them as
    // div.filter().nth(4) — fragile. Pin to the visible placeholder text
    // and click the nearest combobox via .locator(..).
    this.categoriesField = page
      .locator(
        ':is([role=combobox], .ant-select-selector):near(:text("Type a category and press Enter"))',
      )
      .or(page.getByText(/Type a category and press Enter/i))
      .first();
    this.languagesField = page
      .locator(
        ':is([role=combobox], .ant-select-selector):near(:text("Type a language and press Enter"))',
      )
      .or(page.getByText(/Type a language and press Enter/i))
      .first();

    // Wizard nav — codegen captured "Next arrow-right" because the icon
    // glyph is part of the accessible name. Match the leading word only.
    this.nextButton = page.getByRole('button', { name: /^next\b/i });
    this.previousButton = page.getByRole('button', {
      name: /^(previous|back)\b/i,
    });

    // Lessons step
    this.addLessonButton = page.getByRole('button', {
      name: /add\s+lesson/i,
    });
    this.moduleTitleInput = page.getByRole('textbox', {
      name: /module\s*1:\s*introduction|^module\s+title/i,
    });
    this.materialTypeCombobox = page.getByRole('combobox', {
      name: /type\s+of\s+material|material\s+type/i,
    });
    // After thumbnail is uploaded, the lesson upload becomes the most
    // recently rendered file input — use .last() to disambiguate.
    this.lessonFileInput = page.locator('input[type="file"]').last();
    this.saveLessonGroupButton = page.getByRole('button', {
      name: /save\s+lesson\s+group/i,
    });

    // Quiz step
    this.addQuestionButton = page.getByRole('button', {
      name: /add\s+question/i,
    });
    this.questionTextInput = page.getByRole('textbox', {
      name: /question\s+text/i,
    });
    this.correctAnswerCombobox = page.getByRole('combobox', {
      name: /correct\s+answer/i,
    });

    // Final
    this.publishButton = page.getByRole('button', {
      name: /publish\s+course/i,
    });
  }

  get url(): string {
    // Wizard is launched from CourseLibraryPage — no direct URL is exposed,
    // so goto() is not the normal entry point. CourseLibraryPage.openFromSidebar
    // followed by clickCreateCourse() is the supported path.
    return '/course-library';
  }

  /** Locator for the Nth option textbox (1-based) on the quiz step. */
  optionInput(index: number): Locator {
    return this.page.getByRole('textbox', {
      name: new RegExp(`^Option\\s+${index}$`, 'i'),
    });
  }

  async expectLoaded(): Promise<void> {
    await expect(
      this.titleInput,
      'Step 1 Course Title input visible on wizard open',
    ).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Fill the Step 1 basics. Pass only the fields you care about; everything
   * else is left untouched so callers can compose negative tests.
   */
  async fillBasics(basics: CourseBasics): Promise<void> {
    await this.titleInput.fill(basics.title);

    if (basics.categories?.length) {
      await this.addCategories(basics.categories);
    }
    if (basics.languages?.length) {
      await this.addLanguages(basics.languages);
    }

    await this.descriptionInput.fill(basics.description);

    if (basics.thumbnailPath) {
      await this.thumbnailFileInput.setInputFiles(basics.thumbnailPath);
    }

    if (basics.qualificationScore !== undefined) {
      await this.qualificationScoreInput.fill(String(basics.qualificationScore));
    }

    if (basics.completionTimeSteps && basics.completionTimeSteps > 0) {
      for (let i = 0; i < basics.completionTimeSteps; i++) {
        await this.completionTimeIncreaseButton.click();
      }
    }

    if (basics.toggleEnabled) {
      await this.yesNoSwitch.click();
    }
  }

  /** Type each category and press Enter to commit it as a tag. */
  async addCategories(categories: string[]): Promise<void> {
    for (const category of categories) {
      await this.categoriesField.click();
      await this.page.keyboard.type(category);
      await this.page.keyboard.press('Enter');
      await this.page.waitForTimeout(150);
    }
  }

  async addLanguages(languages: string[]): Promise<void> {
    for (const lang of languages) {
      await this.languagesField.click();
      await this.page.keyboard.type(lang);
      await this.page.keyboard.press('Enter');
      await this.page.waitForTimeout(150);
    }
  }

  /** Click Next and pause briefly for step animation. */
  async clickNext(): Promise<void> {
    await this.nextButton.click();
    await this.page.waitForTimeout(500);
  }

  async clickPrevious(): Promise<void> {
    await this.previousButton.click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Fill the "more description" step (typically Step 3). Reuses the
   * description input which is re-rendered with a fresh empty value.
   */
  async fillStepDescription(text: string): Promise<void> {
    await this.descriptionInput.fill(text);
  }

  /**
   * Add a lesson with optional file upload. Caller is responsible for
   * being on the Lessons step (typically Step 4).
   */
  async addLesson(lesson: LessonInput): Promise<void> {
    await this.addLessonButton.click();
    await this.moduleTitleInput.fill(lesson.moduleTitle);

    await this.materialTypeCombobox.click();
    // Dropdown options render in a portal — query from page, not the combobox.
    const option = this.page
      .getByRole('option', { name: lesson.materialType })
      .or(this.page.getByText(lesson.materialType, { exact: true }))
      .first();
    await option.click();

    if (lesson.filePath) {
      await this.lessonFileInput.setInputFiles(lesson.filePath);
    }
  }

  /**
   * Add a quiz question with options and an optional correct-answer
   * selection. Caller must be on the Quiz step.
   */
  async addQuestion(question: QuestionInput): Promise<void> {
    if (question.options.length < 2) {
      throw new Error('Question must have at least two options');
    }
    await this.addQuestionButton.click();
    await this.questionTextInput.fill(question.questionText);

    for (let i = 0; i < question.options.length; i++) {
      await this.optionInput(i + 1).fill(question.options[i]);
    }

    if (question.correctOptionIndex !== undefined) {
      const correct = question.options[question.correctOptionIndex];
      await this.correctAnswerCombobox.click();
      await this.page
        .getByRole('option', { name: correct })
        .or(this.page.getByText(correct, { exact: true }))
        .first()
        .click();
    }
  }

  async saveLessonGroup(): Promise<void> {
    await this.saveLessonGroupButton.click();
    await this.page.waitForTimeout(500);
  }

  async publish(): Promise<void> {
    await this.publishButton.click();
  }
}
