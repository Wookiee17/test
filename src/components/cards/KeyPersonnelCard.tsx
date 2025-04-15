import React, { useState } from "react";
import { Users2, UserPlus2, ChevronDown, MoreHorizontal } from "lucide-react";
import { Personnel } from "@/types";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface KeyPersonnelCardProps {
  data: Personnel[];
  onAddContact?: (person: Personnel) => Promise<void>;
}

export default function KeyPersonnelCard({ data, onAddContact }: KeyPersonnelCardProps) {
  const [addedContacts, setAddedContacts] = useState<Set<string>>(() => {
    try {
      const storedData = localStorage.getItem('personnel') || '[]';
      const personnel = JSON.parse(storedData);
      return new Set(
        personnel
          .filter((p: Personnel) => p.is_contact)
          .map((p: Personnel) => p.id)
      );
    } catch (error) {
      console.error('Failed to read from localStorage:', error);
      return new Set();
    }
  });
  const [showAllDialog, setShowAllDialog] = useState(false);

  if (!data || data.length === 0) return null;

  const visiblePersonnel = data.slice(0, 3);
  const hasMore = data.length > 3;

  const handleAddContact = async (person: Personnel) => {
    if (onAddContact) {
      try {
        await onAddContact(person);
        setAddedContacts(prev => new Set([...prev, person.id]));
        
        // Update local storage
        const storedData = localStorage.getItem('personnel') || '[]';
        const personnel = JSON.parse(storedData);
        const updatedPersonnel = personnel.map((p: Personnel) => 
          p.id === person.id ? { ...p, is_contact: true } : p
        );
        localStorage.setItem('personnel', JSON.stringify(updatedPersonnel));
        
        // Show success toast
        toast({
          title: "Contact Added",
          description: `${person.name} has been added to your contacts.`,
        });
      } catch (error) {
        console.error('Failed to add contact:', error);
        toast({
          title: "Error",
          description: "Failed to add contact. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const PersonnelItem = ({ person }: { person: Personnel }) => (
    <div className="group p-2 rounded-md hover:bg-teams-hover transition-colors">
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
        {onAddContact && !addedContacts.has(person.id) && !person.is_contact && (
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
  );

  return (
    <>
      <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
        <h2 className="text-lg font-semibold mb-2 flex items-center text-teams-foreground">
          <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
          ELT (Executive Leadership Team)
        </h2>
        <div className="flex flex-col space-y-2">
          {visiblePersonnel.map((person) => (
            <PersonnelItem key={person.id} person={person} />
          ))}
          {hasMore && (
            <div className="flex justify-end mt-2">
               <Button variant="ghost" size="sm" onClick={() => setShowAllDialog(true)}
                className="text-teams-link hover:text-teams-link-hover">
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.length})
              </Button>
              {/* <Button
                variant="ghost"
                size="sm"
                className="text-teams-accent hover:text-teams-accent/80 hover:bg-teams-hover/50"
                onClick={() => setShowAllDialog(true)}
              >
                Show {data.length - visiblePersonnel.length} More
                <ChevronDown className="w-4 h-4 ml-1" />
              </Button> */}
            </div>
          )}
        </div>
      </div>

      <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Executive Leadership Team</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col space-y-2 mt-4">
            {data.map((person) => (
              <PersonnelItem key={person.id} person={person} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
