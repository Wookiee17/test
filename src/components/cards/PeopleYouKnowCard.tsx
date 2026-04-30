import React from "react";
import { Users2, UserPlus2 } from "lucide-react";
import { Personnel } from "@/types";
import CardActions from "../ui/CardActions";
import { Badge } from "@/components/ui/badge";

interface PeopleYouKnowCardProps {
  data: Personnel[];
}

export default function PeopleYouKnowCard({ data }: PeopleYouKnowCardProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
      <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
        <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
        People you know
      </h2>
      <div className="flex flex-col space-y-2">
        {data.map((person) => (
          <div
            key={person.id}
            className="group p-2 rounded-md hover:bg-teams-hover transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start flex-1 min-w-0">
                <div className="relative w-10 h-10 flex-shrink-0">
                  <img
                    src={person.profile_pic || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MyLjY3IDAgNC44NCAyLjE3IDQuODQgNC44NHYyLjMyQzE2Ljg0IDE0LjgzIDE0LjY3IDE3IDEyIDE3cy00Ljg0LTIuMTctNC44NC00Ljg0VjkuODRDNy4xNiA3LjE3IDkuMzMgNSAxMiA1eiIvPjwvc3ZnPg=='}
                    alt={person.name}
                    className="rounded-full object-cover w-full h-full bg-teams-hover"
                  />
                </div>
                <div className="ml-3 min-w-0 flex-1">
                  <h3 className="text-xs font-medium text-teams-foreground break-words">
                    {person?.name}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {person?.title}
                  </p>
                  {person?.role && (
                    <p className="text-xs text-muted-foreground truncate">
                      {person.role}
                    </p>
                  )}
                  {person?.persona && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {person.persona}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <CardActions cardName="People You Know" />
    </div>
  );
}

