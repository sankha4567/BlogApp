import type { Page, Locator } from '@playwright/test';

export class PostDetailPage {
  readonly page: Page;
  readonly title: Locator;
  readonly description: Locator;
  readonly content: Locator;
  readonly editButton: Locator;
  readonly backToFeedLink: Locator;
  readonly likeButton: Locator;
  readonly commentCount: Locator;
  readonly tags: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('h1').first();
    this.description = page.locator('article p').first();
    this.content = page.locator('.prose');
    this.editButton = page.getByRole('link', { name: 'Edit' });
    this.backToFeedLink = page.getByRole('link', { name: 'Back to Feed' });
    this.likeButton = page.locator('button').filter({ has: page.locator('svg path[d*="4.318"]') });
    this.commentCount = page.getByText(/\d+ comments?/);
    this.tags = page.locator('a[href*="/search?q="]');
  }

  async getTitle() { return this.title.textContent(); }
}
