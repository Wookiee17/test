import { Building2 } from "lucide-react";
import CardActions from "../ui/CardActions";

interface HeadquartersCardProps {
  headquarters: string | null;
}

// Helper function to convert text to title case
const toTitleCase = (text: string): string => {
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const HeadquartersCard = ({ headquarters }: HeadquartersCardProps) => {
  if (!headquarters) return null;
  
  const formattedHeadquarters = toTitleCase(headquarters);

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <Building2 className="w-5 h-5 text-teams-accent" />
        Headquarters
      </h2>
      <p className="text-xs text-muted-foreground">{formattedHeadquarters}</p>
      <CardActions cardName="Headquarters" />
    </div>
  );
};

