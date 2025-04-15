import { Building2 } from "lucide-react";

interface HeadquartersCardProps {
  headquarters: string | null;
}

export const HeadquartersCard = ({ headquarters }: HeadquartersCardProps) => {
  if (!headquarters) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <Building2 className="w-5 h-5 text-teams-accent" />
        Headquarters
      </h2>
      <p className="text-sm text-muted-foreground">{headquarters}</p>
    </div>
  );
};
