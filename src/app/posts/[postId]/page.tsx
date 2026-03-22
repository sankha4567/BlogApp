import { createClient } from "@/lib/supabase-server";
import { getCurrentUser } from "@/lib/helpers";
import { redirect, notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import LikeButton from "@/components/LikeButton";
import CommentSection from "@/components/CommentSection";
import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow, format } from "date-fns";
import { sanitizeContent } from "@/lib/uploadImage";
import type { Metadata } from "next";
import type { Post } from "@/types";

interface PostDetailProps {
  params: Promise<{ postId: string }>;
}

export async function generateMetadata({ params }: PostDetailProps): Promise<Metadata> {
  const { postId } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("posts")
    .select("title, description, image_url")
    .eq("id", postId)
    .is("deleted_at", null)
    .single();

  if (!post) return { title: "Post Not Found" };

  return {
    title: `${post.title} | BlogHub`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      ...(post.image_url && { images: [post.image_url] }),
    },
  };
}

export default async function PostDetailPage({ params }: PostDetailProps) {
  const { postId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  // Fetch post with author
  const { data: post } = await supabase
    .from("posts")
    .select("*, author:profiles!posts_user_id_fkey(*)")
    .eq("id", postId)
    .is("deleted_at", null)
    .single();

  if (!post) notFound();

  // Check if user liked this post
  const { data: userLike } = await supabase
    .from("likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .single();

  const isLiked = !!userLike;
  const isAuthor = post.user_id === user.id;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar user={user} />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Back button */}
        <Link href="/feed" className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mb-6 shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Feed
        </Link>

        <article className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Post Image */}
          {post.image_url && (
            <div className="w-full aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800 relative">
              <Image src={post.image_url} alt={post.title} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" priority />
            </div>
          )}

          <div className="p-6 sm:p-8">
            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag: string) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}&type=posts`}
                    className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">{post.title}</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">{post.description}</p>

            {/* Author Info */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
              <Link href={`/profile/${post.author?.id}`} className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold overflow-hidden relative">
                  {post.author?.profile_picture_url ? (
                    <Image src={post.author.profile_picture_url} alt={`${post.author.first_name}'s avatar`} fill sizes="40px" className="object-cover" />
                  ) : (
                    <span>{post.author?.first_name?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 transition-colors">
                    {post.author?.first_name} {post.author?.last_name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {format(new Date(post.created_at), "MMM d, yyyy")} ({formatDistanceToNow(new Date(post.created_at), { addSuffix: true })})
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-3">
                {isAuthor && (
                  <Link href={`/posts/${post.id}/edit`} className="btn-secondary text-sm">
                    Edit
                  </Link>
                )}
              </div>
            </div>

            {/* Post Content */}
            <div className="prose max-w-none mb-8 whitespace-pre-wrap text-gray-800 dark:text-gray-200 leading-relaxed">
              {sanitizeContent(post.content)}
            </div>

            {/* Like Section */}
            <div className="flex items-center gap-4 py-4 border-t border-gray-100 dark:border-gray-800">
              <LikeButton postId={post.id} initialLiked={isLiked} initialCount={post.like_count} />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {post.comment_count} comment{post.comment_count !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        <div className="mt-6">
          <CommentSection postId={post.id} currentUserId={user.id} userRole={user.role} />
        </div>
      </main>
    </div>
  );
}
