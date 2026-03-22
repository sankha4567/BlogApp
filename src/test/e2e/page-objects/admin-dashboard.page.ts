import type { Page, Locator } from '@playwright/test';

export class AdminDashboardPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly totalUsersCard: Locator;
  readonly totalPostsCard: Locator;
  readonly postsTable: Locator;
  readonly tableRows: Locator;
  readonly backToFeedLink: Locator;
  readonly deleteButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Admin Dashboard' });
    this.totalUsersCard = page.getByText('Total Active Users').locator('..');
    this.totalPostsCard = page.getByText('Total Posts').locator('..');
    this.postsTable = page.locator('table');
    this.tableRows = page.locator('tbody tr');
    this.backToFeedLink = page.getByRole('link', { name: 'Back to Feed' });
    this.deleteButtons = page.getByRole('button', { name: 'Delete' });
  }

  async goto() {
    await this.page.goto('/admin/dashboard');
    await this.page.waitForLoadState('networkidle');
  }

  async getTableRowCount() { return this.tableRows.count(); }
}
