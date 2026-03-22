import type { Page, Locator } from '@playwright/test';

export class PaginationComponent {
  readonly page: Page;
  readonly previousButton: Locator;
  readonly nextButton: Locator;
  readonly pageInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.previousButton = page.getByRole('link', { name: 'Previous' });
    this.nextButton = page.getByRole('link', { name: 'Next' });
    this.pageInfo = page.getByText(/Page \d+ of \d+/);
  }

  async goToNext() { await this.nextButton.click(); }
  async goToPrevious() { await this.previousButton.click(); }
}
