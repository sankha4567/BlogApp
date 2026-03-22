import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './src/test/e2e/tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'html',
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // 1. Setup: login and save auth state
    {
      name: 'setup',
      testMatch: /global-setup\.ts/,
      teardown: 'teardown',
    },
    {
      name: 'teardown',
      testMatch: /global-teardown\.ts/,
    },
    // 2. Unauthenticated tests (no auth state, no dependencies — run first)
    {
      name: 'unauthenticated',
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
      testMatch: [/middleware\//, /auth\/login/],
    },
    // 3. Authenticated tests (read-only pages, EXCLUDES logout)
    {
      name: 'authenticated',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'src/test/e2e/.auth/user.json',
      },
      dependencies: ['setup'],
      testIgnore: [/middleware\//, /auth\//],
    },
    // 4. Logout runs LAST (destroys session, so must be after all authenticated tests)
    {
      name: 'logout',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'src/test/e2e/.auth/user.json',
      },
      dependencies: ['authenticated'],
      testMatch: [/auth\/logout/],
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120000,
  },
});
