import { test, expect } from '@playwright/test';
import { SearchPage } from '../../page-objects/search.page';
import { NavbarComponent } from '../../page-objects/navbar.component';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Search Posts', () => {
  test('search from navbar navigates to search page', async ({ page }) => {
    await page.goto('/feed');
    const navbar = new NavbarComponent(page);
    await navbar.search('test');
    await expect(page).toHaveURL(/\/search\?q=test/);
  });

  test('empty search page shows prompt', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.goto();
    await expect(searchPage.noQueryPrompt).toBeVisible();
  });

  test('search results heading is visible', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.goto('test');
    await expect(searchPage.heading).toBeVisible();
  });

  test('switching to Users tab updates URL', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.goto('test');
    await searchPage.usersTab.click();
    await expect(page).toHaveURL(/type=users/);
  });
});
