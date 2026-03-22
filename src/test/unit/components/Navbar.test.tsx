import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar from "@/components/Navbar";
import { createTestUser, createTestAdmin } from "@/test/fixtures/user";
import { createMockSupabaseClient } from "@/test/mocks/supabase";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    back: vi.fn(),
    refresh: mockRefresh,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/feed",
}));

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

vi.mock("@/components/ThemeToggle", () => ({
  default: () => <div data-testid="theme-toggle">ThemeToggle</div>,
}));

const regularUser = {
  id: "user-1",
  email: "john@example.com",
  first_name: "John",
  last_name: "Doe",
  role: "user",
  profile_picture_url: null,
};

const adminUser = {
  id: "admin-1",
  email: "admin@example.com",
  first_name: "Admin",
  last_name: "User",
  role: "admin",
  profile_picture_url: null,
};

describe("Navbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the BlogHub logo", () => {
    render(<Navbar user={regularUser} />);
    expect(screen.getByText("BlogHub")).toBeInTheDocument();
  });

  it("links logo to /feed", () => {
    render(<Navbar user={regularUser} />);
    const logo = screen.getByText("BlogHub").closest("a");
    expect(logo).toHaveAttribute("href", "/feed");
  });

  it("renders New Post link", () => {
    render(<Navbar user={regularUser} />);
    expect(screen.getByText("New Post")).toBeInTheDocument();
  });

  it("renders the theme toggle", () => {
    render(<Navbar user={regularUser} />);
    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("renders user initial when no profile picture", () => {
    render(<Navbar user={regularUser} />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });

  it("shows Admin link for admin users", () => {
    render(<Navbar user={adminUser} />);
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("does not show Admin link for regular users", () => {
    render(<Navbar user={regularUser} />);
    expect(screen.queryByText("Admin")).not.toBeInTheDocument();
  });

  it("opens dropdown menu on avatar click", async () => {
    const user = userEvent.setup();
    render(<Navbar user={regularUser} />);

    // Click the avatar button (has the initial "J")
    const avatarButton = screen.getByText("J").closest("button")!;
    await user.click(avatarButton);

    expect(screen.getByText("My Profile")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Sign Out")).toBeInTheDocument();
  });

  it("shows user name and email in dropdown", async () => {
    const user = userEvent.setup();
    render(<Navbar user={regularUser} />);

    const avatarButton = screen.getByText("J").closest("button")!;
    await user.click(avatarButton);

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();
  });

  it("links My Profile to user profile page", async () => {
    const user = userEvent.setup();
    render(<Navbar user={regularUser} />);

    const avatarButton = screen.getByText("J").closest("button")!;
    await user.click(avatarButton);

    const profileLink = screen.getByText("My Profile").closest("a");
    expect(profileLink).toHaveAttribute("href", "/profile/user-1");
  });

  it("calls signOut and navigates on logout", async () => {
    const user = userEvent.setup();
    render(<Navbar user={regularUser} />);

    const avatarButton = screen.getByText("J").closest("button")!;
    await user.click(avatarButton);
    await user.click(screen.getByText("Sign Out"));

    expect(mockSupabase.auth.signOut).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/login");
  });

  it("renders search input", () => {
    render(<Navbar user={regularUser} />);
    const searchInputs = screen.getAllByPlaceholderText("Search posts, tags, or users...");
    expect(searchInputs.length).toBeGreaterThan(0);
  });
});
