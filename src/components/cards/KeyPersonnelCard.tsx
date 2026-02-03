import React, { useState, useEffect } from "react";
import { Users2, UserPlus2, ChevronDown, MoreHorizontal, Loader2, User, Linkedin } from "lucide-react";
import { Personnel } from "@/types";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CardActions from "../ui/CardActions";

// Dispatch a custom event to set the search parameter in the Dashboard component
const dispatchSearchEvent = (searchParam: string) => {
  if (!searchParam || !searchParam.trim()) {
    console.error('Attempted to dispatch empty search parameter');
    return false;
  }

  try {
    // Create a custom event with the search parameter
    const searchEvent = new CustomEvent('setContactSearch', {
      detail: searchParam.trim()
    });

    // Dispatch the event
    window.dispatchEvent(searchEvent);
    console.log(`Dispatched search event with parameter: ${searchParam.trim()}`);
    return true;
  } catch (error) {
    console.error('Failed to dispatch search event:', error);
    return false;
  }
};

// We no longer need the useContactSearch hook since we're using a different approach
// with the custom event and URL parameters;

interface KeyPersonnelCardProps {
  data: Personnel[];
  onAddContact?: (person: Personnel) => Promise<void>;
}

export default function KeyPersonnelCard({ data, onAddContact }: KeyPersonnelCardProps) {
  // We no longer need to use the useContactSearch hook since we're using a different approach
  // with custom events and URL parameters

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

        // Update local storage and modify the current data in memory
        const storedData = localStorage.getItem('personnel') || '[]';
        const personnel = JSON.parse(storedData);
        const updatedPersonnel = personnel.map((p: Personnel) =>
          p.id === person.id ? { ...p, is_contact: true } : p
        );
        localStorage.setItem('personnel', JSON.stringify(updatedPersonnel));

        // Update the current data in memory
        // This ensures that if we click on this person after adding them,
        // the is_contact flag will be true
        const updatedData = data.map(p =>
          p.id === person.id ? { ...p, is_contact: true } : p
        );

        // Show success toast
        toast({
          title: "Contact Added",
          description: `${person.name} has been added to your contacts.`,
        });

        return updatedData;
      } catch (error) {
        console.error('Failed to add contact:', error);
        toast({
          title: "Error",
          description: "Failed to add contact. Please try again.",
          variant: "destructive",
        });
        throw error; // Re-throw to allow handling in the calling function
      }
    }
    return data; // Return original data if no onAddContact function
  };

  const handlePersonnelClick = (person: Personnel) => {
    console.log('Personnel clicked:', person);

    // Determine the search parameter to use
    let searchParam = '';

    // First priority: use email if available
    if (person.email && person.email.trim()) {
      searchParam = person.email.trim();
      console.log(`Using email for search: ${searchParam}`);
    }
    // Second priority: use name if email is not available
    else if (person.name && person.name.trim()) {
      searchParam = person.name.trim();
      console.log(`Using name for search: ${searchParam}`);
    }

    // If we have a search parameter, dispatch the search event and navigate
    if (searchParam) {
      // Dispatch the search event
      const dispatched = dispatchSearchEvent(searchParam);

      if (!dispatched) {
        // If dispatching failed, show an error
        toast({
          title: "Warning",
          description: "Unable to set search parameter. Search may not work correctly.",
          variant: "destructive",
        });
      }

      // Check if the person is already a contact
      if (person.is_contact) {
        // If already a contact, navigate directly to the contacts page
        console.log(`Navigating to contacts page with search: ${searchParam}`);

        // Use navigate instead of direct location change to keep React Router state
        // This will trigger the Dashboard component to update


        //  window.location.href = `/c?search=${encodeURIComponent(searchParam)}`;
      } else {
        // If not a contact, ask user if they want to add as contact first
        if (window.confirm(`${person.name} is not in your contacts. Would you like to add them first?`)) {
          // If user confirms, add as contact
          if (onAddContact) {
            toast({
              title: "Adding Contact",
              description: `Adding ${person.name} to your contacts...`,
            });

            onAddContact(person).then(() => {
              // After adding, navigate to the contacts page
              console.log(`Contact added, navigating to contacts page with search: ${searchParam}`);
              window.location.href = `/c?search=${encodeURIComponent(searchParam)}`;
            }).catch(error => {
              console.error('Failed to add contact:', error);
              toast({
                title: "Error",
                description: "Failed to add contact. Please try again.",
                variant: "destructive",
              });
            });
          }
        } else {
          // If user declines to add as contact, still navigate to contacts page with search
          console.log(`Navigating to contacts page with search: ${searchParam}`);
          window.location.href = `/c?search=${encodeURIComponent(searchParam)}`;
        }
      }
    }
  };

  const PersonnelItem = ({ person }: { person: Personnel }) => {
    // Create a state to track if this specific person is being added
    const [isAdding, setIsAdding] = useState(false);

    return (
      <div
        className="group p-2 rounded-md hover:bg-teams-hover transition-colors cursor-pointer"
        onClick={() => handlePersonnelClick(person)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start flex-1 min-w-0">
            <div className="relative w-10 h-10 flex-shrink-0">
              {person.profile_pic ? (
                <>
                  <img
                    src={person.profile_pic}
                    alt={person.name}
                    className="rounded-full object-cover w-full h-full bg-teams-hover"
                    onError={(e) => {
                      // If image fails to load, replace with fallback
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                    <User className="w-6 h-6 text-teams-foreground/70" />
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                  <User className="w-6 h-6 text-teams-foreground/70" />
                </div>
              )}
            </div>
            <div className="ml-3 min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-medium text-teams-foreground break-words">
                  {person?.name}
                </h3>
                {person.linked_in && (
                  <a
                    href={person.linked_in}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-[#0077b5] transition-colors"
                    onClick={(e) => e.stopPropagation()}
                    title="View LinkedIn Profile"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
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
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering the parent onClick
                setIsAdding(true); // Set loading state
                handleAddContact(person)
                  .then(() => {
                    // Update is_contact flag for this person
                    person.is_contact = true;
                  })
                  .catch(() => {
                    // Error is already handled in handleAddContact
                  })
                  .finally(() => {
                    setIsAdding(false); // Reset loading state
                  });
              }}
              title="Add as Contact"
              disabled={isAdding}
            >
              {isAdding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus2 className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
        <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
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
          <CardActions cardName="ELT (Executive Leadership Team)" />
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

