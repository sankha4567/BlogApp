import { SupabaseClient } from "@supabase/supabase-js";
import DOMPurify from "isomorphic-dompurify";
import toast from "react-hot-toast";

/**
 * Uploads an image to Supabase storage and returns the public URL.
 * Returns null if upload fails.
 */
export async function uploadImage(
  supabase: SupabaseClient,
  file: File,
  path: string
): Promise<string | null> {
  const fileExt = file.name.split(".").pop();
  const fileName = `${path}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage.from("images").upload(fileName, file);
  if (error) {
    toast.error("Failed to upload image");
    return null;
  }

  const { data } = supabase.storage.from("images").getPublicUrl(fileName);
  return data.publicUrl;
}

/**
 * Validates and previews an image file. Returns the file if valid, null otherwise.
 */
export function validateImageFile(file: File, maxSizeMB: number = 5): boolean {
  if (file.size > maxSizeMB * 1024 * 1024) {
    toast.error(`Image must be less than ${maxSizeMB}MB`);
    return false;
  }
  return true;
}

/**
 * Parses a comma-separated tag string into a clean array.
 */
export function parseTags(tags: string, maxTags: number = 10): string[] {
  return tags
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0)
    .slice(0, maxTags);
}

/**
 * Sanitizes user-generated text content to prevent XSS.
 */
export function sanitizeContent(content: string): string {
  return DOMPurify.sanitize(content, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

/**
 * Creates a preview URL for a file and returns a cleanup function to revoke it.
 */
export function createPreviewUrl(file: File): { url: string; revoke: () => void } {
  const url = URL.createObjectURL(file);
  return { url, revoke: () => URL.revokeObjectURL(url) };
}
