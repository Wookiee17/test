import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function IcpSegmentCardSkeleton() {
  return (
    <div className="px-4 py-3 border-b border-teams-divider">
      <div className="flex items-center gap-2 mb-1">
        <Skeleton className="h-4 w-28 flex-1" />
        <Skeleton className="h-4 w-8 rounded-full" />
        <Skeleton className="h-4 w-10 rounded-full" />
      </div>
      <div className="flex gap-3 mt-1">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}
