import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const BASE_URL = process.env.HRMS_BASE_URL ?? 'https://hrms.askeva.net/';
const STORAGE_STATE = path.resolve(__dirname, '.auth', 'admin.json');
const STAFF_STORAGE_STATE = path.resolve(__dirname, '.auth', 'staff.json');

const isCI = !!process.env.CI;
const truthy = (v?: string) => v === '1' || v === 'true';
const crossBrowser = truthy(process.env.CROSS_BROWSER);
const responsive = truthy(process.env.RESPONSIVE);
const staffConfigured = !!process.env.HRMS_STAFF_USERNAME && !!process.env.HRMS_STAFF_PASSWORD;

// Allow opt-in parallelism without hard-coding workers. Defaults stay
// conservative locally; CI can pass PW_WORKERS=4 (or similar) to scale up.
const fullyParallel = truthy(process.env.PW_FULLY_PARALLEL);
const workers = process.env.PW_WORKERS
  ? Number(process.env.PW_WORKERS)
  : isCI
    ? 2
    : 1;

export default defineConfig({
  testDir: './tests',
  fullyParallel,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers,
  reporter: process.env.GITHUB_ACTIONS
    ? [
        ['list'],
        ['github'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['junit', { outputFile: 'reports/junit.xml' }],
        ['json', { outputFile: 'reports/results.json' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['junit', { outputFile: 'reports/junit.xml' }],
        ['json', { outputFile: 'reports/results.json' }],
      ],
  outputDir: 'test-results',
  timeout: 60_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: BASE_URL,
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    // Full evidence on every test (pass or fail). The per-test folder under
    // `outputDir` holds trace.zip + video.webm + end-of-test screenshot for
    // every run — heavier on disk and CI artifact size, but a complete
    // audit trail for QA review.
    trace: 'on',
    screenshot: 'on',
    video: 'on',
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
  },

  projects: [
    // Admin login -> saves storageState to .auth/admin.json
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // Staff login -> saves storageState to .auth/staff.json (skips if creds absent)
    {
      name: 'setup-staff',
      testMatch: /auth\.staff\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // Auth-flow tests use NO shared state (they exercise the login form itself)
    {
      name: 'auth-flows',
      testMatch: /tests\/auth\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // Default admin suite — Chrome-first, broadest coverage
    {
      name: 'chromium',
      testIgnore: [
        /auth\.setup\.ts/,
        /auth\.staff\.setup\.ts/,
        /tests\/auth\/.*\.spec\.ts/,
        /tests\/responsive\/.*\.spec\.ts/,
        /tests\/cross-browser\/.*\.spec\.ts/,
        /tests\/employee-self\/.*\.spec\.ts/,
        /tests\/rbac\/.*\.spec\.ts/,
      ],
      use: {
        ...devices['Desktop Chrome'],
        storageState: STORAGE_STATE,
      },
      dependencies: ['setup'],
    },

    // Staff-session suite (employee-self + rbac) — only when staff creds present
    ...(staffConfigured
      ? [
          {
            name: 'chromium-staff',
            testMatch: [
              /tests\/employee-self\/.*\.spec\.ts/,
              /tests\/rbac\/.*\.spec\.ts/,
            ],
            use: {
              ...devices['Desktop Chrome'],
              storageState: STAFF_STORAGE_STATE,
            },
            dependencies: ['setup-staff'],
          },
        ]
      : []),

    // Cross-browser smoke (admin)
    ...(crossBrowser
      ? [
          {
            name: 'firefox',
            testMatch: /tests\/cross-browser\/.*\.spec\.ts/,
            use: {
              ...devices['Desktop Firefox'],
              storageState: STORAGE_STATE,
            },
            dependencies: ['setup'],
          },
          {
            name: 'webkit',
            testMatch: /tests\/cross-browser\/.*\.spec\.ts/,
            use: {
              ...devices['Desktop Safari'],
              storageState: STORAGE_STATE,
            },
            dependencies: ['setup'],
          },
        ]
      : []),

    // Responsive (admin)
    ...(responsive
      ? [
          {
            name: 'mobile-chrome',
            testMatch: /tests\/responsive\/.*\.spec\.ts/,
            use: {
              ...devices['Pixel 7'],
              storageState: STORAGE_STATE,
            },
            dependencies: ['setup'],
          },
          {
            name: 'tablet-ipad',
            testMatch: /tests\/responsive\/.*\.spec\.ts/,
            use: {
              ...devices['iPad Pro 11'],
              storageState: STORAGE_STATE,
            },
            dependencies: ['setup'],
          },
        ]
      : []),
  ],
});
