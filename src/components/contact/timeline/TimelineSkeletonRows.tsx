interface TimelineSkeletonRowsProps {
  count?: number;
}

export default function TimelineSkeletonRows({ count = 5 }: TimelineSkeletonRowsProps) {
  return (
    <div className="flex flex-col gap-1 px-3 py-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-2 animate-pulse">
          <div className="w-7 h-7 rounded-full bg-muted flex-shrink-0" />
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="h-3 bg-muted rounded w-3/4" />
            <div className="h-2.5 bg-muted rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
