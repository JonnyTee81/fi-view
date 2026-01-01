export function Skeleton({
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-slate-800/50 ${className}`}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl p-6 bg-slate-800/50 shadow-lg">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/5 rounded-full -ml-12 -mb-12"></div>
      <div className="relative space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
      </div>
    </div>
  );
}

export function SkeletonSankey() {
  return (
    <div className="p-6 rounded-lg bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="relative h-[600px] flex items-center justify-center">
          <div className="w-full space-y-6">
            {/* Left column (Income) */}
            <div className="flex justify-between">
              <div className="space-y-3">
                <Skeleton className="h-20 w-32 rounded" />
                <Skeleton className="h-16 w-32 rounded" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-24 w-32 rounded" />
                <Skeleton className="h-20 w-32 rounded" />
                <Skeleton className="h-16 w-32 rounded" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-16 w-32 rounded" />
                <Skeleton className="h-20 w-32 rounded" />
                <Skeleton className="h-24 w-32 rounded" />
                <Skeleton className="h-16 w-32 rounded" />
              </div>
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-slate-400 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                Processing data...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
