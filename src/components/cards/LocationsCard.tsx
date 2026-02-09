import { Building2, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { useMemo, useState, useCallback, useId } from "react";
import CardActions from "../ui/CardActions";
import { trackEvent } from "@/utils/tracking";

interface LocationsCardProps {
  headquarters?: string;
  otherLocations?: string[];
}

export default function LocationsCard({ headquarters, otherLocations }: LocationsCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const locations = otherLocations ?? [];
  const listId = useId();

  const visibleLocations = useMemo(() => {
    if (isExpanded) return locations;
    return locations.slice(0, 3);
  }, [isExpanded, locations]);

  const remainingCount = Math.max(locations.length - 3, 0);
  const shouldShowToggle = locations.length > 3;

  const handleToggle = useCallback(
    (eventSource: "click" | "keyboard") => {
      setIsExpanded((prev) => {
        const next = !prev;
        void trackEvent({
          page: "Company",
          element: "company_locations.toggle",
          pageAction: "LocationsToggle",
          pageDetail: next ? "expand" : "collapse",
          interaction: eventSource,
          totalLocations: locations.length,
        });
        return next;
      });
    },
    [locations.length]
  );

  const handleKeyPress = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleToggle("keyboard");
    }
  };

  if (!headquarters && locations.length === 0) {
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
        {locations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-teams-accent" />
              <span className="text-xs text-muted-foreground">Other Offices</span>
            </div>
            <ul
              id={listId}
              className="text-xs text-teams-foreground pl-6 list-disc space-y-1"
            >
              {visibleLocations.map((location, index) => (
                <li key={`${location}-${index}`} className="ml-2">
                  {location}
                </li>
              ))}
            </ul>
            {shouldShowToggle && (
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teams-accent hover:text-teams-accent/80 focus:outline-none focus:ring-1 focus:ring-teams-accent/40 rounded px-2 py-1"
                onClick={() => handleToggle("click")}
                onKeyDown={handleKeyPress}
                aria-expanded={isExpanded}
                aria-controls={listId}
              >
                {isExpanded ? (
                  <>
                    Show less
                    <ChevronUp className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    Show more ({remainingCount})
                    <ChevronDown className="w-3 h-3" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
      <CardActions cardName="Locations" />
    </div>
  );
}

