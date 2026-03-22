import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import AdminPostsTable from "@/components/AdminPostsTable";
import { createMockSupabaseClient } from "@/test/mocks/supabase";

vi.mock("@/lib/supabase-browser", () => ({
  createClient: () => createMockSupabaseClient(),
}));

vi.mock("react-hot-toast", () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const testPosts = [
  {
    id: "post-1",
    title: "First Post",
    like_count: 10,
    comment_count: 5,
    created_at: "2026-01-15T10:00:00Z",
    author: { id: "user-1", first_name: "John", last_name: "Doe" },
  },
  {
    id: "post-2",
    title: "Second Post",
    like_count: 3,
    comment_count: 1,
    created_at: "2026-02-20T14:00:00Z",
    author: { id: "user-2", first_name: "Jane", last_name: "Smith" },
  },
];

describe("AdminPostsTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows 'No posts found' when posts array is empty", () => {
    render(<AdminPostsTable posts={[]} />);
    expect(screen.getByText("No posts found.")).toBeInTheDocument();
  });

  it("renders table headers", () => {
    render(<AdminPostsTable posts={testPosts} />);
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Author")).toBeInTheDocument();
    expect(screen.getByText("Date")).toBeInTheDocument();
    expect(screen.getByText("Likes")).toBeInTheDocument();
    expect(screen.getByText("Comments")).toBeInTheDocument();
    expect(screen.getByText("Actions")).toBeInTheDocument();
  });

  it("renders post titles", () => {
    render(<AdminPostsTable posts={testPosts} />);
    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });

  it("renders author names", () => {
    render(<AdminPostsTable posts={testPosts} />);
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("renders like and comment counts", () => {
    render(<AdminPostsTable posts={testPosts} />);
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("renders formatted dates", () => {
    render(<AdminPostsTable posts={testPosts} />);
    expect(screen.getByText("Jan 15, 2026")).toBeInTheDocument();
    expect(screen.getByText("Feb 20, 2026")).toBeInTheDocument();
  });

  it("renders Delete button for each post", () => {
    render(<AdminPostsTable posts={testPosts} />);
    const deleteButtons = screen.getAllByText("Delete");
    expect(deleteButtons).toHaveLength(2);
  });

  it("links post titles to post detail pages", () => {
    render(<AdminPostsTable posts={testPosts} />);
    const firstPostLink = screen.getByText("First Post").closest("a");
    expect(firstPostLink).toHaveAttribute("href", "/posts/post-1");
  });

  it("links author names to profile pages", () => {
    render(<AdminPostsTable posts={testPosts} />);
    const authorLink = screen.getByText("John Doe").closest("a");
    expect(authorLink).toHaveAttribute("href", "/profile/user-1");
  });
});
