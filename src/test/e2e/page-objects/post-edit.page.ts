import type { Page, Locator } from '@playwright/test';

export class PostEditPage {
  readonly page: Page;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly contentTextarea: Locator;
  readonly tagsInput: Locator;
  readonly saveButton: Locator;
  readonly deleteButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.locator('input[type="text"]').first();
    this.descriptionInput = page.locator('input[type="text"]').nth(1);
    this.contentTextarea = page.locator('textarea').first();
    this.tagsInput = page.getByPlaceholder('react, nextjs (comma-separated)');
    this.saveButton = page.getByRole('button', { name: 'Save Changes' });
    this.deleteButton = page.getByRole('button', { name: 'Delete Post' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  async save() { await this.saveButton.click(); }
  async cancel() { await this.cancelButton.click(); }
}
