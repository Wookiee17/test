import { Skeleton } from "@/components/ui/skeleton";

function StageCardSkeleton() {
  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
      {/* Card header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-4 h-4 rounded" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-4 w-10" />
      </div>
      {/* Stage rows */}
      <div className="space-y-3">
        {[80, 65, 75, 55, 70, 60].map((w, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-4 h-4 rounded" />
            <Skeleton className="w-2.5 h-2.5 rounded-full" />
            <Skeleton className="h-3" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FiltersTabSkeleton() {
  return (
    <div>
      {/* Filter pill row */}
      <div className="flex items-center gap-2 mb-5">
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-8 rounded-full" />
      </div>

      {/* Ownership scope row */}
      <div className="flex items-center gap-3 mb-4 p-3 rounded-lg border border-teams-divider bg-teams-hover">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-32 rounded-md" />
      </div>

      {/* Two-column stage cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StageCardSkeleton />
        <StageCardSkeleton />
      </div>
    </div>
  );
}
