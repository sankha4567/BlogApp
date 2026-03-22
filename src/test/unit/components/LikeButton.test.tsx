import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LikeButton from "@/components/LikeButton";
import { createMockSupabaseClient } from "@/test/mocks/supabase";

const mockSupabase = createMockSupabaseClient();

vi.mock("@/lib/supabase-browser", () => ({
  createClient: () => mockSupabase,
}));

vi.mock("react-hot-toast", () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("LikeButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders initial count", () => {
    render(<LikeButton postId="post-1" initialLiked={false} initialCount={5} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders in unliked state", () => {
    render(<LikeButton postId="post-1" initialLiked={false} initialCount={0} />);
    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-gray-100");
  });

  it("renders in liked state", () => {
    render(<LikeButton postId="post-1" initialLiked={true} initialCount={3} />);
    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-red-50");
  });

  it("optimistically increments count on click when unliked", async () => {
    const user = userEvent.setup();
    render(<LikeButton postId="post-1" initialLiked={false} initialCount={5} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByText("6")).toBeInTheDocument();
  });

  it("optimistically decrements count on click when liked", async () => {
    const user = userEvent.setup();
    render(<LikeButton postId="post-1" initialLiked={true} initialCount={5} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("renders the heart SVG", () => {
    const { container } = render(
      <LikeButton postId="post-1" initialLiked={false} initialCount={0} />
    );
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
  });
});
