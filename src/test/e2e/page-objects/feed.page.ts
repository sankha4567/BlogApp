import type { Page, Locator } from '@playwright/test';

export class FeedPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly postCards: Locator;
  readonly newestTab: Locator;
  readonly oldestTab: Locator;
  readonly popularTab: Locator;
  readonly emptyState: Locator;
  readonly createPostLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Feed' });
    this.postCards = page.locator('.card');
    this.newestTab = page.getByRole('link', { name: 'Newest' });
    this.oldestTab = page.getByRole('link', { name: 'Oldest' });
    this.popularTab = page.getByRole('link', { name: 'Popular' });
    this.emptyState = page.getByText('No posts yet');
    this.createPostLink = page.getByRole('link', { name: 'Create Post' });
  }

  async goto() {
    await this.page.goto('/feed');
    await this.page.waitForLoadState('networkidle');
  }

  async getPostCount() { return this.postCards.count(); }

  async clickPostCard(index: number) { await this.postCards.nth(index).click(); }
}
