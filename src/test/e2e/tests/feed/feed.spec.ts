import { test, expect } from '@playwright/test';
import { FeedPage } from '../../page-objects/feed.page';
import { NavbarComponent } from '../../page-objects/navbar.component';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Feed Page', () => {
  test('loads feed page with heading', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    await expect(feedPage.heading).toBeVisible();
  });

  test('navbar is present with key elements', async ({ page }) => {
    await page.goto('/feed');
    const navbar = new NavbarComponent(page);
    await expect(navbar.logo).toBeVisible();
    await expect(navbar.newPostButton).toBeVisible();
    await expect(navbar.themeToggle).toBeVisible();
  });

  test('sort tabs are visible', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    await expect(feedPage.newestTab).toBeVisible();
    await expect(feedPage.oldestTab).toBeVisible();
    await expect(feedPage.popularTab).toBeVisible();
  });

  test('clicking Oldest tab changes URL', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    await feedPage.oldestTab.click();
    await expect(page).toHaveURL(/sort=oldest/);
  });

  test('clicking Popular tab changes URL', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    await feedPage.popularTab.click();
    await expect(page).toHaveURL(/sort=mostLiked/);
  });
});
