"use client";

export function PostCardSkeleton() {
  return (
    <div className="card animate-fade-in">
      <div className="aspect-[16/10] w-full animate-shimmer rounded-none" />
      <div className="p-4 space-y-3">
        <div className="flex gap-1">
          <div className="h-4 w-12 animate-shimmer rounded-full" />
          <div className="h-4 w-16 animate-shimmer rounded-full" />
        </div>
        <div className="h-4 w-full animate-shimmer rounded" />
        <div className="h-4 w-3/4 animate-shimmer rounded" />
        <div className="h-3 w-full animate-shimmer rounded" />
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full animate-shimmer" />
            <div className="h-3 w-16 animate-shimmer rounded" />
          </div>
          <div className="flex gap-3">
            <div className="h-3 w-8 animate-shimmer rounded" />
            <div className="h-3 w-8 animate-shimmer rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-3",
  };

  return (
    <div
      className={`${sizeClasses[size]} border-gray-200 border-t-blue-600 rounded-full animate-spin`}
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20 animate-fade-in">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}
