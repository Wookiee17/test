import { MapPin } from "lucide-react";
import { ContactData } from "@/types";
import { Card } from "@/components/ui/card";
import CardActions from "@/components/ui/CardActions";

interface ContactLocationsCardProps {
  data: ContactData;
}

export default function ContactLocationsCard({ data }: ContactLocationsCardProps) {
  if (!data.place_list || data.place_list.length === 0) {
    return null;
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Locations</h2>
      <div className="space-y-2">
        {data.place_list.map((place) => (
          <div key={place.id} className="text-sm">
            {[place.city, place.state, place.country]
              .filter(Boolean)
              .join(", ")}
          </div>
        ))}
      </div>
      <CardActions cardName="Locations" />
    </div>
  );
}
