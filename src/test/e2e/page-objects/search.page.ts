import type { Page, Locator } from '@playwright/test';

export class SearchPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly resultCount: Locator;
  readonly postsTab: Locator;
  readonly usersTab: Locator;
  readonly postResults: Locator;
  readonly userResults: Locator;
  readonly emptyState: Locator;
  readonly noQueryPrompt: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Search Results' });
    this.resultCount = page.getByText(/\d+ results?/);
    this.postsTab = page.getByRole('link', { name: 'Posts' });
    this.usersTab = page.getByRole('link', { name: 'Users' });
    this.postResults = page.locator('.card');
    this.userResults = page.locator('a[href*="/profile/"]').filter({ hasText: /.+/ });
    this.emptyState = page.getByText(/No (posts|users) found/);
    this.noQueryPrompt = page.getByText('Enter a search query');
  }

  async goto(query?: string, type?: string) {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (type) params.set('type', type);
    await this.page.goto(`/search?${params.toString()}`);
    await this.page.waitForLoadState('networkidle');
  }
}
