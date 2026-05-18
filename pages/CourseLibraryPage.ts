import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { SidebarComponent } from './components/SidebarComponent';

/**
 * LMS → Course Library. The page is reached by expanding the "LMS" sidebar
 * parent and clicking the "Course Library" child link; no canonical
 * stand-alone route is registered in config/routes.ts yet, so goto() falls
 * back to the sidebar path.
 */
export class CourseLibraryPage extends BasePage {
  readonly sidebar: SidebarComponent;
  readonly createCourseButton: Locator;
  readonly pageHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = new SidebarComponent(page);
    // Codegen captured the button name as "plus Create Course" (icon glyph
    // included). Match anywhere in the name so future icon changes don't
    // break the locator.
    this.createCourseButton = page.getByRole('button', {
      name: /create\s+course/i,
    });
    this.pageHeading = page
      .getByRole('heading', { name: /course\s+library|courses?/i })
      .first();
  }

  get url(): string {
    // Wizard parent path. The real URL may differ per tenant — verify with
    // expectLoaded() rather than relying on this string.
    return '/course-library';
  }

  async openFromSidebar(): Promise<void> {
    await this.sidebar.openSubmenuItem('LMS', 'Course Library');
    await expect(
      this.createCourseButton,
      'Create Course button should be visible after navigating via sidebar',
    ).toBeVisible({ timeout: 15_000 });
  }

  async clickCreateCourse(): Promise<void> {
    await this.createCourseButton.click();
  }
}
