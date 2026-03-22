import { createClient } from "@/lib/supabase-server";
import { getCurrentUser } from "@/lib/helpers";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import type { Post } from "@/types";

interface FeedPageProps {
  searchParams: Promise<{ page?: string; sort?: string }>;
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const page = parseInt(params.page || "1");
  const sort = params.sort || "newest";
  const limit = 12;
  const offset = (page - 1) * limit;

  const supabase = await createClient();

  let query = supabase
    .from("posts")
    .select("*, author:profiles!posts_user_id_fkey(*)", { count: "exact" })
    .is("deleted_at", null);

  if (sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else if (sort === "mostLiked") {
    query = query.order("like_count", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: posts, count } = await query.range(offset, offset + limit - 1);

  const totalPages = Math.ceil((count || 0) / limit);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Feed</h1>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
            {[
              { value: "newest", label: "Newest" },
              { value: "oldest", label: "Oldest" },
              { value: "mostLiked", label: "Popular" },
            ].map((option) => (
              <Link
                key={option.value}
                href={`/feed?sort=${option.value}`}
                className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                  sort === option.value
                    ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Posts Grid */}
        {posts && posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(posts as Post[]).map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-blue-300 dark:text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No posts yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Be the first to share something with the community!</p>
            <Link href="/posts/new" className="btn-primary inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Post
            </Link>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          buildHref={(p) => `/feed?page=${p}&sort=${sort}`}
        />
      </main>
    </div>
  );
}
