export default function AdminLoading() {
  return (
    <div className="space-y-6 px-4 py-8">
      {/* Title Skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 rounded-lg bg-white/5 skeleton-shimmer" />
        <div className="h-4 w-64 rounded-lg bg-white/5 skeleton-shimmer" />
      </div>

      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="glass-card h-28 border-white/5 bg-white/[0.02] skeleton-shimmer" />
        ))}
      </div>

      {/* Filter Bar Skeleton */}
      <div className="glass-card h-16 border-white/5 bg-white/[0.02] skeleton-shimmer" />

      {/* Table Rows Skeleton */}
      <div className="space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass-card h-16 border-white/5 bg-white/[0.02] skeleton-shimmer" />
        ))}
      </div>
    </div>
  );
}
