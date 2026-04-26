import { PostGridSkeleton } from "@/components/Skeleton";

export default function FeedLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="h-8 w-24 animate-shimmer rounded" />
          <div className="h-9 w-56 animate-shimmer rounded-full" />
        </div>
        <PostGridSkeleton count={6} />
      </main>
    </div>
  );
}
