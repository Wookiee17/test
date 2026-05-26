import { useState, useEffect } from "react";
import { X, Search, Check, ChevronsUpDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { toast } from "@/components/ui/use-toast";
import {
  API_BASE_URL,
  GoLang_API_BASE_URL,
  EditContact,
  Person_enrichment_GoLang_API_BASE_URL,
  getAppVersionParam,
  cn,
} from "@/lib/utils";
import type { MeetingAttendeeModel } from "@/types";

interface Industry {
  id: string;
  name: string;
}

interface IndustryApiItem {
  code?: string;
  title: string;
}

interface EditAttendeeContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attendee: MeetingAttendeeModel;
  onSuccess?: () => void;
}

export function EditAttendeeContactModal({
  open,
  onOpenChange,
  attendee,
  onSuccess,
}: EditAttendeeContactModalProps) {
  // Derive firstName/lastName from attendeeName
  const [nameParts] = useState(() => {
    const parts = (attendee.attendeeName || "").trim().split(/\s+/);
    return { firstName: parts[0] || "", lastName: parts.slice(1).join(" ") };
  });

  const [firstName, setFirstName] = useState(nameParts.firstName);
  const [lastName, setLastName] = useState(nameParts.lastName);
  const [email, setEmail] = useState(attendee.attendeeEmail || "");
  const [phone, setPhone] = useState(attendee.phone || "");
  const [designation, setDesignation] = useState(attendee.designation || "");
  const [linkedin, setLinkedin] = useState(attendee.linkedinUrl || "");
  const [industry, setIndustry] = useState(attendee.industry || "");
  const [originalLinkedin] = useState(attendee.linkedinUrl || "");

  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(null);
  const [industryPopoverOpen, setIndustryPopoverOpen] = useState(false);
  const [industrySearch, setIndustrySearch] = useState("");
  const [filteredIndustries, setFilteredIndustries] = useState<Industry[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset form when attendee changes
  useEffect(() => {
    const parts = (attendee.attendeeName || "").trim().split(/\s+/);
    setFirstName(parts[0] || "");
    setLastName(parts.slice(1).join(" "));
    setEmail(attendee.attendeeEmail || "");
    setLinkedin(attendee.linkedinUrl || "");
    setPhone(attendee.phone || "");
    setDesignation(attendee.designation || "");
    setIndustry(attendee.industry || "");
    setSelectedIndustry(null);
    setError(null);
  }, [attendee]);

  // Fetch full contact details to pre-fill phone / designation / industry
  useEffect(() => {
    if (!open || !attendee.contactId) return;
    const fetchContact = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/${EditContact}/${attendee.contactId}`, {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            accept: "application/json",
          },
        });
        if (!res.ok) return;
        const json = await res.json();
        // Handle both wrapped { data: {...} } and unwrapped responses
        const c = json?.data || json;
        if (c.phone)       setPhone(c.phone);
        if (c.designation) setDesignation(c.designation);
        if (c.industry) {
          setIndustry(c.industry);
          // Pre-select in the industry dropdown if industries are loaded
          setSelectedIndustry((prev) =>
            prev ? prev : { id: `prefill-${c.industry}`, name: c.industry }
          );
        }
      } catch {
        // Non-fatal — form still works with empty phone/designation/industry
      }
    };
    fetchContact();
  }, [open, attendee.contactId]);

  // Fetch industries on open, then pre-select if attendee already has one
  useEffect(() => {
    if (!open) return;
    const fetchIndustries = async () => {
      try {
        const res = await fetch(`${GoLang_API_BASE_URL}/C3DDE147`, {
          headers: { accept: "application/json", authToken: localStorage.getItem("authToken") || "" },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data && Array.isArray(data.data)) {
            const formatted = data.data.map((item: IndustryApiItem) => ({
              id: item.code || `ind-${item.title.toLowerCase().replace(/\s+/g, "-")}`,
              name: item.title,
            }));
            setIndustries(formatted);
            setFilteredIndustries(formatted);
            // Pre-select industry if attendee already has one
            const existingIndustry = attendee.industry?.trim();
            if (existingIndustry) {
              const match = formatted.find(
                (ind: Industry) => ind.name.toLowerCase() === existingIndustry.toLowerCase()
              );
              if (match) {
                setSelectedIndustry(match);
              }
            }
          }
        }
      } catch {
        // industries optional — leave empty
      }
    };
    fetchIndustries();
  }, [open, attendee.industry]);

  const handleIndustrySearch = (value: string) => {
    setIndustrySearch(value);
    setFilteredIndustries(
      industries.filter((ind) => ind.name.toLowerCase().includes(value.toLowerCase()))
    );
  };

  const handleSelectIndustry = (ind: Industry) => {
    setSelectedIndustry(ind);
    setIndustry(ind.name);
    setIndustryPopoverOpen(false);
    setIndustrySearch("");
  };

  const handleCreateCustomIndustry = () => {
    const name = industrySearch.trim();
    if (!name) return;
    const custom: Industry = { id: `custom-${name}`, name };
    setIndustries((prev) => [...prev, custom]);
    setFilteredIndustries((prev) => [...prev, custom]);
    handleSelectIndustry(custom);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendee.contactId) return;
    if (!firstName.trim()) {
      setError("First Name is required");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(
        `${API_BASE_URL}/${EditContact}/${attendee.contactId}?${getAppVersionParam()}`,
        {
          method: "PUT",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email,
            phone,
            designation,
            linkedin,
            industry: selectedIndustry?.name || industry,
          }),
        }
      );

      if (!res.ok) throw new Error("Failed to update contact");

      toast({ title: "Success", description: `Contact "${`${firstName} ${lastName}`.trim()}" updated successfully` });

      // If LinkedIn changed, notify enrichment service
      const newLinkedin = linkedin.trim();
      if (originalLinkedin && newLinkedin && newLinkedin !== originalLinkedin) {
        fetch(`${Person_enrichment_GoLang_API_BASE_URL}/E4F7A1B2?x-client=saleslife`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            contact_id: attendee.contactId,
            new_linkedin_url: newLinkedin,
            old_linkedin_url: originalLinkedin,
            person_id: "",
          }),
        }).catch(() => {});
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      toast({ title: "Error", description: "Failed to update contact. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] max-h-[90vh] overflow-y-auto bg-teams">
        <DialogHeader>
          <DialogTitle className="text-xs font-semibold">Edit Contact</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isSubmitting}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="e.g., +1 555 123 4567"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">LinkedIn</label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
                placeholder="https://linkedin.com/in/username"
                disabled={isSubmitting || !!originalLinkedin}
              />
              <button
                type="button"
                title={linkedin ? "Open LinkedIn" : "Search LinkedIn"}
                disabled={isSubmitting}
                onClick={() => {
                  if (linkedin) {
                    const url = linkedin.startsWith("http") ? linkedin : `https://${linkedin}`;
                    window.open(url, "_blank");
                  } else {
                    const keywords = [firstName, lastName].filter(Boolean).join(" ");
                    if (keywords.trim()) {
                      window.open(
                        `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`,
                        "_blank"
                      );
                    }
                  }
                }}
                className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md bg-teams-input hover:bg-primary hover:text-white text-foreground teams-transition disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Industry</label>
            <Popover
              open={industryPopoverOpen}
              onOpenChange={(open) => {
                setIndustryPopoverOpen(open);
                if (open) {
                  setIndustrySearch(industry);
                  setFilteredIndustries(industries);
                }
              }}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className={cn(
                    "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                    !selectedIndustry && !industry && "text-muted-foreground"
                  )}
                >
                  <span className="truncate">
                    {selectedIndustry ? selectedIndustry.name : industry || "Select industry..."}
                  </span>
                  <ChevronsUpDown className="h-4 w-4 opacity-50 shrink-0" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command className="w-full">
                  <CommandInput
                    placeholder="Search industries..."
                    className="h-9"
                    value={industrySearch}
                    onValueChange={handleIndustrySearch}
                  />
                  <CommandList>
                    <CommandEmpty>
                      <div className="py-2 px-4 text-sm text-muted-foreground">
                        <div>No matching industries found</div>
                        {industrySearch.trim() && (
                          <button
                            type="button"
                            onClick={handleCreateCustomIndustry}
                            className="mt-2 text-primary hover:underline text-xs"
                          >
                            Create "{industrySearch.trim()}"
                          </button>
                        )}
                      </div>
                    </CommandEmpty>
                    <CommandGroup>
                      {filteredIndustries.map((ind) => (
                        <CommandItem
                          key={ind.id}
                          value={ind.name}
                          onSelect={() => handleSelectIndustry(ind)}
                          className="cursor-pointer"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedIndustry?.id === ind.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {ind.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-md bg-teams-hover teams-transition text-sm"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm hover:bg-primary/90 teams-transition disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
