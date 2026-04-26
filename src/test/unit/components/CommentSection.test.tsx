import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CommentSection from "@/components/CommentSection";
import { createMockSupabaseClient } from "@/test/mocks/supabase";
import toast from "react-hot-toast";

vi.mock("react-hot-toast", () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const testComments = [
  {
    id: "c1",
    post_id: "post-1",
    user_id: "user-1",
    parent_comment_id: null,
    content: "Great post!",
    created_at: "2026-01-15T12:00:00Z",
    updated_at: "2026-01-15T12:00:00Z",
    deleted_at: null,
    author: { id: "user-1", first_name: "John", last_name: "Doe", profile_picture_url: null },
  },
  {
    id: "c2",
    post_id: "post-1",
    user_id: "user-2",
    parent_comment_id: null,
    content: "Thanks for sharing!",
    created_at: "2026-01-15T13:00:00Z",
    updated_at: "2026-01-15T13:00:00Z",
    deleted_at: null,
    author: { id: "user-2", first_name: "Jane", last_name: "Smith", profile_picture_url: null },
  },
];

let mockQueryResult: { data: typeof testComments | null; error: null };

vi.mock("@/lib/supabase-browser", () => ({
  createClient: () => {
    const mockSupabase = createMockSupabaseClient();

    // Override from() to return chainable builder that resolves to our comments
    const chainable = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      then: (resolve: (v: unknown) => void) =>
        Promise.resolve(mockQueryResult).then(resolve),
    };
    mockSupabase.from = vi.fn().mockReturnValue(chainable);

    return mockSupabase;
  },
}));

describe("CommentSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQueryResult = { data: testComments, error: null };
  });

  it("renders the Comments heading", () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    expect(screen.getByText("Comments")).toBeInTheDocument();
  });

  it("renders the comment form", () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    expect(screen.getByPlaceholderText("Write a comment...")).toBeInTheDocument();
    expect(screen.getByText("Post Comment")).toBeInTheDocument();
  });

  it("disables Post Comment button when textarea is empty", () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    const button = screen.getByText("Post Comment");
    expect(button).toBeDisabled();
  });

  it("renders comments after loading", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      expect(screen.getByText("Great post!")).toBeInTheDocument();
      expect(screen.getByText("Thanks for sharing!")).toBeInTheDocument();
    });
  });

  it("renders author names on comments", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    });
  });

  it("shows Edit button only for own comments", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      // user-1 authored c1, so Edit should appear once
      const editButtons = screen.getAllByText("Edit");
      expect(editButtons).toHaveLength(1);
    });
  });

  it("shows Delete for own comments (user)", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      // user-1 can only delete their own comment (c1)
      const deleteButtons = screen.getAllByText("Delete");
      expect(deleteButtons).toHaveLength(1);
    });
  });

  it("admin can delete all comments but only edit own", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="admin" />
    );
    await waitFor(() => {
      // Admin (user-1) can delete both, but edit only own (c1)
      const deleteButtons = screen.getAllByText("Delete");
      expect(deleteButtons).toHaveLength(2);
      const editButtons = screen.getAllByText("Edit");
      expect(editButtons).toHaveLength(1);
    });
  });

  it("shows Reply button on comments", async () => {
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      const replyButtons = screen.getAllByText("Reply");
      expect(replyButtons).toHaveLength(2);
    });
  });

  it("shows no comments message when empty", async () => {
    mockQueryResult = { data: [], error: null };
    render(
      <CommentSection postId="post-1" currentUser={{ id: "user-1", first_name: "Test", last_name: "User", profile_picture_url: null }} userRole="user" />
    );
    await waitFor(() => {
      expect(
        screen.getByText("No comments yet. Be the first to comment!")
      ).toBeInTheDocument();
    });
  });
});
