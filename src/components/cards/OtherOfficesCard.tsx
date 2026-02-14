import { MapPin } from "lucide-react";
import CardActions from "../ui/CardActions";

interface OtherOfficesCardProps {
  otherLocations: string[] | null;
}

export const OtherOfficesCard = ({ otherLocations }: OtherOfficesCardProps) => {
  if (!otherLocations || otherLocations.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <MapPin className="w-5 h-5 text-teams-accent" />
        Other Offices
      </h2>
      <div className="space-y-2">
        {otherLocations.map((location, index) => (
          <p key={index} className="text-xs text-muted-foreground">
            {location}
          </p>
        ))}
      </div>
      <CardActions cardName="Other Offices" />
    </div>
  );
};

