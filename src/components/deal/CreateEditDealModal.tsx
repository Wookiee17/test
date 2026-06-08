import { useState, useEffect, useCallback } from "react";
import { Check, ChevronsUpDown, X, Loader2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL, API_ENDPOINTS, DEAL_STAGE_OPTIONS, SearchContacts, SearchCompaniesPaginated, GetContactsPaginated, GetCompaniesPaginated, cn } from "@/lib/utils";
import { Deal, Contact, Company } from "@/types";
import { useDealMutations } from "./hooks/useDealMutations";

interface Props {
  mode: "create" | "edit";
  deal?: Deal | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (deal: Deal) => void;
}

interface FormState {
  name: string;
  stage: string;
  amount: string;
  closedDate: string;
  companyId: string;
  companyName: string;
  contactIds: string[];
  contactNames: Record<string, string>;
  description: string;
}

const PAGE_SIZE = 20;

const EMPTY_FORM: FormState = {
  name: "",
  stage: DEAL_STAGE_OPTIONS[0],
  amount: "",
  closedDate: "",
  companyId: "",
  companyName: "",
  contactIds: [],
  contactNames: {},
  description: "",
};

// Parse the many date formats the API returns into yyyy-MM-dd for <input type="date">
function parseDealDate(raw: string | null | undefined): string {
  if (!raw) return "";
  // ISO: "2025-07-31T10:05:30.767Z" or "2025-07-31"
  if (raw.match(/^\d{4}-\d{2}-\d{2}/)) return raw.slice(0, 10);
  // "28/02/2026 7:30:05 AM" or "08/31/2025 08:13:44"
  const m = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) {
    const [, a, b, y] = m;
    const na = parseInt(a), nb = parseInt(b);
    // If first number > 12 it must be the day (dd/MM/yyyy)
    // If second number > 12 it must be the day (MM/dd/yyyy)
    const [mm, dd] = na > 12 ? [b, a] : [a, b];
    return `${y}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  return "";
}

export default function CreateEditDealModal({ mode, deal, open, onClose, onSuccess }: Props) {
  const { createDeal, updateDeal } = useDealMutations();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [companySearch, setCompanySearch] = useState("");
  const [companyOpen, setCompanyOpen] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [companyPage, setCompanyPage] = useState(1);
  const [companyHasMore, setCompanyHasMore] = useState(false);
  const [loadingMoreCompanies, setLoadingMoreCompanies] = useState(false);

  const [contactSearch, setContactSearch] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactPage, setContactPage] = useState(1);
  const [contactHasMore, setContactHasMore] = useState(false);
  const [loadingMoreContacts, setLoadingMoreContacts] = useState(false);

  // Pre-fill form when editing
  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && deal) {
      // API returns camelCase closedDate; Deal type has lowercase closeddate — handle both
      const d = deal as any;
      const rawDate = d.closedDate || d.closeddate || "";
      // Amount can be a number (from API) or string (from Deal type)
      const rawAmount = d.amount != null ? String(d.amount) : "";
      // Company: prefer nested arrays, fall back to top-level companyId/companyDomain
      const companyId =
        d.companyId ||
        deal.companies?.[0]?.companyId ||
        deal.Companies?.[0]?.CompanyId ||
        "";
      const companyName =
        deal.companies?.[0]?.companyName ||
        deal.Companies?.[0]?.CompanyName ||
        d.companyDomain ||  // use domain as display fallback from list API
        "";

      // Build the selected-contact chips from any of the shapes the API returns:
      //  - PascalCase Contacts[]:        { ContactId, ContactName }
      //  - camelCase contacts[] (old):   { contactId, contactName }
      //  - camelCase contacts[] (new):   { id, firstName, lastName }
      //  - crmContacts[]:                { id, crmId, name }
      const existingContactNames: Record<string, string> = {};
      const orderedIds: string[] = [];
      const addContact = (id?: string, name?: string) => {
        if (!id) return;
        if (!(id in existingContactNames)) orderedIds.push(id);
        existingContactNames[id] = name || existingContactNames[id] || id;
      };

      (deal.Contacts || []).forEach((c) => addContact(c.ContactId, c.ContactName));
      (deal.contacts || []).forEach((c) => {
        const id = c.id || c.contactId;
        const name =
          c.contactName || `${c.firstName || ""} ${c.lastName || ""}`.trim() || undefined;
        addContact(id, name);
      });
      (deal.crmContacts || []).forEach((c) => addContact(c.id, c.name));

      setForm({
        name: deal.name || "",
        stage: deal.stage || DEAL_STAGE_OPTIONS[0],
        amount: rawAmount === "0" ? "" : rawAmount,
        closedDate: parseDealDate(rawDate),
        companyId,
        companyName,
        contactIds: orderedIds,
        contactNames: existingContactNames,
        description: deal.description || "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, mode, deal]);

  const fetchCompanies = useCallback(async (search: string, page: number, append: boolean) => {
    if (append) setLoadingMoreCompanies(true);
    else setLoadingCompanies(true);
    try {
      const authToken = localStorage.getItem("authToken") || "";
      const url = search.trim()
        ? `${API_BASE_URL}/${SearchCompaniesPaginated}?query=${encodeURIComponent(search)}&page=${page}&pageSize=${PAGE_SIZE}`
        : `${API_BASE_URL}/${GetCompaniesPaginated}?page=${page}&pageSize=${PAGE_SIZE}&filter=`;
      const res = await fetch(url, { headers: { authToken } });
      if (res.ok) {
        const data = await res.json();
        const list: Company[] = Array.isArray(data?.companies) ? data.companies : Array.isArray(data) ? data : [];
        setCompanies((prev) => {
          if (!append) return list;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...list.filter((c) => !seen.has(c.id))];
        });
        setCompanyHasMore(list.length === PAGE_SIZE);
        setCompanyPage(page);
      }
    } finally {
      if (append) setLoadingMoreCompanies(false);
      else setLoadingCompanies(false);
    }
  }, []);

  const fetchContacts = useCallback(async (search: string, page: number, append: boolean) => {
    if (append) setLoadingMoreContacts(true);
    else setLoadingContacts(true);
    try {
      const authToken = localStorage.getItem("authToken") || "";
      const url = search.trim()
        ? `${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(search)}&page=${page}&pageSize=${PAGE_SIZE}`
        : `${API_BASE_URL}/${GetContactsPaginated}?page=${page}&pageSize=${PAGE_SIZE}&filter=`;
      const res = await fetch(url, { headers: { authToken } });
      if (res.ok) {
        const data = await res.json();
        const list: Contact[] = Array.isArray(data?.contacts) ? data.contacts : Array.isArray(data) ? data : [];
        setContacts((prev) => {
          if (!append) return list;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...list.filter((c) => !seen.has(c.id))];
        });
        setContactHasMore(list.length === PAGE_SIZE);
        setContactPage(page);
      }
    } finally {
      if (append) setLoadingMoreContacts(false);
      else setLoadingContacts(false);
    }
  }, []);

  // (Re)load page 1 whenever a dropdown opens or its search term changes
  useEffect(() => {
    if (companyOpen) fetchCompanies(companySearch, 1, false);
  }, [companyOpen, companySearch, fetchCompanies]);

  useEffect(() => {
    if (contactOpen) fetchContacts(contactSearch, 1, false);
  }, [contactOpen, contactSearch, fetchContacts]);

  // Infinite scroll — fetch the next page when the list is scrolled near the bottom
  const handleCompanyScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (
      companyHasMore &&
      !loadingCompanies &&
      !loadingMoreCompanies &&
      el.scrollHeight - el.scrollTop - el.clientHeight < 48
    ) {
      fetchCompanies(companySearch, companyPage + 1, true);
    }
  };

  const handleContactScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (
      contactHasMore &&
      !loadingContacts &&
      !loadingMoreContacts &&
      el.scrollHeight - el.scrollTop - el.clientHeight < 48
    ) {
      fetchContacts(contactSearch, contactPage + 1, true);
    }
  };

  const toggleContact = (contact: Contact) => {
    setForm((prev) => {
      const already = prev.contactIds.includes(contact.id);
      return {
        ...prev,
        contactIds: already
          ? prev.contactIds.filter((id) => id !== contact.id)
          : [...prev.contactIds, contact.id],
        contactNames: {
          ...prev.contactNames,
          [contact.id]: contact.displayName || `${contact.firstName} ${contact.lastName}`.trim() || contact.email,
        },
      };
    });
  };

  const removeContact = (id: string) => {
    setForm((prev) => ({
      ...prev,
      contactIds: prev.contactIds.filter((c) => c !== id),
    }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        stage: form.stage || undefined,
        amount: form.amount ? parseFloat(form.amount) : null,
        closedDate: form.closedDate || null,
        companyId: form.companyId || null,
        description: form.description.trim() || null,
        contactIds: form.contactIds,
      };

      const result =
        mode === "create"
          ? await createDeal(payload)
          : await updateDeal(deal!.id, payload);

      toast({
        title: mode === "create" ? "Deal created" : "Deal updated",
        description: result.name,
      });
      onSuccess(result);
    } catch (err) {
      toast({
        title: mode === "create" ? "Failed to create deal" : "Failed to update deal",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] max-h-[90vh] overflow-y-auto bg-teams">
        <DialogHeader>
          <DialogTitle className="text-xs font-semibold">
            {mode === "create" ? "Create Deal" : "Edit Deal"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Deal Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className={inputClass}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter deal name"
              disabled={isSubmitting}
            />
          </div>

          {/* Stage */}
          <div>
            <label className="block text-sm font-medium mb-1">Stage</label>
            <select
              className={inputClass}
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              disabled={isSubmitting}
            >
              {/* Show current deal stage even if it doesn't match our standard options */}
              {form.stage && !DEAL_STAGE_OPTIONS.includes(form.stage as any) && (
                <option value={form.stage}>{form.stage}</option>
              )}
              {DEAL_STAGE_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium mb-1">Amount</label>
            <input
              type="number"
              className={inputClass}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0"
              min="0"
              disabled={isSubmitting}
            />
          </div>

          {/* Close Date */}
          <div>
            <label className="block text-sm font-medium mb-1">Close Date</label>
            <input
              type="date"
              className={inputClass}
              value={form.closedDate}
              onChange={(e) => setForm({ ...form, closedDate: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          {/* Company (single-select) — inline dropdown (no portal, so it scrolls inside the Dialog) */}
          <div className="relative">
            <label className="block text-sm font-medium mb-1">Account</label>
            {form.companyId && form.companyName && (
              <div className="flex flex-wrap gap-1 mb-2">
                <Badge variant="secondary" className="text-xs gap-1 pr-1">
                  {form.companyName}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, companyId: "", companyName: "" })}
                    className="hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              </div>
            )}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setCompanyOpen((o) => !o)}
              className={cn(
                inputClass,
                "flex items-center justify-between text-left text-muted-foreground"
              )}
            >
              <span className="truncate">Search accounts...</span>
              <ChevronsUpDown className="ml-2 w-4 h-4 flex-shrink-0 opacity-50" />
            </button>
            {companyOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setCompanyOpen(false)} />
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-md border bg-popover text-popover-foreground shadow-md">
                  <div className="flex items-center border-b px-3">
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    <input
                      autoFocus
                      placeholder="Search accounts..."
                      value={companySearch}
                      onChange={(e) => setCompanySearch(e.target.value)}
                      className="flex h-9 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="p-1" style={{ maxHeight: 220, overflowY: "auto" }} onScroll={handleCompanyScroll}>
                    {loadingCompanies ? (
                      <div className="py-4 flex justify-center">
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : companies.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">No accounts found.</div>
                    ) : (
                      <>
                        {form.companyId && (
                          <button
                            type="button"
                            onClick={() => {
                              setForm({ ...form, companyId: "", companyName: "" });
                              setCompanyOpen(false);
                            }}
                            className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                          >
                            <X className="mr-2 w-3.5 h-3.5 text-muted-foreground" />
                            Clear selection
                          </button>
                        )}
                        {companies.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setForm({ ...form, companyId: c.id, companyName: c.name });
                              setCompanyOpen(false);
                            }}
                            className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm text-left outline-none hover:bg-accent hover:text-accent-foreground"
                          >
                            <Check
                              className={cn(
                                "mr-2 w-4 h-4 flex-shrink-0",
                                form.companyId === c.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <span className="truncate">{c.name}</span>
                          </button>
                        ))}
                        {loadingMoreCompanies && (
                          <div className="py-2 flex justify-center">
                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Contacts (multi-select) — inline dropdown (no portal, so it scrolls inside the Dialog) */}
          <div className="relative">
            <label className="block text-sm font-medium mb-1">Contacts</label>
            {form.contactIds.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {form.contactIds.map((id) => (
                  <Badge
                    key={id}
                    variant="secondary"
                    className="text-xs gap-1 pr-1"
                  >
                    {form.contactNames[id] || id}
                    <button
                      type="button"
                      onClick={() => removeContact(id)}
                      className="hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setContactOpen((o) => !o)}
              className={cn(inputClass, "flex items-center justify-between text-left text-muted-foreground")}
            >
              <span>Search contacts...</span>
              <ChevronsUpDown className="ml-2 w-4 h-4 flex-shrink-0 opacity-50" />
            </button>
            {contactOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setContactOpen(false)} />
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-md border bg-popover text-popover-foreground shadow-md">
                  <div className="flex items-center border-b px-3">
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    <input
                      autoFocus
                      placeholder="Search contacts..."
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      className="flex h-9 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="p-1" style={{ maxHeight: 220, overflowY: "auto" }} onScroll={handleContactScroll}>
                    {loadingContacts ? (
                      <div className="py-4 flex justify-center">
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">No contacts found.</div>
                    ) : (
                      <>
                      {contacts.map((c) => {
                        const displayName =
                          c.displayName || `${c.firstName} ${c.lastName}`.trim() || c.email;
                        const isSelected = form.contactIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleContact(c)}
                            className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm text-left outline-none hover:bg-accent hover:text-accent-foreground"
                          >
                            <Check
                              className={cn(
                                "mr-2 w-4 h-4 flex-shrink-0",
                                isSelected ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm truncate">{displayName}</span>
                              {c.email && (
                                <span className="text-xs text-muted-foreground truncate">{c.email}</span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                      {loadingMoreContacts && (
                        <div className="py-2 flex justify-center">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              className="w-full px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Enter deal description"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !form.name.trim()}
            className="bg-teams-icon hover:bg-teams-icon-hover text-white"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {mode === "create" ? "Creating..." : "Saving..."}
              </>
            ) : mode === "create" ? (
              "Create Deal"
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
