import { Skeleton } from "@/components/ui/skeleton";

export default function HandoffConfigSkeleton() {
  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="w-8 h-8 rounded-lg" />
        <Skeleton className="h-4 w-44" />
      </div>

      {/* Description */}
      <div className="space-y-2 mb-6">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>

      {/* Section label */}
      <Skeleton className="h-2.5 w-56 mb-3" />

      {/* Condition rows */}
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-teams/50">
            <Skeleton className="h-4 w-24 shrink-0" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
