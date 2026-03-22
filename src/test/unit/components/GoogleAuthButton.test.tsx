import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import { createMockSupabaseClient } from "@/test/mocks/supabase";
import toast from "react-hot-toast";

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

describe("GoogleAuthButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the Continue with Google button", () => {
    render(<GoogleAuthButton />);
    expect(screen.getByText("Continue with Google")).toBeInTheDocument();
  });

  it("renders the 'or' divider", () => {
    render(<GoogleAuthButton />);
    expect(screen.getByText("or")).toBeInTheDocument();
  });

  it("calls signInWithOAuth on click", async () => {
    const user = userEvent.setup();
    render(<GoogleAuthButton />);
    await user.click(screen.getByText("Continue with Google"));

    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: expect.stringContaining("/api/auth/callback"),
      },
    });
  });

  it("shows toast on error", async () => {
    mockSupabase.auth.signInWithOAuth.mockResolvedValueOnce({
      error: { message: "OAuth failed" },
    });

    const user = userEvent.setup();
    render(<GoogleAuthButton />);
    await user.click(screen.getByText("Continue with Google"));

    expect(toast.error).toHaveBeenCalledWith("OAuth failed");
  });

  it("renders the Google SVG icon", () => {
    const { container } = render(<GoogleAuthButton />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);
  });
});
