import { test, expect } from '@playwright/test';
import { CourseLibraryPage } from '../../pages/CourseLibraryPage';
import { CreateCoursePage } from '../../pages/CreateCoursePage';

test.describe('LMS — Create Course wizard', () => {
  test('creates a course end-to-end via the multi-step wizard', async ({ page }) => {
    const library = new CourseLibraryPage(page);
    const wizard = new CreateCoursePage(page);

    await page.goto('/');
    await library.openFromSidebar();
    await library.clickCreateCourse();
    await wizard.expectLoaded();

    // Step 1 — Basics. Use a unique title so repeated runs don't collide
    // with a server-side uniqueness constraint.
    const title = `QA Auto Course ${Date.now()}`;
    await wizard.fillBasics({
      title,
      description: 'Created by Playwright automation',
      categories: ['Coding'],
      languages: ['English'],
      qualificationScore: 50,
      completionTimeSteps: 1,
    });
    await wizard.clickNext();

    // Step 2 — Curriculum overview (often empty / informational).
    await wizard.clickNext();

    // Step 3 — Extra description.
    await wizard.fillStepDescription('Detailed course description for QA run');
    await wizard.clickNext();

    // Step 4 — Lessons. File upload is optional in this smoke; pass
    // `filePath` if you have a fixture PDF wired up.
    await wizard.addLesson({
      moduleTitle: 'Module 1: Introduction',
      materialType: 'PDF Document',
    });
    await wizard.clickNext();

    // Step 5 — Quiz.
    await wizard.addQuestion({
      questionText: 'Sample question?',
      options: ['Option A', 'Option B'],
      correctOptionIndex: 0,
    });
    await wizard.saveLessonGroup();
    await wizard.clickNext();

    // Publish
    await wizard.publish();

    // Success signal — toast or back-to-library. Be tolerant; assert that
    // we either left the wizard or saw a success notice.
    const success = page
      .getByText(/course (created|published|saved)|successfully/i)
      .first();
    await expect(success.or(library.createCourseButton)).toBeVisible({
      timeout: 20_000,
    });
  });
});
