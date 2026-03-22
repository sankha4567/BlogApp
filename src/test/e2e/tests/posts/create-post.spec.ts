import { test, expect } from '@playwright/test';
import { PostCreatePage } from '../../page-objects/post-create.page';
import { uniqueTitle, TEST_POST } from '../../helpers/test-data';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Create Post', () => {
  test('displays create post form', async ({ page }) => {
    const createPage = new PostCreatePage(page);
    await createPage.goto();
    await expect(createPage.titleInput).toBeVisible();
    await expect(createPage.descriptionInput).toBeVisible();
    await expect(createPage.contentTextarea).toBeVisible();
    await expect(createPage.publishButton).toBeVisible();
  });

  test('fills in post form and submits', async ({ page }) => {
    const createPage = new PostCreatePage(page);
    await createPage.goto();
    const title = uniqueTitle();
    await createPage.fillPost(title, TEST_POST.description, TEST_POST.content, TEST_POST.tags);
    await createPage.publish();
    // With mocked mutation, the response returns { id: 'mock-post-id' }
    // The page will try to navigate to /posts/mock-post-id
    await expect(page).toHaveURL(/\/posts\//, { timeout: 15000 });
  });

  test('title and description are required', async ({ page }) => {
    const createPage = new PostCreatePage(page);
    await createPage.goto();
    await expect(createPage.titleInput).toHaveAttribute('required', '');
    await expect(createPage.descriptionInput).toHaveAttribute('required', '');
  });

  test('cancel button navigates back', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    const createPage = new PostCreatePage(page);
    await createPage.goto();
    await createPage.cancelButton.click();
    await expect(page).toHaveURL(/\/feed/);
  });
});
