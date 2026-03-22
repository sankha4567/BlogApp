"use client";

import { useState, useEffect, use } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { uploadImage, validateImageFile, parseTags, createPreviewUrl } from "@/lib/uploadImage";

interface EditPostPageProps {
  params: Promise<{ postId: string }>;
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const { postId } = use(params);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadPost() {
      const { data: post } = await supabase
        .from("posts")
        .select("*")
        .eq("id", postId)
        .single();

      if (post) {
        setTitle(post.title);
        setDescription(post.description);
        setContent(post.content);
        setTags(post.tags?.join(", ") || "");
        if (post.image_url) setImagePreview(post.image_url);
      }
    }
    loadPost();
  }, [postId, supabase]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateImageFile(file, 5)) {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
      setImageFile(file);
      const { url } = createPreviewUrl(file);
      setImagePreview(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let imageUrl = imagePreview;

      if (imageFile) {
        const uploaded = await uploadImage(supabase, imageFile, user.id);
        if (!uploaded) {
          setLoading(false);
          return;
        }
        imageUrl = uploaded;
      }

      const parsedTags = parseTags(tags);

      const { error } = await supabase
        .from("posts")
        .update({
          title: title.trim(),
          description: description.trim(),
          content: content.trim(),
          image_url: imageUrl,
          tags: parsedTags,
          updated_at: new Date().toISOString(),
        })
        .eq("id", postId);

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Post updated!");
      router.push(`/posts/${postId}`);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    setDeleting(true);

    try {
      const { error } = await supabase
        .from("posts")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", postId);

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Post deleted");
      router.push("/feed");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Post</h1>
          <div className="flex gap-3">
            <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm">
              {deleting ? "Deleting..." : "Delete Post"}
            </button>
            <button onClick={() => router.back()} className="btn-secondary text-sm">
              Cancel
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" required maxLength={200} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" required maxLength={300} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} className="input-field min-h-[300px] resize-y" required maxLength={50000} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Image</label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 text-center">
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                  <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); }} className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">x</button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Click to upload</p>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags</label>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className="input-field" placeholder="react, nextjs (comma-separated)" />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
