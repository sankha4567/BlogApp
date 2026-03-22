import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetUser = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase-server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: () => mockGetUser(),
    },
    from: (...args: unknown[]) => mockFrom(...args),
  }),
}));

// Import after mocking
const { getCurrentUser } = await import("@/lib/helpers");

describe("getCurrentUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when auth user is not found", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

    const result = await getCurrentUser();
    expect(result).toBeNull();
  });

  it("returns null when profile is not found", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "test@example.com" } },
      error: null,
    });

    const chainable = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    mockFrom.mockReturnValue(chainable);

    const result = await getCurrentUser();
    expect(result).toBeNull();
  });

  it("returns user object with merged auth and profile data", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "test@example.com" } },
      error: null,
    });

    const profileData = {
      first_name: "John",
      last_name: "Doe",
      bio: "Hello world",
      profile_picture_url: "https://example.com/avatar.jpg",
      role: "user",
      created_at: "2026-01-01T00:00:00Z",
    };

    const chainable = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: profileData, error: null }),
    };
    mockFrom.mockReturnValue(chainable);

    const result = await getCurrentUser();
    expect(result).toEqual({
      id: "user-1",
      email: "test@example.com",
      first_name: "John",
      last_name: "Doe",
      bio: "Hello world",
      profile_picture_url: "https://example.com/avatar.jpg",
      role: "user",
      created_at: "2026-01-01T00:00:00Z",
    });
  });

  it("defaults missing profile fields", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: undefined } },
      error: null,
    });

    const profileData = {
      first_name: null,
      last_name: null,
      bio: null,
      profile_picture_url: null,
      role: null,
      created_at: "2026-01-01T00:00:00Z",
    };

    const chainable = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: profileData, error: null }),
    };
    mockFrom.mockReturnValue(chainable);

    const result = await getCurrentUser();
    expect(result).toEqual({
      id: "user-1",
      email: "",
      first_name: "",
      last_name: "",
      bio: "",
      profile_picture_url: null,
      role: "user",
      created_at: "2026-01-01T00:00:00Z",
    });
  });

  it("queries profiles table with user id", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-42", email: "test@example.com" } },
      error: null,
    });

    const chainable = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    mockFrom.mockReturnValue(chainable);

    await getCurrentUser();
    expect(mockFrom).toHaveBeenCalledWith("profiles");
    expect(chainable.eq).toHaveBeenCalledWith("id", "user-42");
  });
});
