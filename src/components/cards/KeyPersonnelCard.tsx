import React from "react";
import { Users2 } from "lucide-react";
import { Personnel } from "@/types";

interface KeyPersonnelCardProps {
  data: Personnel[];
}

export default function KeyPersonnelCard({ data }: KeyPersonnelCardProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
        Key Personnel
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((person) => (
          <div
            key={person.id}
            className="flex items-start space-x-3 p-2 rounded-md hover:bg-teams-hover transition-colors"
          >
            <div className="relative w-10 h-10 flex-shrink-0">
              <img
                src={person.profile_pic || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MyLjY3IDAgNC44NCAyLjE3IDQuODQgNC44NHYyLjMyQzE2Ljg0IDE0LjgzIDE0LjY3IDE3IDEyIDE3cy00Ljg0LTIuMTctNC44NC00Ljg0VjkuODRDNy4xNiA3LjE3IDkuMzMgNSAxMiA1eiIvPjwvc3ZnPg=='}
                alt={person.name}
                className="rounded-full object-cover w-full h-full bg-teams-hover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-teams-foreground truncate">
                {person?.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">{person?.title}</p>
              {person?.linked_in && (
                <a
                  href={person?.linked_in}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-accent hover:underline inline-flex items-center mt-1"
                >
                  View LinkedIn
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
