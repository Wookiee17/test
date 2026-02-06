import { Building2, MapPin } from "lucide-react";
import CardActions from "../ui/CardActions";

interface LocationsCardProps {
  headquarters?: string;
  otherLocations?: string[];
}

export default function LocationsCard({ headquarters, otherLocations }: LocationsCardProps) {
  if (!headquarters && (!otherLocations || otherLocations.length === 0)) {
    return null;
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <MapPin className="w-5 h-5 mr-2 text-teams-accent" />
        Locations
      </h2>
      <div className="space-y-4">
        {headquarters && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-4 h-4 text-teams-accent" />
              <span className="text-xs text-muted-foreground">Headquarters</span>
            </div>
            <p className="text-xs text-teams-foreground pl-6">{headquarters}</p>
          </div>
        )}
        {otherLocations && otherLocations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-teams-accent" />
              <span className="text-xs text-muted-foreground">Other Offices</span>
            </div>
            <p className="text-xs text-teams-foreground pl-6">{otherLocations.join(", ")}</p>
          </div>
        )}
      </div>
      <CardActions cardName="Locations" />
    </div>
  );
}

