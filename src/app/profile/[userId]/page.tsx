import { createClient } from "@/lib/supabase-server";
import { getCurrentUser } from "@/lib/helpers";
import { redirect, notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import type { Metadata } from "next";
import type { Post, User } from "@/types";

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { userId } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, bio")
    .eq("id", userId)
    .single();

  if (!profile) return { title: "User Not Found" };

  const name = `${profile.first_name} ${profile.last_name}`;
  return {
    title: `${name} | BlogHub`,
    description: profile.bio || `${name}'s profile on BlogHub`,
    openGraph: {
      title: name,
      description: profile.bio || `${name}'s profile on BlogHub`,
    },
  };
}

export default async function ProfilePage({ params, searchParams }: ProfilePageProps) {
  const { userId } = await params;
  const sp = await searchParams;
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const supabase = await createClient();

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (!profile) notFound();

  const page = parseInt(sp.page || "1");
  const sort = sp.sort || "newest";
  const limit = 6;
  const offset = (page - 1) * limit;

  // Fetch user's posts with count — single query for both posts and stats
  let postsQuery = supabase
    .from("posts")
    .select("*, author:profiles!posts_user_id_fkey(*)", { count: "exact" })
    .eq("user_id", userId)
    .is("deleted_at", null);

  if (sort === "oldest") {
    postsQuery = postsQuery.order("created_at", { ascending: true });
  } else if (sort === "mostLiked") {
    postsQuery = postsQuery.order("like_count", { ascending: false });
  } else {
    postsQuery = postsQuery.order("created_at", { ascending: false });
  }

  // Fetch paginated posts and all stats in parallel (2 queries instead of 4)
  const [paginatedResult, statsResult] = await Promise.all([
    postsQuery.range(offset, offset + limit - 1),
    supabase
      .from("posts")
      .select("like_count, comment_count")
      .eq("user_id", userId)
      .is("deleted_at", null),
  ]);

  const posts = (paginatedResult.data || []) as Post[];
  const postCount = paginatedResult.count || 0;

  const statsData = statsResult.data || [];
  const totalPosts = statsData.length;
  const totalLikes = statsData.reduce((sum: number, p: { like_count: number }) => sum + (p.like_count || 0), 0);
  const totalComments = statsData.reduce((sum: number, p: { comment_count: number }) => sum + (p.comment_count || 0), 0);

  const totalPages = Math.ceil(postCount / limit);
  const isOwnProfile = currentUser.id === userId;
  const typedProfile = profile as User;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar user={currentUser} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-3xl overflow-hidden shrink-0 relative">
              {typedProfile.profile_picture_url ? (
                <Image src={typedProfile.profile_picture_url} alt={`${typedProfile.first_name}'s avatar`} fill sizes="96px" className="object-cover" />
              ) : (
                <span>{typedProfile.first_name?.[0]?.toUpperCase() || "U"}</span>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {typedProfile.first_name} {typedProfile.last_name}
              </h1>
              {typedProfile.bio && <p className="text-gray-600 dark:text-gray-400 mt-1">{typedProfile.bio}</p>}
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                Joined {format(new Date(typedProfile.created_at), "MMMM yyyy")}
              </p>

              {/* Stats */}
              <div className="flex gap-6 mt-4 justify-center sm:justify-start">
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalPosts}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Posts</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalLikes}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Likes Received</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{totalComments}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Comments Received</p>
                </div>
              </div>
            </div>

            {isOwnProfile && (
              <Link href="/profile/edit" className="btn-secondary text-sm shrink-0">
                Edit Profile
              </Link>
            )}
          </div>
        </div>

        {/* User's Posts */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Posts</h2>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
            {[
              { value: "newest", label: "Newest" },
              { value: "oldest", label: "Oldest" },
              { value: "mostLiked", label: "Popular" },
            ].map((option) => (
              <Link
                key={option.value}
                href={`/profile/${userId}?sort=${option.value}`}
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

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post: Post, index: number) => (
              <PostCard key={post.id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            {isOwnProfile ? "You haven't published any posts yet." : "This user hasn't published any posts yet."}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          buildHref={(p) => `/profile/${userId}?page=${p}&sort=${sort}`}
          showPageNumbers={false}
        />
      </main>
    </div>
  );
}
