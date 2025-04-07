import React, { useState } from "react";
import { Users2, UserPlus2 } from "lucide-react";
import { Personnel } from "@/types";
import { Button } from "@/components/ui/button";

interface KeyPersonnelCardProps {
  data: Personnel[];
  onAddContact?: (person: Personnel) => Promise<void>;
}

export default function KeyPersonnelCard({ data, onAddContact }: KeyPersonnelCardProps) {
  const [addedContacts, setAddedContacts] = useState<Set<string>>(new Set());

  if (!data || data.length === 0) return null;

  const handleAddContact = async (person: Personnel) => {
    if (onAddContact) {
      try {
        await onAddContact(person);
        setAddedContacts(prev => new Set([...prev, person.id]));
      } catch (error) {
        console.error('Failed to add contact:', error);
      }
    }
  };

  return (
    <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
      <h2 className="text-lg font-semibold mb-2 flex items-center text-teams-foreground">
        <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
        Executive Leadership Team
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
                  <h3 className="text-sm font-medium text-teams-foreground break-words">
                    {person?.name}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {person?.title}
                  </p>
                </div>
              </div>
              {onAddContact && !addedContacts.has(person.id) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 ml-2 hover:bg-teams-hover/50 text-teams-accent hover:text-teams-accent/80 flex-shrink-0"
                  onClick={() => handleAddContact(person)}
                  title="Add as Contact"
                >
                  <UserPlus2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
