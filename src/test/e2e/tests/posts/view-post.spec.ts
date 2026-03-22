import { test, expect } from '@playwright/test';
import { PostDetailPage } from '../../page-objects/post-detail.page';
import { FeedPage } from '../../page-objects/feed.page';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('View Post', () => {
  test('post detail page shows title and content', async ({ page }) => {
    // Navigate to first post from feed
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    const postCount = await feedPage.getPostCount();
    if (postCount === 0) {
      test.skip();
      return;
    }
    await feedPage.postCards.first().locator('a').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/posts\/.+/);
    const detailPage = new PostDetailPage(page);
    await expect(detailPage.title).toBeVisible({ timeout: 15000 });
    await expect(detailPage.content).toBeVisible();
  });

  test('back to feed link works', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    const postCount = await feedPage.getPostCount();
    if (postCount === 0) { test.skip(); return; }
    await feedPage.postCards.first().locator('a').first().click();
    await page.waitForLoadState('networkidle');
    const detailPage = new PostDetailPage(page);
    await detailPage.backToFeedLink.click();
    await expect(page).toHaveURL(/\/feed/);
  });
});
