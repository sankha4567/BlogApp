import type { Page } from '@playwright/test';

const SUPABASE_URL = 'https://kqswnrdttgeqruhoszdu.supabase.co';

/**
 * Intercepts Supabase mutation requests (POST, PATCH, DELETE) to prevent
 * production data modification during e2e tests. Read operations (GET)
 * are allowed through to get real data for rendering.
 */
export async function mockMutations(page: Page) {
  await page.route(`${SUPABASE_URL}/rest/v1/**`, async (route) => {
    const method = route.request().method();

    // Allow GET and HEAD requests through (read-only, safe)
    if (method === 'GET' || method === 'HEAD') {
      await route.continue();
      return;
    }

    const url = route.request().url();

    // Mock POST (create) operations
    if (method === 'POST') {
      if (url.includes('posts')) {
        await route.fulfill({
          status: 201,
          contentType: 'application/vnd.pgrst.object+json',
          body: JSON.stringify({ id: 'mock-post-id' }),
        });
      } else if (url.includes('comments')) {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify([{ id: 'mock-comment-id' }]),
        });
      } else if (url.includes('likes')) {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify([{ id: 'mock-like-id' }]),
        });
      } else {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify([{}]),
        });
      }
      return;
    }

    // Mock PATCH (update) operations
    if (method === 'PATCH') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{}]),
      });
      return;
    }

    // Mock DELETE operations
    if (method === 'DELETE') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{}]),
      });
      return;
    }

    // Default: let it through
    await route.continue();
  });

  // Mock storage uploads (prevent file writes)
  await page.route(`${SUPABASE_URL}/storage/v1/object/**`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.continue();
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ Key: 'mock/image.jpg' }),
      });
    }
  });
}
