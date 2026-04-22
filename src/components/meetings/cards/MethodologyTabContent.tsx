import { FlaskConical } from "lucide-react";

export default function MethodologyTabContent() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
      <FlaskConical className="w-10 h-10 text-muted-foreground" />
      <div>
        <p className="font-medium text-sm">Coming soon</p>
        <p className="text-xs text-muted-foreground mt-1">
          SalesLife methodology analysis will appear here once available
        </p>
      </div>
    </div>
  );
}
