import type { Comment } from "@/types";
import { createTestUser } from "./user";

export function createTestComment(overrides?: Partial<Comment>): Comment {
  return {
    id: "comment-1",
    post_id: "post-1",
    user_id: "user-1",
    parent_comment_id: null,
    content: "This is a test comment.",
    created_at: "2026-01-15T12:00:00Z",
    updated_at: "2026-01-15T12:00:00Z",
    deleted_at: null,
    author: createTestUser(),
    ...overrides,
  };
}
