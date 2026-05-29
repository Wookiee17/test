import { Clock3 } from "lucide-react";

export function MethodologyTabContent() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
      <Clock3 className="w-8 h-8" />
      <p className="text-sm font-medium">Coming soon</p>
      <p className="text-xs text-center max-w-xs">
        SalesLife Methodology analysis will be available here once the feature launches.
      </p>
    </div>
  );
}
