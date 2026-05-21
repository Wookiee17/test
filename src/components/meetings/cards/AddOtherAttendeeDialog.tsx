import { useEffect, useState } from "react";
import { Building2, Loader2, Search, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  buildRequestBody,
  selectPath,
  type OtherAttendeeFormState,
} from "@/api/attendeesApi";
import { useAddOtherAttendee } from "@/components/meetings/hooks/useAddOtherAttendee";
import {
  useContactSearch,
  type ContactSearchResult,
  type SearchScope,
} from "@/components/meetings/hooks/useContactSearch";

interface AddOtherAttendeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  /** Account/Deal ID associated with the event. Absent for account-less meetings. */
  accountId?: string;
  /** Prefill the search bar with this name (e.g. from a surfaced unknown participant). */
  initialName?: string;
  /** Called after a successful save so the parent can re-fetch attendees /
   *  meeting summary / transcript. */
  onAfterAdd?: () => void;
}

type Mode = "search" | "create";

export function AddOtherAttendeeDialog({
  open,
  onOpenChange,
  eventId,
  accountId,
  initialName,
  onAfterAdd,
}: AddOtherAttendeeDialogProps) {
  const [mode, setMode] = useState<Mode>("search");
  const [searchValue, setSearchValue] = useState("");
  // "My Contacts" hidden until the search endpoint supports an ownerId filter —
  // it currently returns the same payload as "All contacts," so we'd show two
  // identical options. Default account-less events to "all" instead.
  const [scope, setScope] = useState<SearchScope>(accountId ? "account" : "all");
  const [selectedContact, setSelectedContact] = useState<ContactSearchResult | null>(null);

  // Create-form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  // Reset state every time the dialog opens
  useEffect(() => {
    if (open) {
      setMode("search");
      setSearchValue(initialName?.trim() ?? "");
      // See scope state comment above re: "my" being suppressed.
      setScope(accountId ? "account" : "all");
      setSelectedContact(null);
      setFirstName(initialName?.trim() ?? "");
      setLastName("");
      setEmail("");
      setLinkedinUrl("");
    }
  }, [open, initialName, accountId]);

  const search = useContactSearch({
    query: searchValue,
    scope,
    accountId,
    enabled: open && mode === "search" && !selectedContact,
  });

  const mutation = useAddOtherAttendee({
    meetingId: eventId,
    onSuccess: (response) => {
      const path = formStateAsPath();
      const isNew = response.isContactNew;
      let message = "Existing contact linked as Other Attendee.";
      if (isNew) {
        message = "New contact created and added as Other Attendee.";
      } else if (path === "B") {
        message = "Existing contact matched by email and linked.";
      }
      toast({ title: "Other Attendee added", description: message });
      onOpenChange(false);
      // Tell the parent to re-fetch attendees + summary + transcript so the
      // new attendee shows up and any summary content that references them
      // (e.g. surfaced unknown participants list) reflects the latest server
      // state.
      onAfterAdd?.();
    },
    onError: (err) => {
      let description = err.message;
      if (err.kind === "unauthorized") {
        description = "Your session has expired. Please sign in again.";
      } else if (err.kind === "forbidden") {
        description = "You don't have permission to add attendees to this meeting.";
      } else if (err.kind === "conflict") {
        description = "This contact is already an attendee on this meeting.";
        // Treat conflict as soft-success: close the dialog after notifying.
        toast({ title: "Already linked", description });
        onOpenChange(false);
        // Still re-fetch — the existing attendee row should show up if it
        // wasn't already cached.
        onAfterAdd?.();
        return;
      } else if (err.kind === "rate_limited") {
        description = "Too many requests — please try again in a moment.";
      } else if (err.kind === "server_error") {
        description = "Something went wrong. Please retry.";
      }
      toast({ title: "Couldn't add Other Attendee", description, variant: "destructive" });
    },
  });

  const formState = (): OtherAttendeeFormState => ({
    selectedExistingContactId: selectedContact?.id,
    email: email,
    firstName: firstName,
    lastName: lastName,
    linkedinUrl: linkedinUrl,
  });

  const formStateAsPath = () => selectPath(formState());

  const canSave = Boolean(selectPath(formState())) && !mutation.isPending;

  const handleSave = () => {
    const state = formState();
    const path = selectPath(state);
    if (!path) return;
    try {
      const body = buildRequestBody(eventId, state);
      mutation.mutate(body);
    } catch (err) {
      toast({
        title: "Couldn't submit",
        description: err instanceof Error ? err.message : "Unknown form-state error.",
        variant: "destructive",
      });
    }
  };

  const handleSelectContact = (contact: ContactSearchResult) => {
    setSelectedContact(contact);
    // Pre-stage the contact's name in the create form too, in case the user
    // backs out and edits.
    setFirstName(contact.firstName || "");
    setLastName(contact.lastName || "");
    setEmail(contact.email || "");
  };

  const handleClearSelection = () => {
    setSelectedContact(null);
  };

  const handleSwitchToCreate = () => {
    setMode("create");
    // Best-effort: split single-word query into first name.
    if (!firstName && searchValue) {
      const parts = searchValue.trim().split(/\s+/);
      setFirstName(parts[0] ?? "");
      if (parts.length > 1) setLastName(parts.slice(1).join(" "));
    }
  };

  const searchResults = search.data ?? [];
  const showZeroResults =
    mode === "search" &&
    !selectedContact &&
    !search.isLoading &&
    searchValue.trim().length >= 2 &&
    searchResults.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Other Attendee</DialogTitle>
          <DialogDescription>
            Search for an existing contact or create a new one. They'll be linked to this meeting as
            an Other Attendee.
          </DialogDescription>
        </DialogHeader>

        {/* Search mode */}
        {mode === "search" && !selectedContact && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  autoFocus
                  className="pl-8"
                  placeholder="Search contacts by name or email…"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  aria-label="Search contacts"
                />
              </div>
              {/*
                Scope toggle hidden — the search endpoint currently ignores
                account/owner scoping; "This account", "My Contacts", and
                "All contacts" all return the same payload. Re-enable once
                backend supports accountId + ownerId filters on the contacts
                search endpoint, and remove the matching client-side filter
                in useContactSearch.
                <ToggleGroup
                  type="single"
                  value={scope}
                  onValueChange={(v) => v && setScope(v as SearchScope)}
                  size="sm"
                  aria-label="Search scope"
                >
                  {accountId && <ToggleGroupItem value="account">This account</ToggleGroupItem>}
                  {!accountId && <ToggleGroupItem value="my">My Contacts</ToggleGroupItem>}
                  <ToggleGroupItem value="all">All contacts</ToggleGroupItem>
                </ToggleGroup>
              */}
            </div>

            {/* Results list */}
            <div className="min-h-[120px] max-h-[280px] overflow-y-auto rounded-md border border-input">
              {search.isLoading && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching…
                </div>
              )}
              {!search.isLoading && searchValue.trim().length < 2 && (
                <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                  Type at least 2 characters to search.
                </div>
              )}
              {!search.isLoading && searchResults.length > 0 && (
                <ul className="divide-y divide-input">
                  {searchResults.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectContact(c)}
                        className="w-full flex items-start gap-2 p-3 text-left hover:bg-muted focus-visible:outline-none focus-visible:bg-muted"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {c.displayName || `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim() || c.email}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            {c.companyName && (
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {c.companyName}
                              </span>
                            )}
                            {c.email && <span className="truncate">{c.email}</span>}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {showZeroResults && (
                <div className="flex flex-col items-center justify-center gap-3 py-8 px-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    No contacts found for "{searchValue.trim()}".
                  </p>
                  <Button size="sm" onClick={handleSwitchToCreate}>
                    <UserPlus className="w-3 h-3 mr-1" />
                    Create new contact
                  </Button>
                </div>
              )}
            </div>

            {/* Persistent fallback to "Create new" even when results exist */}
            {!showZeroResults && searchValue.trim().length >= 2 && (
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={handleSwitchToCreate}>
                  <UserPlus className="w-3 h-3 mr-1" />
                  None of these — create new
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Selected existing contact — Path A confirm */}
        {mode === "search" && selectedContact && (
          <div className="flex flex-col gap-3">
            <div className="rounded-md border border-input p-3 bg-muted/40">
              <p className="text-sm font-medium">
                {selectedContact.displayName ||
                  `${selectedContact.firstName ?? ""} ${selectedContact.lastName ?? ""}`.trim() ||
                  selectedContact.email}
              </p>
              {selectedContact.companyName && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {selectedContact.companyName}
                </p>
              )}
              {selectedContact.email && (
                <p className="text-xs text-muted-foreground mt-0.5">{selectedContact.email}</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-xs"
              onClick={handleClearSelection}
            >
              ← Pick a different contact
            </Button>
          </div>
        )}

        {/* Create mode */}
        {mode === "create" && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Label htmlFor="first-name">First name *</Label>
                <Input
                  id="first-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jane"
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="last-name">Last name</Label>
                <Input
                  id="last-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.doe@example.com"
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/jane-doe"
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-xs"
              onClick={() => setMode("search")}
            >
              ← Back to search
            </Button>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave} className={cn(!canSave && "opacity-60")}>
            {mutation.isPending && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
