import { test, expect } from '@playwright/test';
import { FeedPage } from '../../page-objects/feed.page';
import { CommentSectionComponent } from '../../page-objects/comment-section.component';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Comments', () => {
  test('comment section is visible on post detail', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    const postCount = await feedPage.getPostCount();
    if (postCount === 0) { test.skip(); return; }
    await feedPage.postCards.first().locator('a').first().click();
    await page.waitForLoadState('networkidle');
    const comments = new CommentSectionComponent(page);
    await expect(comments.commentTextarea).toBeVisible({ timeout: 15000 });
    await expect(comments.postCommentButton).toBeVisible();
  });

  test('post comment button is disabled when textarea is empty', async ({ page }) => {
    const feedPage = new FeedPage(page);
    await feedPage.goto();
    const postCount = await feedPage.getPostCount();
    if (postCount === 0) { test.skip(); return; }
    await feedPage.postCards.first().locator('a').first().click();
    await page.waitForLoadState('networkidle');
    const comments = new CommentSectionComponent(page);
    await expect(comments.postCommentButton).toBeDisabled({ timeout: 15000 });
  });
});
