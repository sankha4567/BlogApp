import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import PostCard from "@/components/PostCard";
import { createTestPost } from "@/test/fixtures/post";
import { createTestUser } from "@/test/fixtures/user";

describe("PostCard", () => {
  it("renders post title", () => {
    const post = createTestPost({ title: "My Amazing Post" });
    render(<PostCard post={post} />);
    expect(screen.getByText("My Amazing Post")).toBeInTheDocument();
  });

  it("renders post description", () => {
    const post = createTestPost({ description: "A great description" });
    render(<PostCard post={post} />);
    expect(screen.getByText("A great description")).toBeInTheDocument();
  });

  it("renders author name", () => {
    const author = createTestUser({ first_name: "Jane", last_name: "Smith" });
    const post = createTestPost({ author });
    render(<PostCard post={post} />);
    expect(screen.getByText("Jane S.")).toBeInTheDocument();
  });

  it("renders like count", () => {
    const post = createTestPost({ like_count: 42 });
    render(<PostCard post={post} />);
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders comment count", () => {
    const post = createTestPost({ comment_count: 7 });
    render(<PostCard post={post} />);
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("links to post detail page", () => {
    const post = createTestPost({ id: "abc-123" });
    render(<PostCard post={post} />);
    const links = screen.getAllByRole("link");
    const postLinks = links.filter((link) => link.getAttribute("href") === "/posts/abc-123");
    expect(postLinks.length).toBeGreaterThan(0);
  });

  it("links to author profile", () => {
    const author = createTestUser({ id: "author-42" });
    const post = createTestPost({ author });
    render(<PostCard post={post} />);
    const profileLink = screen.getByText("John D.").closest("a");
    expect(profileLink).toHaveAttribute("href", "/profile/author-42");
  });

  it("renders up to 3 tags", () => {
    const post = createTestPost({ tags: ["react", "nextjs", "typescript", "tailwind"] });
    render(<PostCard post={post} />);
    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("nextjs")).toBeInTheDocument();
    expect(screen.getByText("typescript")).toBeInTheDocument();
    expect(screen.queryByText("tailwind")).not.toBeInTheDocument();
  });

  it("shows overflow count when more than 3 tags", () => {
    const post = createTestPost({ tags: ["a", "b", "c", "d", "e"] });
    render(<PostCard post={post} />);
    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("does not show tags section when tags array is empty", () => {
    const post = createTestPost({ tags: [] });
    const { container } = render(<PostCard post={post} />);
    // No tag spans should exist
    const tagSpans = container.querySelectorAll(".rounded-full.uppercase");
    expect(tagSpans).toHaveLength(0);
  });

  it("renders image when image_url is provided", () => {
    const post = createTestPost({ image_url: "https://example.com/photo.jpg" });
    render(<PostCard post={post} />);
    const img = screen.getByAltText("Test Post Title");
    expect(img).toHaveAttribute("src", "https://example.com/photo.jpg");
  });

  it("renders placeholder when no image_url", () => {
    const post = createTestPost({ image_url: null });
    render(<PostCard post={post} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("shows author initial when no profile picture", () => {
    const author = createTestUser({ first_name: "Zara", profile_picture_url: null });
    const post = createTestPost({ author });
    render(<PostCard post={post} />);
    expect(screen.getByText("Z")).toBeInTheDocument();
  });
});
