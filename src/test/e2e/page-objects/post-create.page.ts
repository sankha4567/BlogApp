import type { Page, Locator } from '@playwright/test';

export class PostCreatePage {
  readonly page: Page;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly contentTextarea: Locator;
  readonly tagsInput: Locator;
  readonly publishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.getByPlaceholder('Enter your post title');
    this.descriptionInput = page.getByPlaceholder('A short description of your post');
    this.contentTextarea = page.getByPlaceholder('Write your post content here... (Markdown supported)');
    this.tagsInput = page.getByPlaceholder('react, nextjs, webdev (comma-separated)');
    this.publishButton = page.getByRole('button', { name: 'Publish Post' });
    this.cancelButton = page.getByText('Cancel');
  }

  async goto() {
    await this.page.goto('/posts/new');
    await this.page.waitForLoadState('networkidle');
  }

  async fillPost(title: string, description: string, content: string, tags?: string) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.contentTextarea.fill(content);
    if (tags) await this.tagsInput.fill(tags);
  }

  async publish() { await this.publishButton.click(); }
}
