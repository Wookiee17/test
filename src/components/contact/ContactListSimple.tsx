import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn, CreateContact, EditContact, DeleteContact, GetContacts, SearchContacts } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { Contact } from "@/types";

// Helper function to generate UUID in browser
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

type SecondaryNavProps = {
  handleGroupClick: (groupName: string) => void;
  selectedContact: string;
  contacts: Contact[];
  selectedSecondaryItem: string | null;
  onAddContact?: (contact: Omit<Contact, 'id'>) => void;
  refreshContacts: (pageNum?: number, isInitialLoad?: boolean) => Promise<void>;
  setSelectedSecondaryItem: (item: string | null) => void;
  initialSearchValue?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isSearching: boolean;
};

export default function ContactListSimple({
  selectedSecondaryItem,
  selectedContact,
  handleGroupClick,
  contacts,
  onAddContact,
  refreshContacts,
  setSelectedSecondaryItem,
  initialSearchValue = "",
  searchValue,
  onSearchChange,
  onClearSearch,
  isLoading,
  hasMore,
  onLoadMore,
  isSearching
}: SecondaryNavProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedContactForAction, setSelectedContactForAction] = useState<Contact | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Local refs for infinite scrolling
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [newContact, setNewContact] = useState<Contact>({
    id: generateUUID(),
    firstName: "",
    lastName: "",
    displayName: "",
    email: "",
    designation: "",
    linkedin: "",
    isActive: true,
    userId: "",
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    orgId: "",
  });

  // Initialize intersection observer for infinite scrolling
  useEffect(() => {
    // Disconnect previous observer if exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: "100px" 
      }
    );

    // Observe loading element if it exists
    if (loadingRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [onLoadMore, hasMore, isLoading]);

  const validateForm = () => {
    if (!newContact.firstName && !newContact.lastName && !newContact.email && !newContact.linkedin) {
      setError('At least one of First Name, Last Name, Email, or LinkedIn is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/${CreateContact}`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: newContact.id,
          firstName: newContact.firstName,
          lastName: newContact.lastName,
          email: newContact.email,
          designation: newContact.designation,
          linkedin: newContact.linkedin,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create contact');
      }

      await response.json();

      if (onAddContact) {
        onAddContact({
          ...newContact,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        });
      }

      // Show success toast
      toast({
        title: "Success",
        description: "Contact created successfully",
      });

      if (refreshContacts) {
        await refreshContacts(1, true);
      }

      // Reset form
      setNewContact({
        id: generateUUID(),
        firstName: "",
        lastName: "",
        displayName: "",
        email: "",
        designation: "",
        linkedin: "",
        isActive: true,
        userId: "",
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        orgId: "",
      });

      // Close modal
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter and sort contacts
  const sortedContacts = [...contacts]
    .sort((a, b) => {
      if (sortBy === 'name') {
        const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
        const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
        return sortOrder === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      } else {
        return sortOrder === 'asc'
          ? new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
          : new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
      }
    });

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const handleSortByChange = (newSortBy: 'name' | 'date') => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold">Contacts</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <Filter className="w-5 h-5 text-foreground" />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-sm font-medium">Sort by:</div>
            <button 
              onClick={() => setShowFilters(false)}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => handleSortByChange('name')}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'name' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
            >
              <span>Name</span>
              {sortBy === 'name' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <button 
              onClick={() => handleSortByChange('date')}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${sortBy === 'date' ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
            >
              <span>Date Added</span>
              {sortBy === 'date' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchValue && (
            <button
              onClick={onClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
            >
              <X className="w-3 h-3 text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {sortedContacts.map((contact) => (
          <div
            key={contact.id}
            onClick={() => handleGroupClick(contact.id)}
            className={cn(
              "group px-4 py-3 cursor-pointer teams-transition",
              selectedSecondaryItem === contact.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {contact.firstName} {contact.lastName}
                  </h3>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedContactForAction(contact);
                        setShowEditModal(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedContactForAction(contact);
                        setShowDeleteConfirm(true);
                      }}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
                    >
                      <Trash2 className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>
                <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                  {contact.designation || contact.email}
                </p>
              </div>
            </div>
          </div>
        ))}
        {contacts.length === 0 && !isLoading && (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            {searchValue ? "No contacts found matching your search" : "No contacts found"}
          </div>
        )}

        {/* Loading indicator for infinite scroll */}
        <div
          ref={loadingRef}
          className="py-4 flex justify-center"
          style={{ minHeight: '40px' }}
        >
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading {isSearching ? "search results" : "more contacts"}...</span>
            </div>
          )}
          {!isLoading && hasMore && contacts.length > 0 && (
            <div className="text-xs text-muted-foreground">
              Scroll for more
            </div>
          )}
          {!hasMore && contacts.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more contacts"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
