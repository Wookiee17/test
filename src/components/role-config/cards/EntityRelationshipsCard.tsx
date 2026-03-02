import { ArrowRight } from "lucide-react";
import { ENTITY_RELATIONSHIPS } from "../role-config.data";

export default function EntityRelationshipsCard() {
  return (
    <div className="mt-6">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Entity Relationships
      </p>

      <div className="space-y-2">
        {ENTITY_RELATIONSHIPS.map((rel, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-3 rounded-lg border border-teams-divider bg-teams-hover"
          >
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-teams-icon">{rel.from}</span>
              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-medium text-foreground">{rel.to}</span>
            </div>
            <span className="text-xs font-mono text-muted-foreground bg-teams/50 px-2 py-0.5 rounded">
              {rel.cardinality}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
