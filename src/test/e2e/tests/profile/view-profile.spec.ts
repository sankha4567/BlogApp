import { test, expect } from '@playwright/test';
import { NavbarComponent } from '../../page-objects/navbar.component';
import { ProfilePage } from '../../page-objects/profile.page';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('View Profile', () => {
  test('can navigate to own profile from navbar', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    const navbar = new NavbarComponent(page);
    await navbar.openMenu();
    await navbar.myProfileLink.click();
    await expect(page).toHaveURL(/\/profile\/.+/);
    const profilePage = new ProfilePage(page);
    await expect(profilePage.name).toBeVisible();
  });

  test('own profile shows Edit Profile button', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    const navbar = new NavbarComponent(page);
    await navbar.openMenu();
    await navbar.myProfileLink.click();
    const profilePage = new ProfilePage(page);
    await expect(profilePage.editProfileButton).toBeVisible();
  });

  test('profile shows stats section', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    const navbar = new NavbarComponent(page);
    await navbar.openMenu();
    await navbar.myProfileLink.click();
    await expect(page.locator('.text-xs').filter({ hasText: 'Posts' })).toBeVisible();
    await expect(page.getByText('Likes Received')).toBeVisible();
    await expect(page.getByText('Comments Received')).toBeVisible();
  });
});
