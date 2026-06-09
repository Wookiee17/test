import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import type { ComponentType, SVGProps, MouseEvent as ReactMouseEvent, FocusEvent as ReactFocusEvent } from "react";
import { Search, Filter, Plus, MoreHorizontal, X, Loader2, Pencil, Trash2, ChevronDown, ChevronUp, Check, ChevronsUpDown, ArrowUpDown, Linkedin } from "lucide-react";
import { Mail20Regular, Chat20Regular, CalendarLtr20Regular, Video20Regular, Mic20Regular, Call20Regular, Note20Regular, TaskListSquareLtr20Regular } from "@fluentui/react-icons";
import { GridLoader, SyncLoader } from "react-spinners";
import { format, parseISO, compareDesc, formatDistanceToNow, differenceInHours, differenceInDays } from "date-fns";
import { API_BASE_URL, GoLang_API_BASE_URL, API_ENDPOINTS, cn, CreateContact, EditContact, DeleteContact, GetContacts, SearchContacts, GetContactsPaginated, getAppVersionParam, Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { addContactToCache, updateContactInCache, removeContactFromCache, saveContactObject, updateContactObject, deleteContactObject } from "@/utils/indexedDB";
import { trackEvent } from "@/utils/tracking";
import { toast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Contact, ContactStage, TeamMember } from "@/types";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { COLORS, getOutreachPriorityColor as getColorFromCooldown } from "@/lib/colors";
import { getContactStage, STAGE_META } from "./utils/contactStage";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { RoleFilterItem } from "@/hooks/useRoleFiltersForList";

// Helper function to generate UUID in browser
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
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

// Use centralized color function from @/lib/colors
const getOutreachPriorityColor = getColorFromCooldown;

// Read outreach cooldown date from a contact record (supports both casing variants)
function getOutreachCooldownFromContact(contact: Partial<Contact> & { OutreachCooldown?: string }): string | undefined {
  return contact?.outreachCooldown || contact?.OutreachCooldown || undefined;
}

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
type InteractionChannel = 'email' | 'dm' | 'meeting' | 'call' | 'videoNote' | 'voiceNote' | 'note' | 'task';
const CHANNEL_ORDER: InteractionChannel[] = ['email', 'dm', 'voiceNote', 'videoNote', 'call', 'meeting', 'note', 'task'];
const INTERACTION_PANEL_WIDTH = 320; // Tailwind w-80
const INTERACTION_PANEL_BASE_HEIGHT = 56; // header + padding
const INTERACTION_PANEL_ROW_HEIGHT = 28; // per interaction row
const INTERACTION_PANEL_VERTICAL_OFFSET = 8;
const VIEWPORT_SAFE_PADDING = 16;

function getInteractionPanelPosition(triggerRect: DOMRect, panelHeight: number) {
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : INTERACTION_PANEL_WIDTH + VIEWPORT_SAFE_PADDING * 2;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : panelHeight + VIEWPORT_SAFE_PADDING * 2;

  let x = triggerRect.right - INTERACTION_PANEL_WIDTH;
  let y = triggerRect.bottom + INTERACTION_PANEL_VERTICAL_OFFSET;

  if (x < VIEWPORT_SAFE_PADDING) {
    x = VIEWPORT_SAFE_PADDING;
  } else if (x + INTERACTION_PANEL_WIDTH > viewportWidth - VIEWPORT_SAFE_PADDING) {
    x = viewportWidth - VIEWPORT_SAFE_PADDING - INTERACTION_PANEL_WIDTH;
  }

  if (y + panelHeight > viewportHeight - VIEWPORT_SAFE_PADDING) {
    y = Math.max(VIEWPORT_SAFE_PADDING, triggerRect.top - INTERACTION_PANEL_VERTICAL_OFFSET - panelHeight);
  }

  return { x, y };
}

// Helper function to get interaction icon and color
function getInteractionDetails(type: string): { Icon: IconComponent; color: string; label: string } {
  const normalizedType = type.toLowerCase().replace(/\s+/g, '');
  switch (normalizedType) {
    case 'email':
      return { Icon: Mail20Regular, color: '#EF4444', label: 'Mail' };
    case 'videonote':
      return { Icon: Video20Regular, color: '#F59E0B', label: 'Video Note' };
    case 'video':
      return { Icon: Video20Regular, color: '#F59E0B', label: 'Video' };
    case 'voicenote':
    case 'voicemessage':
      return { Icon: Mic20Regular, color: '#10B981', label: 'Voice Message' };
    case 'voice':
      return { Icon: Mic20Regular, color: '#10B981', label: 'Voice' };
    case 'meeting':
      return { Icon: CalendarLtr20Regular, color: '#8B5CF6', label: 'Meeting' };
    case 'dm':
    case 'directmessage':
      return { Icon: Chat20Regular, color: '#06B6D4', label: 'DM' };
    case 'call':
      return { Icon: Call20Regular, color: '#EC4899', label: 'Call' };
    case 'note':
      return { Icon: Note20Regular, color: '#0EA5E9', label: 'Note' };
    case 'task':
      return { Icon: TaskListSquareLtr20Regular, color: '#22C55E', label: 'Task' };
    default:
      return { Icon: Chat20Regular, color: '#6B7280', label: type };
  }
}

// Helper function to extract interactions from lastActivityTime
function getContactInteractions(contact: Contact): Array<{ type: string; date: string | null }> {
  if (!contact.lastActivityTime) return [];
  
  const interactions: Array<{ type: string; date: string | null }> = [];
  
  const activityMap: Record<string, string | null> = {
    email: contact.lastActivityTime.email,
    dm: contact.lastActivityTime.dm,
    meeting: contact.lastActivityTime.meeting,
    call: contact.lastActivityTime.call,
    videoNote: contact.lastActivityTime.videoNote,
    voiceNote: contact.lastActivityTime.voiceNote,
    note: contact.lastActivityTime.note,
    task: contact.lastActivityTime.task,
  };
  
  for (const [type, date] of Object.entries(activityMap)) {
    if (date) {
      interactions.push({ type, date });
    }
  }

  const lastType = contact.lastActivityTime.lastType;
  const lastTime = contact.lastActivityTime.lastTime;
  if (lastType && lastTime) {
    const normalized = lastType.toLowerCase();
    const exists = interactions.some(interaction => interaction.type.toLowerCase() === normalized && interaction.date === lastTime);
    if (!exists) {
      interactions.push({ type: lastType, date: lastTime });
    }
  }
  
  return interactions;
}

// SAL-597: reflect the effective stage — always returns a color (grey = #9CA3AF fallback).
function getStageIndicator(contact: Contact) {
  const stage = getContactStage(contact);
  return { color: STAGE_META[stage].color, title: STAGE_META[stage].label };
}

function getInteractionTimeInfo(dateString: string) {
  const dateObj = new Date(dateString);
  const relativeLabel = formatDistanceToNow(dateObj, { addSuffix: true }).replace(/^about /, '').replace('less than a minute ago', '1 minute ago');
  const hoursDifference = Math.abs(differenceInHours(new Date(), dateObj));
  const showExactTime = hoursDifference < 24;
  const exactLabel = showExactTime ? format(dateObj, 'hh:mm a') : format(dateObj, 'MMM d, yyyy');
  return { relativeLabel, exactLabel, showExactTime };
}

// Returns green/yellow/red based on how long ago the interaction occurred
function getInteractionRecencyColor(dateString: string): string {
  const days = differenceInDays(new Date(), new Date(dateString));
  if (days < 3) return '#10B981';  // green  – < 3 days
  if (days <= 7) return '#F59E0B'; // yellow – 3–7 days
  return '#EF4444';                // red    – > 7 days
}

function getChannelInteractions(contact: Contact): Array<{ type: InteractionChannel; date: string }> {
  if (!contact.lastActivityTime) return [];
  const entries: Array<{ type: InteractionChannel; date: string }> = [];
  CHANNEL_ORDER.forEach((channel) => {
    const timestamp = contact.lastActivityTime?.[channel];
    if (timestamp) {
      entries.push({ type: channel, date: timestamp });
    }
  });
  return entries;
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
  onContactAdded?: (contactName: string, contactId: string) => void;
  onContactUpdated?: (updatedContact: Contact) => void;
  onContactDeleted?: (contactId: string) => void;
  onIndustryFilterChange?: (industry: string | null) => void;
  onStageFilterChange?: (stage: string | null) => void; // New prop for stage filtering
  onSortChange?: (sortBy: 'name' | 'date', order: 'asc' | 'desc') => void; // New prop for sorting
  onViewFilterChange?: (viewFilter: "alphabetical" | "mydeals") => void; // New prop for view filter (All Contacts / My Deals)
  selectedIndustryFilter?: string | null; // Controlled industry filter from parent
  selectedStageFilter?: ContactStage | null; // Controlled stage filter from parent (SAL-597: incl. 'grey')
  selectedViewFilter?: 'all' | 'mydeals'; // Controlled view filter from parent
  roleFilters?: RoleFilterItem[];
  selectedRoleFilterId?: string | null;
  onRoleFilterChange?: (filterId: string | null) => void;
  isTeamManager?: boolean;
  currentUserId?: string;
  teamMembers?: TeamMember[];
  selectedMemberUserIds?: string[];
  onMemberFilterChange?: (ids: string[]) => void;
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
  onContactDeleted,
  onIndustryFilterChange,
  onStageFilterChange,
  onSortChange,
  onViewFilterChange,
  selectedIndustryFilter,
  selectedStageFilter,
  selectedViewFilter,
  roleFilters,
  selectedRoleFilterId,
  onRoleFilterChange,
  isTeamManager = false,
  currentUserId = "",
  teamMembers = [],
  selectedMemberUserIds = [],
  onMemberFilterChange,
}: SecondaryNavProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedContactForAction, setSelectedContactForAction] = useState<Contact | null>(null);
  const [originalLinkedinUrl, setOriginalLinkedinUrl] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [roleFilterExpanded, setRoleFilterExpanded] = useState(false);
  const [stageFilterExpanded, setStageFilterExpanded] = useState(false);
  const [industryFilterExpanded, setIndustryFilterExpanded] = useState(false);
  const [memberFilterExpanded, setMemberFilterExpanded] = useState(false);
  const [showSorting, setShowSorting] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  // Industry interfaces
  interface Industry {
    id: string;   // This will be the 'code' from API
    name: string; // This will be the 'title' from API
  }

  // Interface for the raw industry data from API
  interface Industry {
    id: string;
    name: string;
  }

  interface IndustryApiItem {
    code: string;
    title: string;
  }

  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [industryFilterSearch, setIndustryFilterSearch] = useState('');

  // Add state for industry dropdown (for add/edit forms)
  const [selectedIndustryForAdd, setSelectedIndustryForAdd] = useState<Industry | null>(null);
  const [selectedIndustryForEdit, setSelectedIndustryForEdit] = useState<Industry | null>(null);
  const [industrySearchAdd, setIndustrySearchAdd] = useState('');
  const [industrySearchEdit, setIndustrySearchEdit] = useState('');
  const [industryPopoverAddOpen, setIndustryPopoverAddOpen] = useState(false);
  const [industryPopoverEditOpen, setIndustryPopoverEditOpen] = useState(false);
  const [hoveredInteractionId, setHoveredInteractionId] = useState<string | null>(null);
  const [interactionPanelPosition, setInteractionPanelPosition] = useState<{ x: number; y: number } | null>(null);
  const [filteredIndustriesAdd, setFilteredIndustriesAdd] = useState<Industry[]>([]);
  const [filteredIndustriesEdit, setFilteredIndustriesEdit] = useState<Industry[]>([]);

  // Team member filter options from API
  const teamMemberFilterOptions = teamMembers.map((m) => ({
    userId: m.id,
    name: `${m.firstName} ${m.lastName}`,
  }));

  const handleRealtimeContactUpdate = useCallback(async (updatedContact: Contact) => {
    if (onContactUpdated) {
      onContactUpdated(updatedContact);
    }

    if (refreshContacts) {
      try {
        await refreshContacts(1, true);
      } catch (error) {
        console.error("[ContactListSimple] Failed to refresh contacts after WebSocket update", error);
      }
    }
  }, [onContactUpdated, refreshContacts]);

  useWebSocket({ onContactUpdated: handleRealtimeContactUpdate });

  // Refresh list (and active search) after any interaction is logged or edited.
  useEffect(() => {
    const handler = () => { if (refreshContacts) refreshContacts(1, true); };
    window.addEventListener("contact-activity-logged", handler);
    return () => window.removeEventListener("contact-activity-logged", handler);
  }, [refreshContacts]);

  // Debug logging for industries state
  useEffect(() => {
    console.log('Industries state updated:', industries);
    console.log('Industries count:', industries.length);
  }, [industries]);

  // Sync local selected filters with parent-controlled filters so UI reflects true filter state
  useEffect(() => {
    setSelectedIndustry(selectedIndustryFilter ?? null);
  }, [selectedIndustryFilter]);

  useEffect(() => {
    setSelectedStage(selectedStageFilter ?? null);
  }, [selectedStageFilter]);

  // Fetch industries on component mount
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        // Use the same GoLang API endpoint as DMTemplate form
        const industryEndpoint = `${GoLang_API_BASE_URL}/C3DDE147`;
        console.log('Fetching industries from GoLang API:', industryEndpoint);
        console.log('Auth token exists:', !!localStorage.getItem('authToken'));

        const response = await fetch(industryEndpoint, {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          },
        });

        console.log('Industries API response status:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('Industries API response data:', data);
          console.log('Data type:', typeof data);
          console.log('Response structure:', Object.keys(data));

          // Handle the GoLang API response structure { data: [{ code, title }] }
          if (data.data && Array.isArray(data.data)) {
            console.log('Setting industries:', data.data.length, 'items');
            console.log('First few industries:', data.data.slice(0, 3));

            // Map the API response to our expected structure (id, name)
            const formattedIndustries = data.data.map((industry: IndustryApiItem) => ({
              id: industry.code || `industry-${industry.title.toLowerCase().replace(/\s+/g, '-')}`,
              name: industry.title
            }));

            console.log('Formatted industries:', formattedIndustries.slice(0, 3)); // Log first 3 for debugging
            setIndustries(formattedIndustries);
            setFilteredIndustriesAdd(formattedIndustries);
            setFilteredIndustriesEdit(formattedIndustries);
          } else {
            console.log('Unexpected API response structure - expected { data: [...] }:', data);
            console.log('Full response structure:', JSON.stringify(data, null, 2));
            setFallbackIndustries();
          }
        } else {
          console.error('Industries API failed with status:', response.status);
          const errorText = await response.text();
          console.error('Error response:', errorText);
          setFallbackIndustries();
        }
      } catch (error) {
        console.error('Error fetching industries:', error);
        setFallbackIndustries();
      }
    };

    const setFallbackIndustries = () => {
      // Try to extract industries from existing contacts first
      if (contacts.length > 0) {
        const contactIndustries = [...new Set(contacts
          .filter(contact => contact.industry)
          .map(contact => contact.industry))]
          .map((industry, index) => ({ id: `contact-${index}`, name: industry! }));

        if (contactIndustries.length > 0) {
          console.log('Using industries from contacts:', contactIndustries);
          setIndustries(contactIndustries);
          setFilteredIndustriesAdd(contactIndustries);
          setFilteredIndustriesEdit(contactIndustries);
          return;
        }
      }

      // If no contact industries, use test industries that match the API format
      const testIndustriesData = [
        "Artificial Intelligence",
        "Automotive",
        "B2B E-commerce",
        "Banking",
        "Environmental Services",
        "Finance",
        "Financial Services",
        "Food & Beverages",
        "Hospital & Health Care",
        "Hospitality",
        "Information Technology & Services",
        "Logistics",
        "Machinery",
        "Management Consulting",
        "Package/Freight Delivery",
        "Pharmaceuticals",
        "Professional, Scientific, and Technical Services",
        "Research",
        "Software",
        "Technology",
        "Transportation/Trucking/Railroad",
        "Utilities"
      ];

      const testIndustries = testIndustriesData.map((industryName, index) => ({
        id: `test-${index}-${industryName.toLowerCase().replace(/\s+/g, '-')}`,
        name: industryName
      }));

      console.log('Using test industries as fallback:', testIndustries);
      setIndustries(testIndustries);
      setFilteredIndustriesAdd(testIndustries);
      setFilteredIndustriesEdit(testIndustries);
    };

    fetchIndustries();
  }, [contacts]);

  // Handle industry search for Add form
  const handleIndustrySearchAdd = useCallback((searchTerm: string) => {
    setIndustrySearchAdd(searchTerm);
    if (!searchTerm.trim()) {
      setFilteredIndustriesAdd(industries);
      return;
    }

    const filtered = industries.filter(industry =>
      industry.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredIndustriesAdd(filtered);
  }, [industries]);

  // Handle industry search for Edit form
  const handleIndustrySearchEdit = useCallback((searchTerm: string) => {
    setIndustrySearchEdit(searchTerm);
    if (!searchTerm.trim()) {
      setFilteredIndustriesEdit(industries);
      return;
    }

    const filtered = industries.filter(industry =>
      industry.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredIndustriesEdit(filtered);
  }, [industries]);

  // Handle selecting an industry from Add form search results
  const handleSelectIndustryAdd = (industry: Industry) => {
    setSelectedIndustryForAdd(industry);
    setIndustrySearchAdd(industry.name);
    setIndustryPopoverAddOpen(false);
    setNewContact({ ...newContact, industry: industry.name });
  };

  // Handle selecting an industry from Edit form search results
  const handleSelectIndustryEdit = (industry: Industry) => {
    setSelectedIndustryForEdit(industry);
    setIndustrySearchEdit(industry.name);
    setIndustryPopoverEditOpen(false);
    if (selectedContactForAction) {
      setSelectedContactForAction({ ...selectedContactForAction, industry: industry.name });
    }
  };

  // Handle creating custom industry for Add form if not found
  const handleCreateCustomIndustryAdd = () => {
    if (!industrySearchAdd.trim()) return;

    const customIndustry: Industry = {
      id: crypto.randomUUID(),
      name: industrySearchAdd.trim()
    };

    // Add to industries list
    setIndustries(prev => [...prev, customIndustry]);
    setFilteredIndustriesAdd(prev => [...prev, customIndustry]);
    setFilteredIndustriesEdit(prev => [...prev, customIndustry]);

    // Select this industry
    setSelectedIndustryForAdd(customIndustry);
    setIndustryPopoverAddOpen(false);
    setNewContact({ ...newContact, industry: customIndustry.name });
  };

  // Handle creating custom industry for Edit form if not found
  const handleCreateCustomIndustryEdit = () => {
    if (!industrySearchEdit.trim()) return;

    const customIndustry: Industry = {
      id: crypto.randomUUID(),
      name: industrySearchEdit.trim()
    };

    // Add to industries list
    setIndustries(prev => [...prev, customIndustry]);
    setFilteredIndustriesAdd(prev => [...prev, customIndustry]);
    setFilteredIndustriesEdit(prev => [...prev, customIndustry]);

    // Select this industry
    setSelectedIndustryForEdit(customIndustry);
    setIndustryPopoverEditOpen(false);
    if (selectedContactForAction) {
      setSelectedContactForAction({ ...selectedContactForAction, industry: customIndustry.name });
    }
  };

  // Local refs for infinite scrolling
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  // Refs for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);

  const [newContact, setNewContact] = useState<Contact>({
    id: generateUUID(),
    firstName: "",
    lastName: "",
    displayName: "",
    email: "",
    phone: "",
    designation: "",
    linkedin: "",
    isActive: true,
    userId: "",
    createdDate: new Date().toISOString(),
    modifiedDate: new Date().toISOString(),
    orgId: "",
  });

  // Stable callback for intersection observer
  const handleIntersection = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    if (entry.isIntersecting && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [hasMore, isLoading, onLoadMore]);

  // Initialize intersection observer for infinite scrolling
  useEffect(() => {
    // Disconnect previous observer if exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    // Create new observer
    observerRef.current = new IntersectionObserver(
      handleIntersection,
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
  }, [handleIntersection]);

  // Handle click outside to close filter/sort dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close sort dropdown if clicking outside
      if (showSorting &&
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(target) &&
        sortButtonRef.current &&
        !sortButtonRef.current.contains(target)) {
        setShowSorting(false);
      }

      // Close filter dropdown if clicking outside
      if (showFilters &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(target) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(target)) {
        setShowFilters(false);
        setIndustryFilterSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilters, showSorting]);

  const validateForm = () => {
    if (!newContact.firstName.trim()) {
      setError('First Name is required');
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
      const response = await fetch(`${API_BASE_URL}/${CreateContact}?${getAppVersionParam()}`, {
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
          phone: newContact.phone,
          designation: newContact.designation,
          linkedin: newContact.linkedin,
          industry: newContact.industry,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create contact');
      }

      // Parse the response — API returns a plain string UUID
      let cid = "";
      try {
        const data = await response.json();
        cid = typeof data === "string" ? data : (data.id || "");
      }
      catch (error) {
        console.error('Error parsing create contact response:', error);
      }

      const createdContact: Contact = {
        ...newContact,
        id: cid,
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
      };

      if (onAddContact) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id: _id, ...contactWithoutId } = createdContact;
        onAddContact(contactWithoutId);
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

      // Update cache and local storage with new contact
      try {
        // Add to list cache
        await addContactToCache(createdContact);
        console.log('[ContactListSimple] Added new contact to cache');

        // Save to local storage
        await saveContactObject(createdContact);
        console.log('[ContactListSimple] Saved new contact to local storage');
      } catch (error) {
        console.error('[ContactListSimple] Failed to add contact to cache/storage:', error);
      }

      if (refreshContacts) {
        await refreshContacts(1, true);
      }

      // Notify parent component about the newly added contact
      if (onContactAdded) {
        const contactFullName = `${newContact.firstName} ${newContact.lastName}`.trim();
        onContactAdded(contactFullName, createdContact.id);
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

  // Contacts are now filtered and sorted via API calls in Dashboard
  // No local filtering/sorting needed - just use the contacts array as-is
  const displayContacts = contacts;

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    if (onSortChange) {
      onSortChange(sortBy, newOrder);
    }
  };

  const handleSortByChange = (newSortBy: 'name' | 'date') => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
      if (onSortChange) {
        onSortChange(newSortBy, 'asc');
      }
    }
  };

  return (
    <div className={cn("w-100 h-full bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out", className?.includes('w-20') ? "w-20" : "w-80", className)}>
      <div className="p-4 flex justify-between items-center">
        {!className?.includes('w-20') && <h2 className="text-[20px] font-semibold">Contacts</h2>}
        <div className="flex gap-2">
          {!className?.includes('w-20') && (
            <>
              <button
                ref={sortButtonRef}
                onClick={() => setShowSorting(!showSorting)}
                className="relative w-8 h-8 rounded-md flex items-center justify-center teams-transition bg-teams-hover"
                title="Sort contacts"
              >
                <ArrowUpDown className="w-5 h-5" />
              </button>
              <button
                ref={filterButtonRef}
                onClick={() => setShowFilters(!showFilters)}
                className={`relative w-8 h-8 rounded-md flex items-center justify-center teams-transition ${(selectedIndustry || selectedStage || selectedRoleFilterId) ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover'
                  }`}
                title="Filter contacts"
              >
                <Filter className="w-5 h-5" />
                {(selectedIndustry || selectedStage || selectedRoleFilterId) && (
                  <div
                    className="absolute -top-1 -right-1 w-3 h-3 rounded-full border border-white"
                    style={{
                      backgroundColor: selectedStage
                        ? (COLORS.STAGE[selectedStage as ContactStage] ?? COLORS.STATUS.ERROR)
                        : '#EF4444'
                    }}
                  />
                )}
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
                    phone: "",
                    designation: "",
                    linkedin: "",
                    outreachCooldown: undefined,
                    isActive: true,
                    userId: "",
                    createdDate: new Date().toISOString(),
                    modifiedDate: new Date().toISOString(),
                    orgId: "",
                  });
                  setError(null);

                  // Reset industry selection for Add Contact modal
                  setSelectedIndustryForAdd(null);
                  setIndustrySearchAdd('');

                  setShowAddModal(true);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                title="Add Contact"
              >
                <Plus className="w-5 h-5 text-foreground" />
              </button>
            </>
          )}
        </div>
      </div>

      {showSorting && !className?.includes('w-20') && (
        <div ref={sortDropdownRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Sort by:</div>
            <button
              onClick={() => setShowSorting(false)}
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

      {showFilters && !className?.includes('w-20') && (
        <div ref={filterDropdownRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Filter contacts</div>
            <button
              onClick={() => {
                setShowFilters(false);
                setIndustryFilterSearch('');
              }}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>

          {/* Role Filter Section - shown at top */}
          {roleFilters && roleFilters.length > 0 && (
            <div className="mb-1">
              <button
                onClick={() => setRoleFilterExpanded(!roleFilterExpanded)}
                className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
              >
                <span>By Role</span>
                {roleFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {roleFilterExpanded && (
                <div className="flex flex-col gap-1 mt-1 mb-2">
                  <button
                    onClick={() => onRoleFilterChange?.(null)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                      !selectedRoleFilterId
                        ? 'bg-teams-icon-hover text-white'
                        : 'bg-teams-hover hover:bg-teams-hover-darker'
                    }`}
                  >
                    <span>All (No Filter)</span>
                    {!selectedRoleFilterId && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                  {roleFilters.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => onRoleFilterChange?.(f.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                        selectedRoleFilterId === f.id
                          ? 'bg-teams-icon-hover text-white'
                          : 'bg-teams-hover hover:bg-teams-hover-darker'
                      }`}
                    >
                      <span>{f.name}{f.isDefault ? ' (Default)' : ''}</span>
                      {selectedRoleFilterId === f.id && <Check className="w-4 h-4 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Team Members Filter Section - manager only */}
          {isTeamManager && teamMemberFilterOptions.length > 0 && (
            <div className="mb-1">
              <button
                onClick={() => setMemberFilterExpanded(!memberFilterExpanded)}
                className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
              >
                <span>By Team Member</span>
                {memberFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {memberFilterExpanded && (
                <div className="flex flex-col gap-1 mt-1 mb-2">
                  {teamMemberFilterOptions.map((member) => {
                    const isSelected = selectedMemberUserIds.includes(member.userId);
                    return (
                      <button
                        key={member.userId}
                        onClick={() => {
                          const next = isSelected
                            ? selectedMemberUserIds.filter((id) => id !== member.userId)
                            : [...selectedMemberUserIds, member.userId];
                          onMemberFilterChange?.(next);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                          isSelected
                            ? 'bg-teams-icon-hover text-white'
                            : 'bg-teams-hover hover:bg-teams-hover-darker'
                        }`}
                      >
                        <span>{member.name}</span>
                        {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Stage Filter Section */}
          <div className="mb-1">
            <button
              onClick={() => setStageFilterExpanded(!stageFilterExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>By Stage</span>
              {stageFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {stageFilterExpanded && (
              <div className="flex flex-col gap-1 mt-1 mb-2">
                {[
                  { value: 'green', label: STAGE_META.green.label, color: STAGE_META.green.color },
                  { value: 'yellow', label: STAGE_META.yellow.label, color: STAGE_META.yellow.color },
                  { value: 'red', label: STAGE_META.red.label, color: STAGE_META.red.color },
                  { value: 'grey', label: STAGE_META.grey.label, color: STAGE_META.grey.color },
                ].map((stage) => (
                  <button
                    key={stage.value}
                    onClick={() => {
                      console.log('Stage selected:', stage.value);
                      if (selectedIndustry) {
                        setSelectedIndustry(null);
                        if (onIndustryFilterChange) {
                          onIndustryFilterChange(null);
                        }
                      }
                      setSelectedStage(stage.value);
                      if (onStageFilterChange) {
                        onStageFilterChange(stage.value);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${selectedStage === stage.value ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      <span>{stage.label}</span>
                    </div>
                    {selectedStage === stage.value && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-teams-border my-2" />

          {/* Industry Filter Section */}
          <div className="mb-1">
            <button
              onClick={() => setIndustryFilterExpanded(!industryFilterExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>By Industry ({industries.length} available)</span>
              {industryFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {industryFilterExpanded && (
              <>
                <div className="mb-2 mt-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-teams-foreground/50" />
                    <input
                      type="text"
                      placeholder="Search industries..."
                      value={industryFilterSearch}
                      onChange={(e) => setIndustryFilterSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-teams-secondary border border-teams-border rounded-md text-sm text-teams-foreground placeholder-teams-foreground/50 focus:outline-none focus:ring-2 focus:ring-teams-accent"
                    />
                  </div>
                </div>
                <div className="max-h-40 overflow-y-auto">
                  <button
                    onClick={() => {
                      console.log('All Industries selected');
                      setSelectedIndustry(null);
                      if (onIndustryFilterChange) {
                        onIndustryFilterChange(null);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${!selectedIndustry && !selectedStage ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
                  >
                    <span>All Industries</span>
                    {!selectedIndustry && !selectedStage && <Check className="w-4 h-4" />}
                  </button>
                  {industries.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground italic">
                      Loading industries...
                    </div>
                  ) : (() => {
                    const filteredIndustries = industries.filter(industry =>
                      industry.name.toLowerCase().includes(industryFilterSearch.toLowerCase())
                    );

                    if (filteredIndustries.length === 0) {
                      return (
                        <div className="px-3 py-2 text-xs text-muted-foreground italic">
                          No industries found matching "{industryFilterSearch}"
                        </div>
                      );
                    }

                    return filteredIndustries.map((industry) => (
                      <button
                        key={industry.id}
                        onClick={() => {
                          console.log('Industry selected:', industry.name);
                          if (selectedStage) {
                            setSelectedStage(null);
                            if (onStageFilterChange) {
                              onStageFilterChange(null);
                            }
                          }
                          setSelectedIndustry(industry.name);
                          if (onIndustryFilterChange) {
                            onIndustryFilterChange(industry.name);
                          }
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm text-left ${selectedIndustry === industry.name ? 'bg-teams-icon-hover text-white' : 'bg-teams-hover hover:bg-teams-hover-darker'}`}
                      >
                        <span className="truncate" title={industry.name}>{industry.name}</span>
                        {selectedIndustry === industry.name && <Check className="w-4 h-4 flex-shrink-0" />}
                      </button>
                    ));
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      )}


      {!className?.includes('w-20') && (
        <div className="px-4 mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search contacts..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {searchValue && (
              <button
                onClick={() => {
                  onClearSearch();
                  // Refocus the search input after clearing
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
              >
                <X className="w-3 h-3 text-foreground" />
              </button>
            )}
          </div>
          {(selectedIndustry || selectedStage || selectedViewFilter === 'mydeals' || selectedRoleFilterId || selectedMemberUserIds.length > 0) && (
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-xs text-muted-foreground">Filtered by:</span>
                {selectedViewFilter === 'mydeals' && (
                  <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                    My Deals
                  </span>
                )}
                {selectedIndustry && (
                  <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                    {selectedIndustry}
                  </span>
                )}
                {selectedStage && (
                  <span className="px-2 py-1 text-white text-xs rounded-md flex items-center gap-1" style={{
                    backgroundColor: COLORS.STAGE[selectedStage as ContactStage] ?? COLORS.STATUS.ERROR
                  }}>
                    Stage: {STAGE_META[selectedStage as ContactStage]?.label ?? selectedStage}
                  </span>
                )}
                {selectedRoleFilterId && (
                  <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                    By Role: {roleFilters?.find(f => f.id === selectedRoleFilterId)?.name ?? 'Filter'}
                  </span>
                )}
                {selectedMemberUserIds.map(id => {
                  const member = teamMembers.find(m => m.id === id);
                  return member ? (
                    <span key={id} className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md">
                      {member.firstName} {member.lastName}
                    </span>
                  ) : null;
                })}
              </div>
              <button
                onClick={() => {
                  if (selectedViewFilter === 'mydeals' && onViewFilterChange) {
                    onViewFilterChange('alphabetical');
                  }
                  if (selectedIndustry) {
                    setSelectedIndustry(null);
                    if (onIndustryFilterChange) {
                      onIndustryFilterChange(null);
                    }
                  }
                  if (selectedStage) {
                    setSelectedStage(null);
                    if (onStageFilterChange) {
                      onStageFilterChange(null);
                    }
                  }
                  if (selectedRoleFilterId) {
                    onRoleFilterChange?.(null);
                  }
                  if (selectedMemberUserIds.length > 0) {
                    onMemberFilterChange?.([]);
                  }
                }}
                className="text-xs text-muted-foreground hover:text-foreground teams-transition"
              >
                Clear filter
              </button>
            </div>
          )}
        </div>
      )}

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {displayContacts.map((contact, index) => (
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
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <h3 className={cn("text-sm font-medium truncate")}>
                        {(() => {
                          const full = `${contact.firstName || ''} ${contact.lastName || ''}`.trim();
                          return /^(no\s+name\s*)+$/i.test(full) || !full ? 'no name' : `${toTitleCase(contact.firstName)} ${toTitleCase(contact.lastName)}`;
                        })()}
                      </h3>
                      {contact.linkedin && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const linkedinUrl = contact.linkedin.startsWith('http')
                              ? contact.linkedin
                              : `https://linkedin.com/in/${contact.linkedin}`;
                            const newWindow = window.open(linkedinUrl, 'linkedin_window', 'noopener,noreferrer,width=1024,height=768');
                            if (!newWindow) {
                              toast({ title: "Popup blocked", description: "Please allow popups for this site to open LinkedIn profiles." });
                            }
                          }}
                          className="p-0.5 rounded hover:bg-blue-50 transition-colors"
                          title="View LinkedIn profile"
                        >
                          <Linkedin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                        </button>
                      )}
                    </div>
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
                          setOriginalLinkedinUrl(contact.linkedin || "");

                          // Reset and set the industry dropdown to match the contact's current industry
                          if (contact.industry) {
                            const matchingIndustry = industries.find(ind => ind.name === contact.industry);
                            setSelectedIndustryForEdit(matchingIndustry || null);
                          } else {
                            setSelectedIndustryForEdit(null);
                          }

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
                    {contact.companyName && (
                      <span className="text-xs text-muted-foreground block truncate">
                        {contact.companyName}
                      </span>
                    )}
                  </p>
                  {isTeamManager && contact.ownerName && contact.ownerUserId !== currentUserId && (
                    <div className="mt-0.5">
                      <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal pointer-events-none">
                        {contact.ownerName}
                      </Badge>
                    </div>
                  )}
                  {/* Interaction Indicators */}
                  <div className="mt-2 flex items-center gap-2">
                    {(() => {
                      const stageIndicator = getStageIndicator(contact);
                      const interactions = getContactInteractions(contact);
                      const sortedInteractions = [...interactions].sort((a, b) =>
                        new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime()
                      );
                      const channelInteractions = getChannelInteractions(contact);
                      const hasChannelData = channelInteractions.length > 0;

                      const latestInteraction = sortedInteractions[0];

                      if (!contact.outreachCooldown && contact.stage === 'grey') {
                        return (
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: stageIndicator.color }}
                              title={stageIndicator.title}
                            />
                            <span className="text-xs" style={{ color: stageIndicator.color }}>Not interested</span>
                          </div>
                        );
                      }

                      if (!contact.lastActivityTime?.lastTime && !contact.outreachCooldown && !contact.stage) {
                        return null;
                      }

                      if (!latestInteraction || !latestInteraction.date) {
                        const isGrey = getContactStage(contact) === 'grey';
                        return (
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: stageIndicator.color }}
                              title={stageIndicator.title}
                            />
                            {isGrey && (
                              <span className="text-xs" style={{ color: stageIndicator.color }}>Not interested</span>
                            )}
                          </div>
                        );
                      }

                      const { Icon: LatestIcon, color, label } = getInteractionDetails(latestInteraction.type);
                      const { relativeLabel, exactLabel, showExactTime } = getInteractionTimeInfo(latestInteraction.date);
                      const timestampLabel = showExactTime ? `${relativeLabel} • ${exactLabel}` : relativeLabel;
                      const recencyColor = getInteractionRecencyColor(latestInteraction.date);
                      const indicatorColor = stageIndicator.color;

                      const stageDot = (
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: stageIndicator.color }}
                          title={stageIndicator.title}
                        />
                      );

                      if (!hasChannelData) {
                        const isGrey = getContactStage(contact) === 'grey';
                        return (
                          <div className="flex items-center gap-2">
                            {stageDot}
                            <span className="text-xs" style={isGrey ? { color: stageIndicator.color } : undefined}>
                              {isGrey ? 'Not interested' : 'No interactions recorded yet'}
                            </span>
                          </div>
                        );
                      }

                      const showPanel = hoveredInteractionId === contact.id;
                      const panelHeight = INTERACTION_PANEL_BASE_HEIGHT + channelInteractions.length * INTERACTION_PANEL_ROW_HEIGHT;
                      const handleHoverStart = (event: ReactMouseEvent<HTMLDivElement> | ReactFocusEvent<HTMLDivElement>) => {
                        if (hasChannelData) {
                          const rect = event.currentTarget.getBoundingClientRect();
                          const position = getInteractionPanelPosition(rect, panelHeight);
                          setInteractionPanelPosition(position);
                          setHoveredInteractionId(contact.id);
                        }
                      };
                      const handleHoverEnd = () => {
                        if (hoveredInteractionId === contact.id) {
                          setHoveredInteractionId(null);
                          setInteractionPanelPosition(null);
                        }
                      };

                      return (
                        <div
                          className="relative inline-flex items-center gap-2"
                          onMouseEnter={handleHoverStart}
                          onMouseLeave={handleHoverEnd}
                          onFocus={handleHoverStart}
                          onBlur={handleHoverEnd}
                          tabIndex={0}
                          role="group"
                          style={{ overflow: 'visible' }}
                        >
                          {stageDot}
                          <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-transparent">
                            <span className="flex items-center gap-1 text-xs">
                              <LatestIcon primaryFill={indicatorColor} className="w-4 h-4" aria-hidden="true" />
                              <span className="sr-only">{label}</span>
                            </span>
                            <span className="text-xs whitespace-nowrap" style={{ color: indicatorColor }}>{timestampLabel}</span>
                          </div>
                          {showPanel && interactionPanelPosition && (
                            <div
                              className="rounded-lg border border-teams-border bg-teams shadow-xl p-3"
                              role="dialog"
                              aria-label={`Interaction history for ${contact.displayName}`}
                              style={{
                                position: 'fixed',
                                left: interactionPanelPosition.x,
                                top: interactionPanelPosition.y,
                                width: INTERACTION_PANEL_WIDTH,
                                maxWidth: 'calc(100vw - 32px)',
                                zIndex: 1000
                              }}
                            >
                              <div className="space-y-2 text-xs">
                                <div className={`flex items-center justify-between py-1${channelInteractions.filter((entry) => entry.type !== latestInteraction.type).length > 0 ? ' border-b border-teams-border pb-2' : ''}`}>
                                  <div className="flex items-center gap-2">
                                    <LatestIcon primaryFill={indicatorColor} className="w-4 h-4" aria-hidden="true" />
                                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground/80" aria-hidden="true">Latest</span>
                                    <span className="sr-only">Latest {label}</span>
                                  </div>
                                  <span className="whitespace-nowrap" style={{ color: indicatorColor }}>{timestampLabel}</span>
                                </div>
                                {[...channelInteractions]
                                  .filter((entry) => entry.type !== latestInteraction.type)
                                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                  .map((entry) => {
                                    const { Icon: ChannelIcon, label: channelLabel } = getInteractionDetails(entry.type);
                                    const { relativeLabel: channelRelative, exactLabel: channelExact, showExactTime: channelShowExact } = getInteractionTimeInfo(entry.date);
                                    const channelTimestamp = channelShowExact ? `${channelRelative} • ${channelExact}` : channelRelative;
                                    return (
                                      <div key={`${entry.type}-${entry.date}`} className="flex items-center justify-between py-1">
                                        <div className="flex items-center gap-2">
                                          <ChannelIcon primaryFill="#10B981" className="w-4 h-4" aria-hidden="true" />
                                          <span className="sr-only">{channelLabel}</span>
                                        </div>
                                        <span className="whitespace-nowrap" style={{ color: '#10B981' }}>{channelTimestamp}</span>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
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
          {!isLoading && hasMore && displayContacts.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              Scroll for more
            </div>
          )}
          {!hasMore && displayContacts.length > 0 && !className?.includes('w-20') && (
            <div className="text-xs text-muted-foreground">
              {isSearching ? "No more search results" : "No more contacts"}
            </div>
          )}
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowAddModal(false);
            }
          }}
        >
          <div className="bg-teams rounded-lg w-full max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xs font-semibold">Add New Contact</h2>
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
                  <label className="block text-sm font-medium mb-1">First Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newContact.firstName}
                    onChange={(e) => setNewContact({ ...newContact, firstName: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                    required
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
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newContact.phone || ''}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="e.g., +1 555 123 4567"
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
                <div>
                  <label className="block text-sm font-medium mb-1">LinkedIn</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={newContact.linkedin}
                      onChange={(e) => setNewContact({ ...newContact, linkedin: e.target.value })}
                      className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="https://linkedin.com/in/username"
                      disabled={isSubmitting}
                    />
                    {/* 
                    <button
                      type="button"
                      title="Search LinkedIn"
                      onClick={() => {
                        const fn = newContact.firstName?.includes('@') ? newContact.firstName.split('@')[0] : newContact.firstName;
                        const ln = newContact.lastName?.includes('@') ? newContact.lastName.split('@')[0] : newContact.lastName;
                        const keywords = [fn, ln].filter(Boolean).join(' ');
                        if (keywords.trim()) {
                          window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`, '_blank');
                        }
                      }}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md bg-teams-input hover:bg-primary hover:text-white text-foreground teams-transition"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                    */}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Industry</label>
                  <Popover open={industryPopoverAddOpen} onOpenChange={(open) => {
                    setIndustryPopoverAddOpen(open);
                    if (open) {
                      setIndustrySearchAdd('');
                      setFilteredIndustriesAdd(industries);
                    }
                  }}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        className={cn(
                          "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                          !selectedIndustryForAdd && "text-muted-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {selectedIndustryForAdd ? selectedIndustryForAdd.name : "Select industry..."}
                        </div>
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command className="w-full">
                        <CommandInput
                          placeholder="Search industries..."
                          className="h-9"
                          value={industrySearchAdd}
                          onValueChange={handleIndustrySearchAdd}
                        />
                        <CommandList>
                          <CommandEmpty>
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              <div>No matching industries found</div>
                              {industrySearchAdd.trim() && (
                                <button
                                  type="button"
                                  onClick={handleCreateCustomIndustryAdd}
                                  className="mt-2 text-primary hover:underline text-xs"
                                >
                                  Create "{industrySearchAdd.trim()}"
                                </button>
                              )}
                            </div>
                          </CommandEmpty>
                          <CommandGroup>
                            {filteredIndustriesAdd.map((industry) => (
                              <CommandItem
                                key={industry.id}
                                value={industry.name}
                                onSelect={() => handleSelectIndustryAdd(industry)}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedIndustryForAdd?.id === industry.id ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {industry.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  {/* Outreach Due Date removed as per requirement */}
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
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowEditModal(false);
              setSelectedContactForAction(null);
              setOriginalLinkedinUrl("");
            }
          }}
        >
          <div className="bg-teams rounded-lg w-full max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xs font-semibold">Edit Contact</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedContactForAction(null);
                  setOriginalLinkedinUrl("");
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

              if (!selectedContactForAction.firstName.trim()) {
                setError('First Name is required');
                return;
              }

              setError(null);
              setIsSubmitting(true);

              try {
                const response = await fetch(`${API_BASE_URL}/${EditContact}/${selectedContactForAction.id}?${getAppVersionParam()}`, {
                  method: 'PUT',
                  headers: {
                    'authToken': localStorage.getItem('authToken') || '',
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    firstName: selectedContactForAction.firstName,
                    lastName: selectedContactForAction.lastName,
                    email: selectedContactForAction.email,
                    phone: selectedContactForAction.phone,
                    designation: selectedContactForAction.designation,
                    linkedin: selectedContactForAction.linkedin,
                    industry: selectedContactForAction.industry,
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

                // Create updated contact object with fresh data
                const updatedContact: Contact = {
                  ...selectedContactForAction,
                  firstName: selectedContactForAction.firstName,
                  lastName: selectedContactForAction.lastName,
                  email: selectedContactForAction.email,
                  phone: selectedContactForAction.phone,
                  linkedin: selectedContactForAction.linkedin,
                  designation: selectedContactForAction.designation,
                  modifiedDate: new Date().toISOString(),
                };

                // Update cache and local storage with modified contact
                try {
                  // Update in list cache
                  await updateContactInCache(updatedContact);
                  console.log('[ContactListSimple] Updated contact in cache');

                  // Update in local storage
                  await updateContactObject(updatedContact);
                  console.log('[ContactListSimple] Updated contact in local storage');
                } catch (error) {
                  console.error('[ContactListSimple] Failed to update contact in cache/storage:', error);
                }

                if (refreshContacts) await refreshContacts(1, true);

                // If LinkedIn URL was changed, notify the enrichment service (same as "Wrong LinkedIn Match")
                const newLinkedin = selectedContactForAction.linkedin?.trim() || "";
                if (originalLinkedinUrl && newLinkedin && newLinkedin !== originalLinkedinUrl) {
                  fetch(`${Person_enrichment_GoLang_API_BASE_URL}/E4F7A1B2?x-client=saleslife`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      accept: "application/json",
                      authToken: localStorage.getItem("authToken") || "",
                    },
                    body: JSON.stringify({
                      contact_id: selectedContactForAction.id,
                      new_linkedin_url: newLinkedin,
                      old_linkedin_url: originalLinkedinUrl,
                      person_id: "",
                    }),
                  }).catch(() => {});
                }

                // Trigger ContactTabularView refresh if contact is currently selected
                if (onContactUpdated) {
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
                setOriginalLinkedinUrl("");
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={selectedContactForAction.firstName}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      firstName: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                    required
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
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    value={selectedContactForAction.phone || ''}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      phone: e.target.value
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="e.g., +1 555 123 4567"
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
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={selectedContactForAction.linkedin ?? ""}
                      onChange={(e) => setSelectedContactForAction({
                        ...selectedContactForAction,
                        linkedin: e.target.value
                      })}
                      className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
                      placeholder="https://linkedin.com/in/username"
                      disabled={isSubmitting || !!originalLinkedinUrl}
                    />
                    <button
                      type="button"
                      title={selectedContactForAction.linkedin ? "Open LinkedIn" : "Search LinkedIn"}
                      disabled={isSubmitting}
                      onClick={() => {
                        if (selectedContactForAction.linkedin) {
                          const url = selectedContactForAction.linkedin.startsWith('http') ? selectedContactForAction.linkedin : `https://${selectedContactForAction.linkedin}`;
                          window.open(url, '_blank');
                        } else {
                          const keywords = [selectedContactForAction.firstName, selectedContactForAction.lastName].filter(Boolean).join(' ');
                          if (keywords.trim()) {
                            window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`, '_blank');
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
                  <Popover open={industryPopoverEditOpen} onOpenChange={(open) => {
                    setIndustryPopoverEditOpen(open);
                    if (open) {
                      setIndustrySearchEdit(selectedContactForAction.industry || '');
                      setFilteredIndustriesEdit(industries);
                    }
                  }}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        className={cn(
                          "w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                          !selectedIndustryForEdit && !selectedContactForAction.industry && "text-muted-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {selectedIndustryForEdit ? selectedIndustryForEdit.name : selectedContactForAction.industry || "Select industry..."}
                        </div>
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command className="w-full">
                        <CommandInput
                          placeholder="Search industries..."
                          className="h-9"
                          value={industrySearchEdit}
                          onValueChange={handleIndustrySearchEdit}
                        />
                        <CommandList>
                          <CommandEmpty>
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              <div>No matching industries found</div>
                              {industrySearchEdit.trim() && (
                                <button
                                  type="button"
                                  onClick={handleCreateCustomIndustryEdit}
                                  className="mt-2 text-primary hover:underline text-xs"
                                >
                                  Create "{industrySearchEdit.trim()}"
                                </button>
                              )}
                            </div>
                          </CommandEmpty>
                          <CommandGroup>
                            {filteredIndustriesEdit.map((industry) => (
                              <CommandItem
                                key={industry.id}
                                value={industry.name}
                                onSelect={() => handleSelectIndustryEdit(industry)}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    (selectedIndustryForEdit?.id === industry.id || selectedContactForAction.industry === industry.name) ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {industry.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  {/* <label className="block text-sm font-medium mb-1">Outreach Due Date (Optional)</label>
                  <input
                    type="date"
                    value={selectedContactForAction.outreachCooldown ? selectedContactForAction.outreachCooldown.split('T')[0] : ''}
                    onChange={(e) => setSelectedContactForAction({
                      ...selectedContactForAction,
                      outreachCooldown: e.target.value ? new Date(e.target.value).toISOString() : undefined
                    })}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Set when outreach is due for priority tracking
                  </p> */}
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
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDeleteConfirm(false);
              setSelectedContactForAction(null);
            }
          }}
        >
          <div className="bg-teams rounded-lg w-full max-w-[95vw] sm:max-w-[480px] md:max-w-[640px] p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xs font-semibold">Delete Contact</h2>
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
            <p className="text-xs mb-6">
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
                    const response = await fetch(`${API_BASE_URL}/${DeleteContact}/${selectedContactForAction.id}?${getAppVersionParam()}`, {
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

                    // Remove contact from cache and local storage
                    try {
                      // Remove from list cache
                      await removeContactFromCache(selectedContactForAction.id);
                      console.log('[ContactListSimple] Removed contact from cache');

                      // Remove from local storage
                      await deleteContactObject(selectedContactForAction.id);
                      console.log('[ContactListSimple] Removed contact from local storage');
                    } catch (error) {
                      console.error('[ContactListSimple] Failed to remove contact from cache/storage:', error);
                    }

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

