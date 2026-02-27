import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiStageItem } from "../role-config.data";

const STAGE_DOT_COLORS: Record<string, string> = {
  subscriber: "bg-gray-400",
  lead: "bg-blue-400",
  mql: "bg-indigo-400",
  sql: "bg-violet-400",
  opportunity: "bg-emerald-400",
  customer: "bg-green-400",
  evangelist: "bg-amber-400",
};

function getDotColor(stage: ApiStageItem): string {
  return STAGE_DOT_COLORS[stage.crmLeadStageId ?? ""] ?? "bg-gray-400";
}

interface ContactLifecycleCardProps {
  stages: ApiStageItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export default function ContactLifecycleCard({ stages, selectedIds, onToggle }: ContactLifecycleCardProps) {
  const list = stages.slice().sort((a, b) => a.displayOrder - b.displayOrder);
  const count = selectedIds.length;
  const total = list.length;

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Contact Lifecycle</h3>
        </div>
        <span
          className={cn(
            "text-xs font-medium px-2 py-0.5 rounded-full",
            count > 0 ? "bg-emerald-500/15 text-emerald-400" : "text-muted-foreground"
          )}
        >
          {count}/{total}
        </span>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No lifecycle stages configured.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((stage) => (
            <label
              key={stage.id}
              htmlFor={`lifecycle-${stage.id}`}
              className="flex items-center gap-3 cursor-pointer text-sm group"
            >
              <Checkbox
                id={`lifecycle-${stage.id}`}
                checked={selectedIds.includes(stage.id)}
                onCheckedChange={() => onToggle(stage.id)}
              />
              <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", getDotColor(stage))} />
              <span className="text-foreground group-hover:text-foreground/80 transition-colors">
                {stage.label}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
