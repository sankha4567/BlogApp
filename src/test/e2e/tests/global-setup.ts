import { test as setup } from '@playwright/test';

const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL || 'superhanuman895@gmail.com';
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD || 'superhanuman895@gmail.com';
const TEST_ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'sankha@easydotasks.com';
const TEST_ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'sankha@easydotasks.com';

setup('authenticate as regular user', async ({ page }) => {
  setup.setTimeout(60000);
  await page.goto('/login');
  await page.getByLabel('Email').fill(TEST_USER_EMAIL);
  await page.getByLabel('Password').fill(TEST_USER_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  // Wait for navigation away from login (could be /feed or /admin/dashboard)
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 30000 });
  await page.context().storageState({ path: 'src/test/e2e/.auth/user.json' });
});

setup('authenticate as admin', async ({ page }) => {
  setup.setTimeout(60000);
  await page.goto('/login');
  await page.getByLabel('Email').fill(TEST_ADMIN_EMAIL);
  await page.getByLabel('Password').fill(TEST_ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 30000 });
  await page.context().storageState({ path: 'src/test/e2e/.auth/admin.json' });
});
