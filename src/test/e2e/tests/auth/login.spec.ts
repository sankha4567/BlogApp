import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/login.page';

test.describe('Login Page', () => {
  test('displays login form elements', async ({ page }) => {
    // Use a fresh context without auth
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect(loginPage.googleButton).toBeVisible();
    await expect(loginPage.orDivider).toBeVisible();
  });

  test('shows "Sign Up" link', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await expect(loginPage.signUpLink).toBeVisible();
    await loginPage.signUpLink.click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test('shows error for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('invalid@test.com', 'wrongpassword');
    // Should show error toast
    await expect(page.getByText(/Invalid login|invalid/i)).toBeVisible({ timeout: 10000 });
  });

  test('password field has minimum length', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await expect(loginPage.passwordInput).toHaveAttribute('minlength', '8');
  });
});
