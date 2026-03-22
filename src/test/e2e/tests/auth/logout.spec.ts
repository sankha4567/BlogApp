import { test, expect } from '@playwright/test';
import { NavbarComponent } from '../../page-objects/navbar.component';
import { mockMutations } from '../../helpers/mock-mutations';

test.describe('Logout', () => {
  test.beforeEach(async ({ page }) => {
    await mockMutations(page);
  });

  test('user can log out via navbar dropdown', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    const navbar = new NavbarComponent(page);
    await navbar.logout();
    await expect(page).toHaveURL(/\/login/, { timeout: 15000 });
  });
});
