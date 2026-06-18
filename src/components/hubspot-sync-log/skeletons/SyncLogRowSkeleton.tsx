import { Skeleton } from "@/components/ui/skeleton"

export default function SyncLogRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-teams-border">
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <Skeleton className="h-5 w-16 rounded-full" />
      <Skeleton className="w-4 h-4 rounded shrink-0" />
    </div>
  )
}
