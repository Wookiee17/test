import { DollarSign } from "lucide-react";

interface RevenueSource {
  source: string;
  description: string;
  contribution: string;
}

interface RevenueSourcesCardProps {
  data: RevenueSource[];
}

export const RevenueSourcesCard = ({ data }: RevenueSourcesCardProps) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <DollarSign className="w-5 h-5 text-teams-accent" />
        Revenue Sources
      </h2>
      <div className="space-y-4">
        {data.map((source, index) => (
          <div key={index} className="border-b border-teams-border last:border-b-0 pb-4 last:pb-0">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-medium text-teams-foreground">{source.source}</h3>
              <span className="text-sm font-semibold text-teams-accent bg-teams-hover px-2 py-1 rounded">
                {source.contribution}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{source.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
