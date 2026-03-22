import { createClient } from "@/lib/supabase-server";
import { getCurrentUser } from "@/lib/helpers";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import Image from "next/image";
import type { Post, User } from "@/types";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const query = params.q || "";
  const type = params.type || "posts";
  const page = parseInt(params.page || "1");
  const limit = 12;
  const offset = (page - 1) * limit;

  const supabase = await createClient();

  let posts: Post[] = [];
  let users: User[] = [];
  let totalCount = 0;

  if (type === "posts" && query) {
    const { data, count } = await supabase
      .from("posts")
      .select("*, author:profiles!posts_user_id_fkey(*)", { count: "exact" })
      .is("deleted_at", null)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%,content.ilike.%${query}%`)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    posts = (data || []) as Post[];
    totalCount = count || 0;
  } else if (type === "users" && query) {
    const words = query.trim().split(/\s+/).filter(Boolean);
    const filters = words
      .map((w) => `first_name.ilike.%${w}%,last_name.ilike.%${w}%`)
      .join(",");

    const { data, count } = await supabase
      .from("profiles")
      .select("*", { count: "exact" })
      .or(filters)
      .range(offset, offset + limit - 1);

    users = (data || []) as User[];
    totalCount = count || 0;
  }

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6 animate-fade-in text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">Search Results</h1>
          {query && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {totalCount} result{totalCount !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-full p-1 w-fit mx-auto animate-fade-in">
          <Link
            href={`/search?q=${encodeURIComponent(query)}&type=posts`}
            className={`px-5 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
              type === "posts"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            Posts
          </Link>
          <Link
            href={`/search?q=${encodeURIComponent(query)}&type=users`}
            className={`px-5 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
              type === "users"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            Users
          </Link>
        </div>

        {/* Results */}
        {!query ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Enter a search query to find posts or users.</p>
          </div>
        ) : type === "posts" ? (
          posts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {posts.map((post, index) => (
                <PostCard key={post.id} post={post} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
                <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">No posts found for &ldquo;{query}&rdquo;</p>
            </div>
          )
        ) : users.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u, index) => (
              <Link
                key={u.id}
                href={`/profile/${u.id}`}
                className={`flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 9)}`}
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-semibold text-lg overflow-hidden shrink-0 relative">
                  {u.profile_picture_url ? (
                    <Image src={u.profile_picture_url} alt={`${u.first_name}'s avatar`} fill sizes="48px" className="object-cover" />
                  ) : (
                    <span>{u.first_name?.[0]?.toUpperCase() || "U"}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {u.first_name} {u.last_name}
                  </p>
                  {u.bio && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{u.bio}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No users found for &ldquo;{query}&rdquo;</p>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          buildHref={(p) => `/search?q=${encodeURIComponent(query)}&type=${type}&page=${p}`}
          showPageNumbers={false}
        />
      </main>
    </div>
  );
}
