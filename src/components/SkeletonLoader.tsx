/**
 * Skeleton loader component for better perceived performance
 */

export function SkeletonLoader({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="bg-white/5 rounded-lg h-4"></div>
    </div>
  );
}

export function LinkRowSkeleton() {
  return (
    <tr className="border-b border-white/5">
      <td className="py-4 px-4">
        <SkeletonLoader className="h-4 w-32" />
        <SkeletonLoader className="h-3 w-48 mt-2" />
      </td>
      <td className="py-4 px-4">
        <SkeletonLoader className="h-4 w-24" />
      </td>
      <td className="py-4 px-4">
        <SkeletonLoader className="h-4 w-40" />
      </td>
      <td className="py-4 px-4 text-center">
        <SkeletonLoader className="h-4 w-12 mx-auto" />
      </td>
      <td className="py-4 px-4 text-center">
        <SkeletonLoader className="h-6 w-16 mx-auto rounded-lg" />
      </td>
    </tr>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl p-6">
      <SkeletonLoader className="h-6 w-32 mb-4" />
      <SkeletonLoader className="h-4 w-full mb-2" />
      <SkeletonLoader className="h-4 w-3/4 mb-2" />
      <SkeletonLoader className="h-4 w-1/2" />
    </div>
  );
}

