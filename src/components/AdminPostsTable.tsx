"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { format } from "date-fns";
import Link from "next/link";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface Post {
  id: string;
  title: string;
  like_count: number;
  comment_count: number;
  created_at: string;
  author: {
    id: string;
    first_name: string;
    last_name: string;
  };
}

export default function AdminPostsTable({ posts }: { posts: Post[] }) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const supabase = createClient();
  const router = useRouter();

  const handleDelete = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) return;
    setDeletingId(postId);

    const { data, error } = await supabase
      .from("posts")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", postId)
      .select("id");

    if (error || !data || data.length === 0) {
      toast.error("Failed to delete post");
    } else {
      toast.success("Post deleted");
      router.refresh();
    }
    setDeletingId(null);
  };

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">No posts found.</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Author</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Likes</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Comments</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
          {posts.map((post) => (
            <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              <td className="px-6 py-4">
                <Link href={`/posts/${post.id}`} className="text-sm font-medium text-gray-900 dark:text-gray-100 hover:text-blue-600 line-clamp-1">
                  {post.title}
                </Link>
              </td>
              <td className="px-6 py-4">
                <Link href={`/profile/${post.author?.id}`} className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600">
                  {post.author?.first_name} {post.author?.last_name}
                </Link>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {format(new Date(post.created_at), "MMM d, yyyy")}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{post.like_count}</td>
              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{post.comment_count}</td>
              <td className="px-6 py-4 text-right">
                <button
                  onClick={() => handleDelete(post.id)}
                  disabled={deletingId === post.id}
                  className="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                >
                  {deletingId === post.id ? "Deleting..." : "Delete"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
