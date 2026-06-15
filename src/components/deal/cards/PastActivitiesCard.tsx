import { Clock, X, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PastActivitiesContact, PastActivitiesFilter, ContactTimelineItem } from "@/types";
import { usePastActivities } from "../hooks/usePastActivities";
import { TimelineList } from "../ActivityDrawer";
import { ActivityFilterDropdown } from "./ActivityFilterDropdown";

interface PastActivitiesCardProps {
  dealId: string;
  contacts: PastActivitiesContact[];
  filter: PastActivitiesFilter;
  onFilterChange: (filter: PastActivitiesFilter) => void;
  onShowMore: () => void;
  onItemClick?: (item: ContactTimelineItem) => void;
  onAssociateActivity?: () => void;
  enabled?: boolean;
  refreshKey?: number;
}

export function PastActivitiesCard({
  dealId,
  contacts,
  filter,
  onFilterChange,
  onShowMore,
  onItemClick,
  onAssociateActivity,
  enabled = true,
  refreshKey = 0,
}: PastActivitiesCardProps) {
  const contactIds = contacts.map((c) => c.id);
  const { items, isLoading, error, hasMore } = usePastActivities(dealId, contactIds, filter, undefined, enabled, refreshKey);

  const isFiltered = filter.contactIds.length > 0 || filter.activityTypes.length > 0;

  return (
    <Card>
      <CardHeader className="p-2 pb-3">
        <div className="flex items-center justify-between">
          <h3 className="text-14px font-medium flex items-center">
            <Clock className="w-4 h-4 mr-2 text-teams-accent" />
            Past Activities
          </h3>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onAssociateActivity}
            >
              <Link2 className="w-4 h-4 text-red-500" />
            </Button>
          <ActivityFilterDropdown
            contacts={contacts}
            filter={filter}
            onChange={onFilterChange}
          />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading && (
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        )}

        {!isLoading && (error || items.length === 0) && (
          <div className="text-center py-6">
            <p className="text-xs text-muted-foreground">
              No past activities found.
            </p>
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-7 mt-1 gap-1"
                onClick={() => onFilterChange({ contactIds: [], activityTypes: [] })}
              >
                <X className="w-3 h-3" />
                Clear filters
              </Button>
            )}
          </div>
        )}

        {!isLoading && !error && items.length > 0 && (
          <>
            <TimelineList items={items.slice(0, 5)} onItemClick={onItemClick} />

            {(hasMore || items.length > 5) && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full mt-2 text-xs h-7 text-teams-accent hover:text-teams-accent/80"
                onClick={onShowMore}
              >
                Show More
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
