import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { RecentOrgChange } from "@/types";
import CardActions from "../ui/CardActions";

interface RecentOrgChangesCardProps {
  changes: RecentOrgChange[];
}

const OrgChangesList = ({
  changes,
}: {
  changes: RecentOrgChange[];
}) => (
  <div className="space-y-4">
    {changes.map((change, index) => (
      <div key={index} className="border-b border-teams-border pb-4 last:border-b-0">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium text-teams-foreground">
              {change?.change_type}
            </h4>
            <p className="text-xs text-muted-foreground">{change?.date}</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-teams-foreground">
          {change?.details}
        </p>
        {change?.sales_impact && (
          <p className="mt-2 text-sm font-medium">
            Sales Impact:{" "}
            <span className="text-sm text-teams-foreground">
              {change?.sales_impact}
            </span>
          </p>
        )}
        {change?.source && (
          <a
            href={change?.source}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 text-xs text-teams-link hover:underline block"
          >
            Source: {change?.source}
          </a>
        )}
      </div>
    ))}
  </div>
);

export const RecentOrgChangesCard = ({
  changes,
}: RecentOrgChangesCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const INITIAL_DISPLAY_COUNT = 1;

  if (!changes?.length) return null;

  const hasMore = changes.length > INITIAL_DISPLAY_COUNT;
  const displayedChanges = isExpanded ? changes : changes.slice(0, INITIAL_DISPLAY_COUNT);

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">
        Recent Organizational Changes
      </h2>
      <OrgChangesList changes={displayedChanges} />
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Recent Organizational Changes" />
        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-sm text-teams-link hover:text-teams-link-hover transition-colors"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show More ({changes.length - INITIAL_DISPLAY_COUNT} more)
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
