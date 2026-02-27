import { Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { LEAD_STAGES } from "../role-config.data";

interface LeadStagesCardProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export default function LeadStagesCard({ selectedIds, onToggle }: LeadStagesCardProps) {
  const count = selectedIds.length;
  const total = LEAD_STAGES.length;

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Lead Stages</h3>
        </div>
        <span
          className={cn(
            "text-xs font-medium px-2 py-0.5 rounded-full",
            count > 0
              ? "bg-emerald-500/15 text-emerald-400"
              : "text-muted-foreground"
          )}
        >
          {count}/{total}
        </span>
      </div>

      {/* Stage list */}
      <div className="flex flex-col gap-3">
        {LEAD_STAGES.map((stage) => (
          <label
            key={stage.id}
            htmlFor={`lead-${stage.id}`}
            className="flex items-center gap-3 cursor-pointer text-sm group"
          >
            <Checkbox
              id={`lead-${stage.id}`}
              checked={selectedIds.includes(stage.id)}
              onCheckedChange={() => onToggle(stage.id)}
            />
            <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", stage.color)} />
            <span className="text-foreground group-hover:text-foreground/80 transition-colors">
              {stage.name}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
