import { test, expect } from '@playwright/test';
import { FeedPage } from '../../page-objects/feed.page';
import { PostDetailPage } from '../../page-objects/post-detail.page';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Likes', () => {
  test('like button is visible on post detail page', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    const postCount = await feedPage.getPostCount();
    if (postCount === 0) { test.skip(); return; }
    await feedPage.postCards.first().locator('a').first().click();
    await page.waitForLoadState('networkidle');
    const detailPage = new PostDetailPage(page);
    await expect(detailPage.likeButton).toBeVisible({ timeout: 15000 });
  });
});
