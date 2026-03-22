import { PageLoader } from "@/components/Skeleton";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <PageLoader />
    </div>
  );
}
