import { test, expect } from '@playwright/test';
import { NavbarComponent } from '../../page-objects/navbar.component';
import { mockMutations } from '../../helpers/mock-mutations';

test.beforeEach(async ({ page }) => {
  await mockMutations(page);
});

test.describe('Dark/Light Mode', () => {
  test('theme toggle button is present', async ({ page }) => {
    await page.goto('/feed');
    const navbar = new NavbarComponent(page);
    await expect(navbar.themeToggle).toBeVisible();
  });

  test('clicking toggle adds dark class to html', async ({ page }) => {
    await page.goto('/feed');
    const navbar = new NavbarComponent(page);

    // Get current theme state
    const htmlElement = page.locator('html');
    const currentClass = await htmlElement.getAttribute('class') || '';

    await navbar.toggleTheme();

    // Class should have changed
    const newClass = await htmlElement.getAttribute('class') || '';
    expect(newClass).not.toEqual(currentClass);
  });

  test('theme persists across page navigation', async ({ page }) => {
    await page.goto('/feed');
    const navbar = new NavbarComponent(page);

    // Set to dark mode
    const htmlElement = page.locator('html');
    const initialClass = await htmlElement.getAttribute('class') || '';
    if (!initialClass.includes('dark')) {
      await navbar.toggleTheme();
    }

    // Navigate to another page
    await page.goto('/posts/new');
    const classAfterNav = await htmlElement.getAttribute('class') || '';
    expect(classAfterNav).toContain('dark');
  });
});
