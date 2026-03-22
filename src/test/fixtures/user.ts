import type { User } from "@/types";

export function createTestUser(overrides?: Partial<User>): User {
  return {
    id: "user-1",
    email: "test@example.com",
    first_name: "John",
    last_name: "Doe",
    bio: "A test user bio",
    profile_picture_url: null,
    role: "user",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

export function createTestAdmin(overrides?: Partial<User>): User {
  return createTestUser({
    id: "admin-1",
    email: "admin@example.com",
    first_name: "Admin",
    last_name: "User",
    role: "admin",
    ...overrides,
  });
}
