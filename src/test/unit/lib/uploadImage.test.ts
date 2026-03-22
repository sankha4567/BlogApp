import { describe, it, expect, vi, beforeEach } from "vitest";
import { parseTags, validateImageFile, sanitizeContent, createPreviewUrl, uploadImage } from "@/lib/uploadImage";
import toast from "react-hot-toast";

vi.mock("react-hot-toast", () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("parseTags", () => {
  it("splits comma-separated string into trimmed lowercase array", () => {
    expect(parseTags("React, NextJS, TypeScript")).toEqual(["react", "nextjs", "typescript"]);
  });

  it("filters out empty strings", () => {
    expect(parseTags("react,,, nextjs, ,")).toEqual(["react", "nextjs"]);
  });

  it("trims whitespace from tags", () => {
    expect(parseTags("  react  ,  nextjs  ")).toEqual(["react", "nextjs"]);
  });

  it("limits to maxTags entries (default 10)", () => {
    const manyTags = Array.from({ length: 15 }, (_, i) => `tag${i}`).join(",");
    expect(parseTags(manyTags)).toHaveLength(10);
  });

  it("respects custom maxTags parameter", () => {
    expect(parseTags("a,b,c,d,e", 3)).toEqual(["a", "b", "c"]);
  });

  it("returns empty array for empty string", () => {
    expect(parseTags("")).toEqual([]);
  });

  it("returns empty array for whitespace-only input", () => {
    expect(parseTags("   ,  ,  ")).toEqual([]);
  });

  it("converts tags to lowercase", () => {
    expect(parseTags("REACT,NextJs")).toEqual(["react", "nextjs"]);
  });
});

describe("validateImageFile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns true for file under size limit", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 1 * 1024 * 1024 }); // 1MB
    expect(validateImageFile(file, 5)).toBe(true);
  });

  it("returns false and shows toast for file over size limit", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 10 * 1024 * 1024 }); // 10MB
    expect(validateImageFile(file, 5)).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Image must be less than 5MB");
  });

  it("returns true for file exactly at size limit", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 5 * 1024 * 1024 }); // exactly 5MB
    expect(validateImageFile(file, 5)).toBe(true);
  });

  it("respects custom maxSizeMB parameter", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 3 * 1024 * 1024 }); // 3MB
    expect(validateImageFile(file, 2)).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Image must be less than 2MB");
  });

  it("uses default 5MB limit when maxSizeMB not specified", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 4 * 1024 * 1024 }); // 4MB
    expect(validateImageFile(file)).toBe(true);
  });
});

describe("sanitizeContent", () => {
  it("strips HTML tags from content", () => {
    expect(sanitizeContent("<script>alert('xss')</script>Hello")).toBe("Hello");
  });

  it("strips all attributes", () => {
    expect(sanitizeContent('<p onclick="alert()">Text</p>')).toBe("Text");
  });

  it("returns plain text unchanged", () => {
    expect(sanitizeContent("Just plain text")).toBe("Just plain text");
  });

  it("handles empty string", () => {
    expect(sanitizeContent("")).toBe("");
  });

  it("strips nested HTML tags", () => {
    expect(sanitizeContent("<div><b><i>content</i></b></div>")).toBe("content");
  });
});

describe("createPreviewUrl", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an object with url and revoke function", () => {
    const file = new File(["x"], "image.png", { type: "image/png" });
    const result = createPreviewUrl(file);
    expect(result).toHaveProperty("url");
    expect(result).toHaveProperty("revoke");
    expect(typeof result.revoke).toBe("function");
  });

  it("calls URL.createObjectURL with the file", () => {
    const spy = vi.spyOn(URL, "createObjectURL");
    const file = new File(["x"], "image.png", { type: "image/png" });
    createPreviewUrl(file);
    expect(spy).toHaveBeenCalledWith(file);
    spy.mockRestore();
  });

  it("revoke function calls URL.revokeObjectURL", () => {
    const spy = vi.spyOn(URL, "revokeObjectURL");
    const file = new File(["x"], "image.png", { type: "image/png" });
    const { revoke } = createPreviewUrl(file);
    revoke();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("uploadImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns public URL on successful upload", async () => {
    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: vi.fn().mockResolvedValue({ error: null }),
          getPublicUrl: vi.fn().mockReturnValue({
            data: { publicUrl: "https://example.com/image.jpg" },
          }),
        }),
      },
    };

    const file = new File(["x"], "photo.jpg", { type: "image/jpeg" });
    const result = await uploadImage(mockSupabase as any, file, "user-1");
    expect(result).toBe("https://example.com/image.jpg");
  });

  it("returns null and shows toast on upload error", async () => {
    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: vi.fn().mockResolvedValue({ error: new Error("Upload failed") }),
        }),
      },
    };

    const file = new File(["x"], "photo.jpg", { type: "image/jpeg" });
    const result = await uploadImage(mockSupabase as any, file, "user-1");
    expect(result).toBeNull();
    expect(toast.error).toHaveBeenCalledWith("Failed to upload image");
  });

  it("constructs correct file path with timestamp", async () => {
    const uploadFn = vi.fn().mockResolvedValue({ error: null });
    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: uploadFn,
          getPublicUrl: vi.fn().mockReturnValue({
            data: { publicUrl: "https://example.com/image.jpg" },
          }),
        }),
      },
    };

    const file = new File(["x"], "photo.png", { type: "image/png" });
    await uploadImage(mockSupabase as any, file, "user-1");

    const uploadedPath = uploadFn.mock.calls[0][0];
    expect(uploadedPath).toMatch(/^user-1\/\d+\.png$/);
  });
});
