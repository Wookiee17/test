import React from "react";
import { Users2, User, XCircle } from "lucide-react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
} from "@fluentui/react-icons";
import { Personnel } from "@/types";
import CardActions from "../ui/CardActions";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ContactActivity {
  email_count?: number;
  incoming_email_count?: number;
  dm_sent?: number;
  event_count?: number;
}

interface PeopleYouKnowCardProps {
  data: Personnel[];
  title?: string;
  isLoading?: boolean;
  error?: string | null;
  onPersonClick?: (person: Personnel) => void;
  contactActivities?: Record<string, ContactActivity>;
}

const DEFAULT_AVATAR =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MyLjY3IDAgNC44NCAyLjE3IDQuODQgNC44NHYyLjMyQzE2Ljg0IDE0LjgzIDE0LjY3IDE3IDEyIDE3cy00Ljg0LTIuMTctNC44NC00Ljg0VjkuODRDNy4xNiA3LjE3IDkuMzMgNSAxMiA1eiIvPjwvc3ZnPg==";

export default function PeopleYouKnowCard({
  data,
  title = "People You Know",
  isLoading,
  error,
  onPersonClick,
  contactActivities = {},
}: PeopleYouKnowCardProps) {
  return (
    <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
      <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
        <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
        {title}
      </h2>

      {isLoading ? (
        <div className="flex flex-col space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      ) : data.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
          <User className="w-4 h-4 flex-shrink-0" />
          <span>No contacts found</span>
        </div>
      ) : (
        <div className="flex flex-col space-y-2">
          {data.map((person) => {
            const stats = person.id ? (contactActivities[person.id] || {}) : {};
            const emailCount = stats.email_count ?? 0;
            const incomingEmailCount = stats.incoming_email_count ?? 0;
            const dmSent = stats.dm_sent ?? 0;
            const eventCount = stats.event_count ?? 0;

            return (
              <div
                key={person.id}
                className={`group p-2 rounded-md hover:bg-teams-hover transition-colors${onPersonClick ? " cursor-pointer" : ""}`}
                onClick={() => onPersonClick && onPersonClick(person)}
              >
                <div className="flex items-start">
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <img
                      src={person.profile_pic || DEFAULT_AVATAR}
                      alt={person.name || "no name"}
                      className="rounded-full object-cover w-full h-full bg-teams-hover"
                    />
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <h3 className="text-xs font-medium text-teams-foreground break-words">
                      {person?.name?.trim() ? (
                        person.name
                      ) : (
                        "no name"
                      )}
                    </h3>
                    {(person?.designation || person?.title) && (
                      <p className="text-xs text-muted-foreground truncate">
                        {person.designation || person.title}
                      </p>
                    )}
                    {person?.email && (
                      <p className="text-xs text-muted-foreground truncate">
                        {person.email}
                      </p>
                    )}
                    {person?.role && (
                      <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0 font-normal">
                        {person.role}
                      </Badge>
                    )}
                    {person?.persona && (
                      <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0 font-normal">
                        {person.persona}
                      </Badge>
                    )}
                    {("email_count" in stats || "incoming_email_count" in stats || "dm_sent" in stats || "event_count" in stats) && (
                      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1" title="Emails sent">
                          <span className="font-medium">{emailCount}</span>
                          <Mail20Regular style={{ fontSize: 12, color: "#3B82F6" }} />
                        </div>
                        <div className="flex items-center gap-1" title="Emails received">
                          <span className="font-medium">{incomingEmailCount}</span>
                          <Mail20Regular style={{ fontSize: 12, color: "#10B981" }} />
                        </div>
                        <div className="flex items-center gap-1" title="DMs sent">
                          <span className="font-medium">{dmSent}</span>
                          <Chat20Regular style={{ fontSize: 12, color: "#8B5CF6" }} />
                        </div>
                        <div className="flex items-center gap-1" title="Events">
                          <span className="font-medium">{eventCount}</span>
                          <CalendarLtr20Regular style={{ fontSize: 12, color: "#F59E0B" }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CardActions cardName={title} />
    </div>
  );
}
