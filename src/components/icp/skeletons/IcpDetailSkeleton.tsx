import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function IcpDetailSkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-5 w-12 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
        <div className="flex gap-5">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>

      {/* Section header */}
      <Skeleton className="h-3 w-32" />

      {/* Accordion blocks */}
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full rounded" />
      ))}

      {/* Weights bar */}
      <div>
        <Skeleton className="h-3 w-28 mb-2" />
        <Skeleton className="h-4 w-full rounded" />
        <div className="flex gap-4 mt-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-20" />
          ))}
        </div>
      </div>

      {/* Persona / accounts */}
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i}>
          <Skeleton className="h-3 w-24 mb-3" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <Skeleton key={j} className="h-7 w-full rounded" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
