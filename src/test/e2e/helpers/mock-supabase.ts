import type { Page } from '@playwright/test';

const SUPABASE_URL = 'https://kqswnrdttgeqruhoszdu.supabase.co';

const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  user_metadata: { first_name: 'Test', last_name: 'User' },
};

const mockAdminUser = {
  id: 'admin-1',
  email: 'admin@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  user_metadata: { first_name: 'Admin', last_name: 'User' },
};

const mockProfile = {
  id: 'user-1',
  first_name: 'Test',
  last_name: 'User',
  bio: 'Test bio',
  profile_picture_url: null,
  role: 'user',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const mockAdminProfile = {
  id: 'admin-1',
  first_name: 'Admin',
  last_name: 'User',
  bio: 'Admin bio',
  profile_picture_url: null,
  role: 'admin',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

const mockPosts = [
  {
    id: 'post-1',
    user_id: 'user-1',
    title: 'First Test Post',
    description: 'Description of first post',
    content: 'Full content of first test post',
    image_url: null,
    tags: ['react', 'nextjs'],
    like_count: 5,
    comment_count: 2,
    created_at: '2026-03-20T10:00:00Z',
    updated_at: '2026-03-20T10:00:00Z',
    deleted_at: null,
    author: { id: 'user-1', first_name: 'Test', last_name: 'User', profile_picture_url: null, bio: 'Test bio', role: 'user', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', email: 'test@example.com' },
  },
  {
    id: 'post-2',
    user_id: 'admin-1',
    title: 'Second Test Post',
    description: 'Description of second post',
    content: 'Full content of second test post',
    image_url: 'https://example.com/image.jpg',
    tags: ['typescript', 'testing'],
    like_count: 10,
    comment_count: 3,
    created_at: '2026-03-19T10:00:00Z',
    updated_at: '2026-03-19T10:00:00Z',
    deleted_at: null,
    author: { id: 'admin-1', first_name: 'Admin', last_name: 'User', profile_picture_url: null, bio: 'Admin bio', role: 'admin', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', email: 'admin@example.com' },
  },
];

const mockComments = [
  {
    id: 'comment-1',
    post_id: 'post-1',
    user_id: 'user-1',
    parent_comment_id: null,
    content: 'Great post!',
    created_at: '2026-03-20T12:00:00Z',
    updated_at: '2026-03-20T12:00:00Z',
    deleted_at: null,
    author: { id: 'user-1', first_name: 'Test', last_name: 'User', profile_picture_url: null },
  },
];

export async function setupMocks(page: Page, options?: { isAdmin?: boolean }) {
  const isAdmin = options?.isAdmin ?? false;
  const currentUser = isAdmin ? mockAdminUser : mockUser;
  const currentProfile = isAdmin ? mockAdminProfile : mockProfile;

  // Intercept Supabase auth endpoints
  await page.route(`${SUPABASE_URL}/auth/v1/**`, async (route) => {
    const url = route.request().url();

    if (url.includes('/user') || url.includes('/token')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: currentUser, access_token: 'mock-token', refresh_token: 'mock-refresh', expires_in: 3600 }),
      });
    } else if (url.includes('/signout') || url.includes('/logout')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: currentUser }),
      });
    }
  });

  // Intercept Supabase REST API endpoints
  await page.route(`${SUPABASE_URL}/rest/v1/**`, async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    // Profiles table
    if (url.includes('profiles')) {
      if (url.includes('id=eq.user-1') || url.includes('id=eq.admin-1')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'content-range': '0-0/1' },
          body: JSON.stringify(currentProfile),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'content-range': '0-1/2' },
          body: JSON.stringify([mockProfile, mockAdminProfile]),
        });
      }
      return;
    }

    // Comments table
    if (url.includes('comments')) {
      if (method === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'new-comment-1' }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockComments),
        });
      }
      return;
    }

    // Likes table
    if (url.includes('likes')) {
      if (method === 'DELETE') {
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      } else if (method === 'POST') {
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'like-1' }) });
      } else {
        // Check if user liked - return empty (not liked)
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(null) });
      }
      return;
    }

    // Posts table
    if (url.includes('posts')) {
      if (method === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ id: 'new-post-1' }),
        });
      } else if (method === 'PATCH') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({}),
        });
      } else if (url.includes('id=eq.post-1')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'content-range': '0-0/1' },
          body: JSON.stringify(mockPosts[0]),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'content-range': `0-${mockPosts.length - 1}/${mockPosts.length}` },
          body: JSON.stringify(mockPosts),
        });
      }
      return;
    }

    // Default: return empty array
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  // Intercept storage requests
  await page.route(`${SUPABASE_URL}/storage/v1/**`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ Key: 'test/image.jpg' }),
    });
  });
}

export { mockPosts, mockComments, mockProfile, mockAdminProfile, mockUser, mockAdminUser };
