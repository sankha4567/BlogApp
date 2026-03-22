import type { Page, Locator } from '@playwright/test';

export class NavbarComponent {
  readonly page: Page;
  readonly logo: Locator;
  readonly searchInput: Locator;
  readonly newPostButton: Locator;
  readonly adminLink: Locator;
  readonly themeToggle: Locator;
  readonly avatarButton: Locator;
  readonly myProfileLink: Locator;
  readonly settingsLink: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.locator('nav').getByRole('link', { name: 'BlogHub' });
    this.searchInput = page.getByPlaceholder('Search posts, tags, or users...').first();
    this.newPostButton = page.getByRole('link', { name: 'New Post' }).first();
    this.adminLink = page.getByRole('link', { name: 'Admin' }).first();
    this.themeToggle = page.getByRole('button', { name: 'Toggle theme' });
    this.avatarButton = page.locator('nav .relative > button');
    this.myProfileLink = page.getByRole('link', { name: 'My Profile' });
    this.settingsLink = page.getByRole('link', { name: 'Settings' });
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' });
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  async openMenu() { await this.avatarButton.click(); }

  async logout() {
    await this.openMenu();
    await this.signOutButton.click();
  }

  async toggleTheme() { await this.themeToggle.click(); }
}
