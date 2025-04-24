import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { format, parseISO, compareDesc } from "date-fns";
import { API_BASE_URL, cn, CreateContact, EditContact, DeleteContact } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { Contact } from "@/types";
import { randomUUID } from "crypto";

type SecondaryItem = { id: string; name: string };
type SecondaryGroup = { name: string; items: SecondaryItem[] };

type SecondaryContentWithItems = {
  title: string;
  items: SecondaryItem[];
  addButton?: string;
};
type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
type SecondaryContentEmpty = { title: string; items: never[] };
type SecondaryContent =
  | SecondaryContentWithItems
  | SecondaryContentWithGroups
  | SecondaryContentEmpty;

type SecondaryNavProps = {
  handleGroupClick: (groupName: string) => void;
  selectedContact: string;
  contacts?: Contact[];
  selectedSecondaryItem: string | null;
  onAddContact?: (contact: Omit<Contact, 'id'>) => void;
  refreshContacts?: () => Promise<void>;
  setSelectedSecondaryItem: (item: string | null) => void;
};

export default function ContactList({
  selectedSecondaryItem,
  selectedContact,
  handleGroupClick,
  contacts,
  onAddContact,
  refreshContacts,
  setSelectedSecondaryItem,
  initialSearchValue = ""
}: SecondaryNavProps & { initialSearchValue?: string }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedContactForAction, setSelectedContactForAction] = useState<Contact | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState(initialSearchValue);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [newContact, setNewContact] = useState<Contact>({
    id: crypto.randomUUID(),
    firstName: "",
    lastName: "",
    displayName: "",
    email: "",
    designation: "",
    linkedin: "",
    isActive: true,
    userId: "", // This should be set by the parent component
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    orgId: "", // This should be set by the parent component
  });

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

      const data = await response.json();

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
        await refreshContacts();
      }

      setShowAddModal(false);
      setNewContact({
        id: crypto.randomUUID(),
        firstName: '',
        lastName: '',
        displayName: '',
        email: '',
        designation: '',
        linkedin: '',
        isActive: true,
        userId: '',
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        orgId: '',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create contact';
      setError(errorMessage);

      // Show error toast
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter and sort contacts
  const filteredContacts = contacts?.filter((contact) => {
    if (!searchValue) return true;
    const searchLower = searchValue.toLowerCase();

    // Create full name for searching
    const fullName = `${contact.firstName || ''} ${contact.lastName || ''}`.toLowerCase().trim();

    return (
      contact.firstName?.toLowerCase().includes(searchLower) ||
      contact.lastName?.toLowerCase().includes(searchLower) ||
      fullName.includes(searchLower) ||
      contact.email?.toLowerCase().includes(searchLower) ||
      contact.designation?.toLowerCase().includes(searchLower)
    );
  }) || [];

  // Sort contacts based on current sort settings
  const sortedContacts = [...filteredContacts].sort((a, b) => {
    if (sortBy === 'name') {
      const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
      const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
      return sortOrder === 'asc' 
        ? nameA.localeCompare(nameB) 
        : nameB.localeCompare(nameA);
    } else {
      // Sort by modification date
      return sortOrder === 'asc' 
        ? compareDesc(parseISO(b.modifiedDate), parseISO(a.modifiedDate))
        : compareDesc(parseISO(a.modifiedDate), parseISO(b.modifiedDate));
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
          <div className="text-sm font-medium mb-2">Sort by:</div>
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
              <span>Last Modified</span>
              {sortBy === 'date' && (
                sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg w-[384px] max-w-[800px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add Contact</h3>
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
                  <label className="block text-sm font-medium mb-1">
                    First Name
                    <span className="text-xs text-gray-400 ml-1">(Fill at least one: First Name, Last Name, Email, or LinkedIn)</span>
                  </label>
                  <input
                    type="text"
                    value={newContact.firstName}
                    onChange={(e) => setNewContact({ ...newContact, firstName: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input
                    type="text"
                    value={newContact.lastName}
                    onChange={(e) => setNewContact({ ...newContact, lastName: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">LinkedIn</label>
                  <input
                    type="url"
                    value={newContact.linkedin}
                    onChange={(e) => setNewContact({ ...newContact, linkedin: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="https://linkedin.com/in/username"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Designation</label>
                  <input
                    type="text"
                    value={newContact.designation}
                    onChange={(e) => setNewContact({ ...newContact, designation: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium teams-transition flex items-center gap-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Contact'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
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

                setShowEditModal(false);
                setSelectedContactForAction(null);
                if (refreshContacts) await refreshContacts();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
              } finally {
                setIsSubmitting(false);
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

                    setShowDeleteConfirm(false);
                    setSelectedContactForAction(null);
                    handleGroupClick(''); // Clear selected contact
                    setSelectedSecondaryItem(null); // Clear selected secondary item
                    if (refreshContacts) await refreshContacts();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'An error occurred');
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
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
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
        {sortedContacts.length === 0 && (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            No contacts found
          </div>
        )}
      </div>
    </div>
  );
}
