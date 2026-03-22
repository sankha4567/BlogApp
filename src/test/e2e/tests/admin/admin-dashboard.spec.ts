import { test, expect } from '@playwright/test';
import { AdminDashboardPage } from '../../page-objects/admin-dashboard.page';
import { mockMutations } from '../../helpers/mock-mutations';

// Admin tests use the admin auth state
test.use({ storageState: 'src/test/e2e/.auth/admin.json' });

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Admin Dashboard', () => {
  test('admin can access dashboard', async ({ page }) => {
    const dashboard = new AdminDashboardPage(page);
    await dashboard.goto();
    await expect(dashboard.heading).toBeVisible();
  });

  test('dashboard shows stats cards', async ({ page }) => {
    const dashboard = new AdminDashboardPage(page);
    await dashboard.goto();
    await expect(page.getByText('Total Active Users')).toBeVisible();
    await expect(page.getByText('Total Posts')).toBeVisible();
  });

  test('dashboard shows posts table', async ({ page }) => {
    const dashboard = new AdminDashboardPage(page);
    await dashboard.goto();
    await expect(dashboard.postsTable).toBeVisible();
  });

  test('back to feed link works', async ({ page }) => {
    const dashboard = new AdminDashboardPage(page);
    await dashboard.goto();
    await dashboard.backToFeedLink.click();
    await expect(page).toHaveURL(/\/feed/);
  });
});
