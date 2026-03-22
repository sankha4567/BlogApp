import type { Post } from "@/types";
import { createTestUser } from "./user";

export function createTestPost(overrides?: Partial<Post>): Post {
  return {
    id: "post-1",
    user_id: "user-1",
    title: "Test Post Title",
    description: "A short description of the test post",
    content: "This is the full content of the test post.",
    image_url: null,
    tags: ["react", "nextjs"],
    like_count: 5,
    comment_count: 3,
    created_at: "2026-01-15T10:00:00Z",
    updated_at: "2026-01-15T10:00:00Z",
    deleted_at: null,
    author: createTestUser(),
    ...overrides,
  };
}
