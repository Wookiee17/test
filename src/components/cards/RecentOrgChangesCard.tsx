import { RecentOrgChange } from "@/types";
import { Link } from "@fluentui/react-components";

interface RecentOrgChangesCardProps {
  changes: RecentOrgChange[];
}

export const RecentOrgChangesCard = ({
  changes,
}: RecentOrgChangesCardProps) => {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">
        Recent Organizational Changes
      </h2>
      <div className="space-y-4">
        <div className="space-y-4">
          {changes.map((change, index) => (
            <div key={index} className="border-b pb-4 last:border-b-0">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-teams-foreground">
                    {change?.change_type}
                  </h4>
                  <p className="text-xs text-muted-foreground">{change?.date}</p>
                </div>
              </div>
              <p className="mt-2 text-sm">{change?.details}</p>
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
                  className="mt-2 text-xs text-teams-foreground hover:underline block"
                >
                  Source: {change?.source}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
