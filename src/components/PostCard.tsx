"use client";

import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import type { Post } from "@/types";

interface PostCardProps {
  post: Post;
  index?: number;
}

export default function PostCard({ post, index = 0 }: PostCardProps) {
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  return (
    <div
      className={`card group hover:shadow-lg dark:hover:shadow-gray-900/50 hover:-translate-y-1 transition-all duration-300 animate-fade-in-up stagger-${Math.min(index + 1, 9)}`}
    >
      {/* Image */}
      <Link href={`/posts/${post.id}`}>
        <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-gray-800 relative">
          {post.image_url ? (
            <Image
              src={post.image_url}
              alt={post.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950 dark:via-indigo-950 dark:to-purple-950 flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-200 dark:text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-semibold rounded-full uppercase tracking-wide"
              >
                {tag}
              </span>
            ))}
            {post.tags.length > 3 && (
              <span className="px-2 py-0.5 text-gray-400 dark:text-gray-500 text-[10px] font-medium">
                +{post.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <Link href={`/posts/${post.id}`}>
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-1">
            {post.title}
          </h2>
        </Link>

        {/* Description */}
        <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">{post.description}</p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
          <Link
            href={`/profile/${post.author?.id}`}
            className="flex items-center gap-1.5 group/author min-w-0"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-semibold text-[10px] overflow-hidden shrink-0 relative">
              {post.author?.profile_picture_url ? (
                <Image
                  src={post.author.profile_picture_url}
                  alt={post.author.first_name}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              ) : (
                <span>{post.author?.first_name?.[0]?.toUpperCase() || "U"}</span>
              )}
            </div>
            <span className="text-xs text-gray-600 dark:text-gray-400 group-hover/author:text-blue-600 dark:group-hover/author:text-blue-400 transition-colors truncate">
              {post.author?.first_name} {post.author?.last_name?.[0]}.
            </span>
          </Link>

          <div className="flex items-center gap-3 text-gray-400 dark:text-gray-500 shrink-0">
            <span className="flex items-center gap-0.5 text-xs">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {post.like_count}
            </span>
            <span className="flex items-center gap-0.5 text-xs">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {post.comment_count}
            </span>
            <span className="text-[10px] hidden sm:inline">{timeAgo}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
