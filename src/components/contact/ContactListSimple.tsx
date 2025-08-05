import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { GridLoader, SyncLoader } from "react-spinners";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn, CreateContact, EditContact, DeleteContact, GetContacts, SearchContacts } from "@/lib/utils";
import { trackEvent } from "@/utils/tracking";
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

// Helper function to convert text to title case
function toTitleCase(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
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
  className?: string;
  onContactAdded?: (contactName: string) => void;
  onContactUpdated?: (updatedContact: Contact) => void;
  onContactDeleted?: (contactId: string) => void; // New prop to notify parent of deleted contact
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
  isSearching,
  className,
  onContactAdded,
  onContactUpdated,
  onContactDeleted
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

      // Check if the response has content before parsing
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        await response.json();
      }

      if (onAddContact) {
        onAddContact({
          ...newContact,
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        });
      }

      // Track successful contact creation
      await trackEvent({
        page: 'Contact',
        element: 'ContactAdded',
        pageAction: 'Contact Added',
        contactName: `${newContact.firstName} ${newContact.lastName}`
      });

      // Show success toast
      toast({
        title: "Success",
        description: `Contact "${newContact.firstName} ${newContact.lastName}" created successfully`,
        variant: "default",
      });

      if (refreshContacts) {
        await refreshContacts(1, true);
      }

      // Notify parent component about the newly added contact
      if (onContactAdded) {
        const contactFullName = `${newContact.firstName} ${newContact.lastName}`.trim();
        onContactAdded(contactFullName);
      }

      // Reset form
      // setNewContact({
      //   id: generateUUID(),
      //   firstName: "",
      //   lastName: "",
      //   displayName: "",
      //   email: "",
      //   designation: "",
      //   linkedin: "",
      //   isActive: true,
      //   userId: "",
      //   createdDate: new Date().toISOString(),
      //   modifiedDate: new Date().toISOString(),
      //   orgId: "",
      // });

      // Close modal
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // Show error toast
      toast({
        title: "Error",
        description: "Failed to create contact. Please try again.",
        variant: "destructive",
      });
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
    <div className={cn("w-100 h-full bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out", className?.includes('w-20') ? "w-20" : "w-80", className)}>
      <div className="p-4 flex justify-between items-center">
        {!className?.includes('w-20') && <h2 className="text-xl font-semibold">Contacts</h2>}
        <div className="flex gap-2">
          {!className?.includes('w-20') && (
            <>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
              >
                <Filter className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={async () => {
                  await trackEvent({
                    page: 'Contact',
                    element: 'AddContactButton',
                    pageAction: 'Click'
                  });
                  // Reset form before showing the modal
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
                  setError(null);
                  setShowAddModal(true);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
              >
                <Plus className="w-5 h-5 text-foreground" />
              </button>
            </>
          )}
        </div>
      </div>

      {showFilters && !className?.includes('w-20') && (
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

      {!className?.includes('w-20') && (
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
      )}

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {sortedContacts.map((contact, index) => (
          <div
            key={`${contact.id}-${index}`}
            onClick={async () => {
              // Track the contact tap
              await trackEvent({
                page: 'Contact',
                element: 'ContactTapped',
                pageAction: 'Viewed',
                contactName: `${contact.firstName} ${contact.lastName}`,
                contactId: contact.id
              });
              handleGroupClick(contact.id);
            }}
            className={cn(
              "group cursor-pointer teams-transition",
              className?.includes('w-20') ? "px-2 py-3" : "px-4 py-3",
              selectedSecondaryItem === contact.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            {className?.includes('w-20') ? (
              <div className="flex justify-center items-center">
                <div className="w-8 h-8 rounded-full bg-teams-icon-hover flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {contact.firstName.charAt(0)}{contact.lastName.charAt(0)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {toTitleCase(contact.firstName)} {toTitleCase(contact.lastName)}
                    </h3>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await trackEvent({
                            page: 'Contact',
                            element: 'ContactEditButton',
                            pageAction: 'Edited',
                            contactName: `${contact.firstName} ${contact.lastName}`,
                            contactId: contact.id
                          });
                          setSelectedContactForAction(contact);
                          setShowEditModal(true);
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                      >
                        <Pencil className="w-4 h-4 text-foreground" />
                      </button>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await trackEvent({
                            page: 'Contact',
                            element: 'ContactDeleteButton',
                            pageAction: 'Deleted',
                            contactName: `${contact.firstName} ${contact.lastName}`,
                            contactId: contact.id
                          });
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
            )}
          </div>
        ))}
        {contacts.length === 0 && !isLoading && (
          <div className={cn("py-3 text-sm text-muted-foreground", className?.includes('w-20') ? "px-2 text-center" : "px-4")}>
            {className?.includes('w-20') ? "No contacts" : (searchValue ? "No contacts found matching your search" : "No contacts found")}
          </div>
        )}

        {/* Loading indicator for infinite scroll */}
        <div
          ref={loadingRef}
          className="py-4 flex flex-col items-center justify-center"
          style={{ minHeight: '80px' }}
        >
          {isLoading && (
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <SyncLoader 
                color="#4F46E5" 
                size={8}
                margin={2}
              />
              {!className?.includes('w-20') && (
                <span>Loading {isSearching ? "search results" : "contacts"}...</span>
              )}
            </div>
          )}
          {!isLoading && hasMore && contacts.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              Scroll for more
            </div>
          )}
          {!hasMore && contacts.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more contacts"}
            </div>
          )}
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add New Contact</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input
                    type="text"
                    value={newContact.firstName}
                    onChange={(e) => setNewContact({...newContact, firstName: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input
                    type="text"
                    value={newContact.lastName}
                    onChange={(e) => setNewContact({...newContact, lastName: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={newContact.email}
                    onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Designation</label>
                  <input
                    type="text"
                    value={newContact.designation}
                    onChange={(e) => setNewContact({...newContact, designation: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">LinkedIn</label>
                  <input
                    type="url"
                    value={newContact.linkedin}
                    onChange={(e) => setNewContact({...newContact, linkedin: e.target.value})}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://linkedin.com/in/username"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Add Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contact Modal */}
      {showEditModal && selectedContactForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Edit Contact</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedContactForAction(null);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!selectedContactForAction) return;

              setError(null);
              setIsSubmitting(true);

              try {
                const response = await fetch(`${API_BASE_URL}/${EditContact}/${selectedContactForAction.id}`, {
                  method: 'PUT',
                  headers: {
                    'authToken': localStorage.getItem('authToken') || '',
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    firstName: selectedContactForAction.firstName,
                    lastName: selectedContactForAction.lastName,
                    email: selectedContactForAction.email,
                    designation: selectedContactForAction.designation,
                    linkedin: selectedContactForAction.linkedin,
                  })
                });

                if (!response.ok) {
                  throw new Error('Failed to update contact');
                }

                // Track successful contact update
                await trackEvent({
                  page: 'Contact',
                  element: 'ContactUpdated',
                  pageAction: 'Edited',
                  contactName: `${selectedContactForAction.firstName} ${selectedContactForAction.lastName}`,
                  contactId: selectedContactForAction.id
                });

                // Show success toast
                toast({
                  title: "Success",
                  description: `Contact "${selectedContactForAction.firstName} ${selectedContactForAction.lastName}" updated successfully`,
                  variant: "default",
                });

                if (refreshContacts) await refreshContacts(1, true);
                
                // Trigger ContactTabularView refresh if contact is currently selected
                if (onContactUpdated) {
                  // Create updated contact object with fresh data
                  const updatedContact: Contact = {
                    ...selectedContactForAction,
                    firstName: selectedContactForAction.firstName,
                    lastName: selectedContactForAction.lastName,
                    email: selectedContactForAction.email,
                    linkedin: selectedContactForAction.linkedin,
                    designation: selectedContactForAction.designation,
                    modifiedDate: new Date().toISOString(),
                  };
                  onContactUpdated(updatedContact);
                }
              } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                // Show error toast
                toast({
                  title: "Error",
                  description: "Failed to update contact. Please try again.",
                  variant: "destructive",
                });
              } finally {
                setIsSubmitting(false);
                setShowEditModal(false);
                setSelectedContactForAction(null);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input
                    type="text"
                    value={selectedContactForAction.firstName}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      firstName: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input
                    type="text"
                    value={selectedContactForAction.lastName}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      lastName: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={selectedContactForAction.email}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      email: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Designation</label>
                  <input
                    type="text"
                    value={selectedContactForAction.designation}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      designation: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">LinkedIn</label>
                  <input
                    type="url"
                    value={selectedContactForAction.linkedin}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      linkedin: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://linkedin.com/in/username"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedContactForAction(null);
                  }}
                  className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedContactForAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Delete Contact</h3>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedContactForAction(null);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-md text-sm text-red-500">
                {error}
              </div>
            )}
            <p className="text-sm mb-6">
              Are you sure you want to delete <strong>{selectedContactForAction.firstName} {selectedContactForAction.lastName}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedContactForAction(null);
                }}
                className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (!selectedContactForAction) return;

                  setError(null);
                  setIsSubmitting(true);

                  try {
                    const response = await fetch(`${API_BASE_URL}/${DeleteContact}/${selectedContactForAction.id}`, {
                      method: 'DELETE',
                      headers: {
                        'authToken': localStorage.getItem('authToken') || '',
                      }
                    });

                    if (!response.ok) {
                      throw new Error('Failed to delete contact');
                    }

                    // Track successful contact deletion
                    await trackEvent({
                      page: 'Contact',
                      element: 'ContactDeleted',
                      pageAction: 'Deleted',
                      contactName: `${selectedContactForAction.firstName} ${selectedContactForAction.lastName}`,
                      contactId: selectedContactForAction.id
                    });

                    // Show success toast
                    toast({
                      title: "Success",
                      description: `Contact "${selectedContactForAction.firstName} ${selectedContactForAction.lastName}" deleted successfully`,
                      variant: "default",
                    });

                    // Notify parent component about the deletion
                    if (onContactDeleted) {
                      onContactDeleted(selectedContactForAction.id);
                    }

                    setShowDeleteConfirm(false);
                    setSelectedContactForAction(null);
                    
                    // If the deleted contact was the selected one, clear the selection
                    if (selectedContact === `${selectedContactForAction.firstName} ${selectedContactForAction.lastName}`) {
                      handleGroupClick(""); // Clear the selected contact
                      setSelectedSecondaryItem(null); // Clear the secondary item
                    }
                    
                    if (refreshContacts) await refreshContacts(1, true);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'An error occurred');
                    // Show error toast
                    toast({
                      title: "Error",
                      description: "Failed to delete contact. Please try again.",
                      variant: "destructive",
                    });
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="px-4 py-2 rounded-md bg-red-500 text-white teams-transition flex items-center gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Contact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
