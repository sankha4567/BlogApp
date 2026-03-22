import type { Page, Locator } from '@playwright/test';

export class ProfilePage {
  readonly page: Page;
  readonly name: Locator;
  readonly bio: Locator;
  readonly editProfileButton: Locator;
  readonly postCards: Locator;
  readonly postsCount: Locator;
  readonly likesCount: Locator;
  readonly commentsCount: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.locator('h1').first();
    this.bio = page.locator('.text-gray-600, .dark\\:text-gray-400').first();
    this.editProfileButton = page.getByRole('link', { name: 'Edit Profile' });
    this.postCards = page.locator('.card');
    this.postsCount = page.getByText('Posts').locator('..');
    this.likesCount = page.getByText('Likes Received').locator('..');
    this.commentsCount = page.getByText('Comments Received').locator('..');
  }

  async goto(userId: string) {
    await this.page.goto(`/profile/${userId}`);
    await this.page.waitForLoadState('networkidle');
  }
}
