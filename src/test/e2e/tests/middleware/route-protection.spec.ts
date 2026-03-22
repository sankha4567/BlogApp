import { test, expect } from '@playwright/test';

// These tests use a fresh browser context with NO auth
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Route Protection', () => {
  test('unauthenticated user visiting /feed is redirected to /login', async ({ page }) => {
    await page.goto('/feed');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user visiting /posts/new is redirected to /login', async ({ page }) => {
    await page.goto('/posts/new');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user visiting /profile/edit is redirected to /login', async ({ page }) => {
    await page.goto('/profile/edit');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user visiting /search is redirected to /login', async ({ page }) => {
    await page.goto('/search');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user can access /login', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('unauthenticated user can access /signup', async ({ page }) => {
    await page.goto('/signup');
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
  });
});
