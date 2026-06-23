'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { PersonCard } from './PersonCard';
import { ExternalLink, GraduationCap, Users, Minimize, Maximize, Filter, Grid, Workflow, Network, UserPlus, X, ChevronDown, ChevronRight } from 'lucide-react';
import { HierarchyTree } from './HierarchyTree';
import { VisualOrgChart } from './VisualOrgChart';
import { PersonaModal } from './PersonaModal';
import { RoleAssignmentModal } from './RoleAssignmentModal';
import { AddPersonModal } from './AddPersonModal';
import { AlumniModal } from './AlumniModal';
import { useOrgChart } from './useOrgChart';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// Import hooks first
import { useSearch, useFilters } from './hooks';
import {
  SearchBar,
  FilterControls,
  StatsCards,
  SearchResultsSummary,
  ActiveFiltersIndicator,
  EmptyState,
  ActionButtons,
  PersonDetailsModal
} from './components';
import { BuyerRole, PersonaType, OrgChartPosition } from './types';
import { API_BASE_URL, GoLang_Company_Url, GoLang_Stock_Url, getAppVersionParam } from "@/lib/utils";
import { GroupFilterMultiSelect } from './components/GroupFilterMultiSelect';
import { trackEvent, trackEventForTimeSpent } from '@/utils/tracking';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useCompanyContacts } from './hooks/useCompanyContacts';
import { Search } from 'lucide-react';
import { GROUP_FILTERS, matchesGroupFilter } from './utils/groupUtils';

// Define interface for contact data returned from API
export interface ContactResponse {
  contactId?: string;
  name: string;
  email: string;
  linkedin: string;
  designation?: string;
  companyId?: string;
  source?: 'crm' | 'orgchart';
}

// Helper function
const getSearchSummary = (term: string, count: number) => {
  return term ? `Found ${count} ${count === 1 ? 'result' : 'results'} for "${term}"` : '';
};

interface OrgChartProps {
  domain: string;
  className?: string;
  isFullScreen?: boolean;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onToggleFullScreen?: () => void;
  companyId?: string;
  initialOrgView?: 'default' | 'my' | 'buying';
}

export function OrgChart({ domain = '', className = '', isFullScreen = true, onContactClick, onToggleFullScreen, companyId, initialOrgView }: OrgChartProps) {
  // State hooks - all state must be declared at the top
  const [isLoading, setIsLoading] = useState<boolean>(!domain.length);
  // Use a ref for start time to avoid stale state in cleanup handlers
  const orgChartStartTimeRef = useRef<number | null>(null);
  const [lastActivityTime, setLastActivityTime] = useState<number>(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [orgData, setOrgData] = useState<OrgChartPosition[]>([]);
  const [rootNodes, setRootNodes] = useState<OrgChartPosition[]>([]);
  const [topConnections, setTopConnections] = useState<OrgChartPosition[]>([]); // Board/Investors ribbon
  const [topTargetId, setTopTargetId] = useState<string | null>(null); // CEO id to connect to
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<OrgChartPosition | null>(null);
  const [isCreatingContact, setIsCreatingContact] = useState(false);
  const [isAlumniLoading, setIsAlumniLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // Simple counter for forcing component refreshes
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showAddPersonModal, setShowAddPersonModal] = useState(false);
  const [editPerson, setEditPerson] = useState<OrgChartPosition | null>(null);
  const [showAlumniModal, setShowAlumniModal] = useState(false);
  const [forceRefreshCounter, setForceRefreshCounter] = useState(0);  // Add a counter for forcing hook refresh
  const [aiConfirmPerson, setAiConfirmPerson] = useState<OrgChartPosition | null>(null);
  const [isAIConfirmLoading, setIsAIConfirmLoading] = useState(false);
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);
  const [filterRowHeight, setFilterRowHeight] = useState<number>(0);
  const [searchSummaryHeight, setSearchSummaryHeight] = useState<number>(0);
  const [currentResultIndex, setCurrentResultIndex] = useState<number>(0);
  // Org view filter (UI only for now)
  const [orgView, setOrgView] = useState<'default' | 'my' | 'buying'>(() => initialOrgView ?? 'default');
  // Track if org chart is empty due to G010 error (404 - no data exists yet)
  const [isG010Empty, setIsG010Empty] = useState<boolean>(false);
  const filterRowRef = useRef<HTMLDivElement>(null);
  const searchSummaryRef = useRef<HTMLDivElement>(null);

  // Floating contacts card
  const [floatingCardOpen, setFloatingCardOpen] = useState(false);
  const [floatingSearch, setFloatingSearch] = useState('');
  const floatingSearchRef = useRef<HTMLInputElement>(null);
  const [floatingRole, setFloatingRole] = useState('');
  const [floatingRoleFilterOpen, setFloatingRoleFilterOpen] = useState(false);
  const [floatingRoleSearch, setFloatingRoleSearch] = useState('');
  const { contacts: floatingContacts, isLoading: floatingLoading } = useCompanyContacts(domain, orgView === 'default');
  const [orgSectionOpen, setOrgSectionOpen] = useState(true);
  const [crmSectionOpen, setCrmSectionOpen] = useState(true);

  useEffect(() => {
    if (initialOrgView) return;
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');

      if (viewParam === 'my-org' || viewParam === 'my') {
        setOrgView('my');
      } else if (viewParam === 'default-org') {
        setOrgView('default');
      }
    } catch (e) {
      console.debug('OrgChart: failed to read view from URL', e);
    }
  }, [initialOrgView]);

  // Initialize hooks at the top level
  const { searchAndSortPeople } = useSearch();
  const { hasActiveFilters, applyFilters } = useFilters();

  // Monitor filter row height changes
  useEffect(() => {
    const filterRow = filterRowRef.current;
    if (!filterRow) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setFilterRowHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(filterRow);

    // Set initial height
    setFilterRowHeight(filterRow.offsetHeight);

    return () => {
      resizeObserver.disconnect();
    };
  }, [companyId]);

  // Add to Buying Committee
  const handleAddToBuyingCommittee = useCallback(async (p: OrgChartPosition) => {
    if (!p) return;
    try {
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      const token = localStorage.getItem('authToken') || '';
      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

      const payload = {
        domain: cleanedDomain,
        fullName: p.fullName || '',
        email: p.email || '',
        linkedInUrl: p.linkedInUrl || '',
        managerId: '',
        title: p.title || '',
        companyId: companyId || ''
      };

      const resp = await fetch(`${GoLang_Company_Url}/api/v1/CD6C61EF?x-client=${clientEnv}`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          authToken: token
        },
        body: JSON.stringify(payload)
      });
      if (resp.status === 409) {
        toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
        return;
      }
      if (!resp.ok) {
        const t = await resp.text();
        console.error('Add to Buying Committee failed:', t);
        toast({ title: 'Error', description: 'Failed to add to Buying Committee', variant: 'destructive' });
        return;
      }
      toast({ title: 'Added', description: 'Person added to Buying Committee' });
      // Track adding to buying committee
      try {
        trackEvent({
          page: 'OrgChart',
          element: 'AddedToBuyingCommittee',
          pageAction: 'AddToBuying',
          contactId: p.id,
          contactName: p.fullName
        });
      } catch (e) {
        console.debug('trackEvent failed (AddToBuying)', e);
      }
      // Refresh current view
      setForceRefreshCounter(prev => prev + 1);
    } catch (e) {
      console.error('Error adding to Buying Committee:', e);
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    }
  }, [domain]);

  // Delete from Buying Committee
  const handleDeleteFromBuyingCommittee = useCallback(async (p: OrgChartPosition) => {
    if (!p) return;
    try {
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      const token = localStorage.getItem('authToken') || '';
      const id = p.id;
      const url = `${GoLang_Company_Url}/api/v1/BACF0CF1?x-client=${clientEnv}&id=${encodeURIComponent(id)}`;
      const resp = await fetch(url, {
        method: 'DELETE',
        headers: {
          accept: 'application/json',
          authToken: token,
        },
      });
      if (!resp.ok) {
        const t = await resp.text();
        console.error('Delete from Buying Committee failed:', t);
        toast({ title: 'Error', description: 'Failed to remove from Buying Committee', variant: 'destructive' });
        return;
      }
      toast({ title: 'Removed', description: 'Person removed from Buying Committee' });
      setForceRefreshCounter(prev => prev + 1);
      setSelectedPerson(null);
    } catch (e) {
      console.error('Error removing from Buying Committee:', e);
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    }
  }, []);

  // Monitor search summary height changes
  useEffect(() => {
    const searchSummary = searchSummaryRef.current;
    if (!searchSummary) {
      setSearchSummaryHeight(0);
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setSearchSummaryHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(searchSummary);

    // Set initial height
    setSearchSummaryHeight(searchSummary.offsetHeight);

    return () => {
      resizeObserver.disconnect();
    };
  }, [searchTerm]); // Re-run when search term changes (which affects visibility)

  // Reset search summary height when no search term
  useEffect(() => {
    if (!searchTerm) {
      setSearchSummaryHeight(0);
    }
    setCurrentResultIndex(0);
  }, [searchTerm]);

  // Get all the data and state from useOrgChart
  const {
    data: currentData,
    viewMode,
    setViewMode,
    showAlumni,
    setShowAlumni,
    showMatchedOnly,
    setShowMatchedOnly,
    selectedRole,
    setSelectedRole,
    selectedPersona,
    setSelectedPersona,
    selectedGroups,
    setSelectedGroups,
    hierarchyData,
    filteredHierarchyData,
    data: allPeople, // This is the flat list of all people
    addPerson,
    updatePerson,
    markAsAlumni,
    unmarkAsAlumni,
    assignRole,
    identifyPersona,
    clearFilters,
    getPersonRole,
    getPersonPersona,
    assignments,
    setData: setHookData
  } = useOrgChart(orgData, orgView, domain);

  // Floating contacts card — derived state (needs allPeople)
  const floatingUniqueRoles = useMemo(() => {
    const roles = floatingContacts
      .map((c) => c.designation?.trim())
      .filter((d): d is string => !!d);
    return [...new Set(roles)].sort();
  }, [floatingContacts]);
  const floatingFilteredContacts = useMemo(() => {
    let list = floatingContacts;
    if (floatingRole) {
      list = list.filter((c) => c.designation?.trim() === floatingRole);
    }
    if (floatingSearch.trim()) {
      const q = floatingSearch.toLowerCase();
      list = list.filter(
        (c) => c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.designation?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [floatingContacts, floatingRole, floatingSearch]);
  // Split filtered contacts by source for "My org chart" grouping
  const floatingCrmContacts = useMemo(
    () => floatingFilteredContacts.filter((c) => c.source === 'crm'),
    [floatingFilteredContacts]
  );
  const floatingOrgChartContacts = useMemo(
    () => floatingFilteredContacts.filter((c) => c.source === 'orgchart'),
    [floatingFilteredContacts]
  );
  const existingEmails = useMemo(
    () => new Set(allPeople.map((p) => p.email?.toLowerCase()).filter((e): e is string => !!e)),
    [allPeople]
  );
  const existingExternalIds = useMemo(
    () => new Set(allPeople.map((p) => p.externalId).filter((id): id is string => !!id)),
    [allPeople]
  );
  const existingNames = useMemo(
    () => new Set(allPeople.map((p) => p.fullName?.toLowerCase()).filter((n): n is string => !!n)),
    [allPeople]
  );
  const existingLinkedins = useMemo(
    () => new Set(allPeople.map((p) => p.linkedInUrl?.toLowerCase()).filter((l): l is string => !!l)),
    [allPeople]
  );
  const isContactInChart = useCallback((contact: ContactResponse) => {
    const emailMatch = contact.email && existingEmails.has(contact.email.toLowerCase());
    const idMatch = contact.contactId && existingExternalIds.has(contact.contactId);
    const nameMatch = contact.name && existingNames.has(contact.name.toLowerCase());
    const linkedinMatch = contact.linkedin && existingLinkedins.has(contact.linkedin.toLowerCase());
    return !!(emailMatch || idMatch || nameMatch || linkedinMatch);
  }, [existingEmails, existingExternalIds, existingNames, existingLinkedins]);

  // Filter and search logic - memoized to prevent unnecessary recalculations
  // Apply filters first, then search and sort (following the pattern in the working implementation)
  const filteredByFilters = useMemo(() => {
    // Start with currentData (which comes from useOrgChart hook)
    if (!currentData || currentData.length === 0) {
      return [];
    }

    // First apply role, persona, and alumni filters
    const rolePersonaFiltered = applyFilters(currentData, { selectedRole, selectedPersona, showAlumni }, assignments);

    // Apply matched-only filter (only those with a linked contact/externalId)
    // Note: Search is applied separately via searchAndSortPeople, so we only check externalId here
    const matchedFiltered = showMatchedOnly
      ? rolePersonaFiltered.filter(p => {
        const hasExternalId = typeof p.externalId === 'string' && p.externalId.trim().length > 0;
        return hasExternalId;
      })
      : rolePersonaFiltered;

    // Then apply group filters
    if (selectedGroups.length === GROUP_FILTERS.length) {
      // All groups selected, no group filtering
      return matchedFiltered;
    }

    const selectedGroupFilters = GROUP_FILTERS.filter(g => selectedGroups.includes(g.name));
    return matchedFiltered.filter(person =>
      matchesGroupFilter(person.title, selectedGroupFilters)
    );
  }, [currentData, selectedRole, selectedPersona, showAlumni, showMatchedOnly, selectedGroups, assignments, applyFilters]);

  // After filtering, apply search to the filtered results
  const filteredPeople = useMemo(() => {
    if (searchTerm) {
      return searchAndSortPeople(filteredByFilters, searchTerm);
    }
    return filteredByFilters;
  }, [filteredByFilters, searchTerm, searchAndSortPeople]);

  // Memoized values - after all state declarations
  const activeFilters = useMemo(
    () => hasActiveFilters({
      searchTerm,
      selectedRole: selectedRole as BuyerRole | null,
      selectedPersona: selectedPersona as PersonaType | null
    }) || selectedGroups.length < GROUP_FILTERS.length,
    [searchTerm, selectedRole, selectedPersona, hasActiveFilters, selectedGroups.length]
  );

  // Properly format the search summary to match the working implementation
  const searchSummary = useMemo(
    () => searchTerm ? {
      searchTerm,
      resultCount: filteredPeople.length,
      totalCount: orgData.length
    } : null,
    [searchTerm, filteredPeople.length, orgData.length]
  );

  // Filter top connections (Board/Investors) based on search and matched contacts
  const filteredTopConnections = useMemo(() => {
    if (!topConnections || topConnections.length === 0) return [];

    // If Matched contacts only is FALSE:
    // We want to show ALL top connections (Board/Investors), even if they don't match the search term.
    // This preserves the context/structure of the org chart. The VisualOrgChart component handles 
    // dimming/highlighting of individual nodes based on the search term.
    if (!showMatchedOnly) {
      return topConnections;
    }

    // If Matched contacts only is TRUE:
    // We strictly filter top connections to only show those that are matched AND match the search term.
    return topConnections.filter(p => {
      const hasExternalId = typeof p.externalId === 'string' && p.externalId.trim().length > 0;
      // With matched-only active, we require externalId AND matching search (if present)
      const matchesSearch = !searchTerm ||
        (p.fullName && p.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.title && p.title.toLowerCase().includes(searchTerm.toLowerCase()));
      return hasExternalId && matchesSearch;
    });
  }, [topConnections, searchTerm, showMatchedOnly]);

  // Track org chart opened and time spent
  useEffect(() => {
    const startTime = Date.now();
    orgChartStartTimeRef.current = startTime;
    setLastActivityTime(startTime);

    // Track org chart opened
    try {
      trackEvent({
        page: 'OrgChart',
        element: 'OrgChartOpened',
        pageAction: 'Open',
        domain: domain
      });
    } catch (e) {
      console.debug('trackEvent failed (OrgChartOpened)', e);
    }

    // Cleanup function to track time spent on unmount or domain change
    return () => {
      const startedAt = orgChartStartTimeRef.current;
      if (startedAt) {
        const timeSpentMs = Date.now() - startedAt;
        try {
          trackEventForTimeSpent({
            page: 'OrgChart',
            element: 'OrgChartTimeSpent',
            pageAction: Math.round(timeSpentMs / 1000).toString(),
            domain: domain
          });
        } catch (e) {
          console.debug('trackEvent failed (OrgChartTimeSpent)', e);
        }
        orgChartStartTimeRef.current = null;
      }
    };
  }, [domain]);

  // Track time when switching tabs (visibility change) and on page unload
  useEffect(() => {
    const handleVisibilityChange = () => {
      try {
        if (document.hidden) {
          const startedAt = orgChartStartTimeRef.current;
          if (startedAt) {
            const timeSpentMs = Date.now() - startedAt;
            trackEventForTimeSpent({
              page: 'OrgChart',
              element: 'OrgChartTimeSpent',
              pageAction: Math.round(timeSpentMs / 1000).toString(),
              domain: domain
            });
            orgChartStartTimeRef.current = null;
          }
        } else {
          // Resuming visibility â€“ start a new session window
          orgChartStartTimeRef.current = Date.now();
        }
      } catch (e) {
        console.debug('trackEvent failed (visibilitychange)', e);
      }
    };

    const handleBeforeUnload = () => {
      try {
        const startedAt = orgChartStartTimeRef.current;
        if (startedAt) {
          const timeSpentMs = Date.now() - startedAt;
          const authToken = localStorage.getItem('authToken') || '';
          // Use fetch with keepalive to allow headers to be sent during unload
          fetch(`${API_BASE_URL}/api/Track`, {
            method: 'POST',
            keepalive: true,
            headers: {
              'accept': 'text/plain',
              'Content-Type': 'application/json',
              'authToken': authToken,
            },
            body: JSON.stringify({
              page: 'OrgChart',
              element: 'OrgChartTimeSpent',
              pageAction: Math.round(timeSpentMs / 1000).toString(),
              domain: domain
            }),
          }).catch(() => {/* ignore unload errors */ });
          orgChartStartTimeRef.current = null;
        }
      } catch (e) {
        console.debug('beforeunload time tracking failed', e);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [domain]);

  // Track user activity for active usage
  useEffect(() => {
    const handleActivity = () => {
      setLastActivityTime(Date.now());
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, []);

  // Extract fetchOrgChartData as a separate function for reuse
  const fetchOrgChartData = useCallback(async () => {
    if (!domain) return;

    try {
      setIsLoading(true);
      setError(null);

      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';

      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

      console.log('Fetching org chart data for domain:', domain);
      // Select endpoint based on current org view
      // default (company org): 739D87F5
      // my org: 17108D21
      // buying committee: 2ED50F19
      const apiCode = orgView === 'my' ? '17108D21' : (orgView === 'buying' ? '2ED50F19' : '739D87F5');
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/${apiCode}?domain=${cleanedDomain}&x-client=${clientEnv}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            authToken: localStorage.getItem('authToken') || '',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });

        // Check for 404 with G010 error code (empty org chart)
        if (response.status === 404) {
          try {
            const errorData = JSON.parse(errorText);
            if (errorData.error_code === 'G010') {
              console.log('G010 error detected - org chart is empty, showing add icon');
              setIsG010Empty(true);
              setOrgData([]);
              setHookData([]);
              setRootNodes([]);
              setTopConnections([]);
              setTopTargetId(null);
              return;
            }
          } catch (parseError) {
            console.debug('Error parsing G010 response:', parseError);
          }
        }

        throw new Error(`Failed to load organization chart: ${response.status} ${response.statusText}`);
      }

      // Reset G010 empty state when data loads successfully
      setIsG010Empty(false);

      let result;
      try {
        result = await response.json();
        console.log('API Response:', result);
      } catch (jsonError) {
        console.error('Failed to parse JSON response:', jsonError);
        throw new Error('Invalid response format from server');
      }

      // Safely extract data from response
      const responseData = result?.data?.data || result?.data || [];
      const flatData = Array.isArray(responseData) ? responseData : [];

      if (!flatData.length) {
        // Empty list: show org chart with empty data
        console.warn('Org chart API returned empty list. Rendering empty org chart.');
        setOrgData([]);
        setHookData([]);
        setRootNodes([]);
        return; // exit early; do not proceed with transforms
      }

      console.log('Processing org chart data:', flatData.length, 'items');

      // Define interface for API response items
      interface OrgChartApiResponseItem {
        id?: string;
        positionId?: number;
        fullName?: string;
        title?: string;
        email?: string;
        phoneNumber?: string;
        linkedInUrl?: string;
        managerId?: string;
        reportsTo?: string[];
        externalId?: string;
        isApproved?: boolean;
        nodeType?: string;
        isAlumni?: boolean;
        isAlumniPending?: boolean;
        isInserted?: boolean;
        addedDate?: string;
        alumniDate?: string;
        role?: string;    // new field from API
        persona?: string; // new field from API
        placeList?: { id?: string; city?: string; state?: string; country?: string }[] | null;
        // New booleans from API
        isInMyOrgChart?: boolean;
        isInBuyingCommittee?: boolean;
        addedWithAI?: boolean;
        needsConfirmation?: boolean;
        crm_synced?: boolean;
      }

      // Convert flat data to OrgChartPosition format with children arrays
      const transformedData: OrgChartPosition[] = flatData.map((item: OrgChartApiResponseItem) => {
        // Ensure required fields have default values
        const position: OrgChartPosition = {
          id: item.id || '',
          positionId: item.positionId || 0,
          fullName: item.fullName || 'Unknown',
          title: item.title || '',
          email: item.email || '',
          phoneNumber: item.phoneNumber || '',
          linkedInUrl: item.linkedInUrl || '',
          managerId: item.managerId || '',
          reportsTo: Array.isArray(item.reportsTo) ? item.reportsTo : undefined,
          externalId: item.externalId || '',
          isApproved: Boolean(item.isApproved),
          isInserted: Boolean(item.isInserted),
          nodeType: item.nodeType || 'position',
          isAlumni: Boolean(item.isAlumni),
          isAlumniPending: Boolean(item.isAlumniPending),
          addedDate: item.addedDate || '',
          children: [],
          level: 0,
          alumniDate: item.alumniDate || '',
          placeList: Array.isArray(item.placeList) ? item.placeList : null,
          // Map new flags
          isInMyOrgChart: Boolean(item.isInMyOrgChart),
          isInBuyingCommittee: Boolean(item.isInBuyingCommittee),
          addedWithAI: Boolean(item.addedWithAI),
          needsConfirmation: Boolean(item.needsConfirmation),
          crm_synced: Boolean(item.crm_synced),
        };

        return position;
      });

      // Populate assignments from API-provided role/persona so UI shows pills
      try {
        flatData.forEach((item: OrgChartApiResponseItem) => {
          if (item.id) {
            if (item.role && item.role.trim().length > 0) {
              // assign buyer role from API
              assignRole(item.id, item.role as BuyerRole);
            }
            if (typeof item.persona === 'string' && item.persona.trim().length > 0) {
              identifyPersona(item.id, item.persona as PersonaType);
            }
          }
        });
      } catch (e) {
        console.warn('Failed to populate assignments from API role/persona:', e);
      }

      // Build hierarchical structure directly here
      console.log('Transformed data:', transformedData.length, 'items');

      // Create a map for quick lookups
      const personMap = new Map<string, OrgChartPosition>();
      transformedData.forEach(person => {
        personMap.set(person.id, { ...person, children: [], level: 0 });
      });

      // Build parent-child relationships
      const rootNodes: OrgChartPosition[] = [];
      transformedData.forEach(person => {
        const node = personMap.get(person.id);
        if (!node) return;

        if (person.managerId && person.managerId !== '') {
          const manager = personMap.get(person.managerId);
          if (manager) {
            manager.children.push(node);
            node.level = (manager.level || 0) + 1;
          } else {
            // If manager not found but specified, add to root
            rootNodes.push(node);
          }
        } else {
          // No manager specified - this is a CEO/root node
          rootNodes.push(node);
        }
      });

      console.log(`Built hierarchy with ${rootNodes.length} root nodes`);
      console.log('personMap: ', personMap.values());
      setOrgData(Array.from(personMap.values()));
      // Also store root nodes for direct hierarchy access
      setRootNodes(rootNodes);

      // If a person is currently selected, rebind it to the refreshed object
      // so the details modal remains open with fresh data
      try {
        if (selectedPerson) {
          const updatedSelected = personMap.get(selectedPerson.id);
          if (updatedSelected) {
            setSelectedPerson(updatedSelected);
          }
        }
      } catch (e) {
        console.debug('Failed to rebind selectedPerson after refresh', e);
      }

      // Compute top ribbon (Board/Investors) above CEO using CEO.reportsTo ids
      try {
        const ceo = rootNodes.find(n => !n.managerId) || rootNodes[0];
        if (ceo) {
          const ids = Array.isArray(ceo.reportsTo) ? ceo.reportsTo : [];
          const tops: OrgChartPosition[] = [];
          ids.forEach(id => {
            const p = personMap.get(id);
            if (p) {
              tops.push(p);
            }
          });
          setTopConnections(tops);
          setTopTargetId(ceo.id);
        } else {
          setTopConnections([]);
          setTopTargetId(null);
        }
      } catch (e) {
        console.warn('Failed computing topConnections ribbon:', e);
        setTopConnections([]);
        setTopTargetId(null);
      }
    } catch (err) {
      console.error('Error fetching org chart data:', err);
      setError('No organization data available');
    } finally {
      setIsLoading(false);
    }
  }, [domain, orgView, assignRole, identifyPersona, setHookData]);

  useEffect(() => {
    fetchOrgChartData();
  }, [fetchOrgChartData, forceRefreshCounter]);

  // Build hierarchical data structure for the tree view
  const buildHierarchy = useCallback((items: OrgChartPosition[]) => {
    console.log('buildHierarchy called with items:', items.length);
    if (items.length === 0) {
      console.log('No items to build hierarchy from');
      return [];
    }

    // Create a map of all items by ID
    const itemMap = new Map<string, OrgChartPosition>();
    items.forEach(item => {
      itemMap.set(item.id, { ...item, children: [] });
    });

    // Build the hierarchy
    const rootNodes: OrgChartPosition[] = [];

    itemMap.forEach(item => {
      if (item.managerId && itemMap.has(item.managerId)) {
        const parent = itemMap.get(item.managerId);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(item);
        }
      } else {
        // This is a root node
        rootNodes.push(item);
      }
    });

    console.log('Built hierarchy with root nodes:', rootNodes.length);
    const result = rootNodes.length > 0 ? rootNodes : Array.from(itemMap.values());
    console.log('Returning hierarchy result:', result.length);
    return result;
  }, []);

  // Get the appropriate data for the current view mode
  const displayData = useMemo(() => {
    // Log that we're rebuilding display data (for debugging)
    console.log('Rebuilding display data, force counter:', forceRefreshCounter);
    console.log('Current orgData length:', orgData.length);
    console.log('Current currentData length:', currentData.length);

    if (viewMode === 'hierarchy' || viewMode === 'visual') {
      // Always use orgData as the source of truth for building hierarchy
      // This ensures we don't lose data when filters are applied
      if (!orgData || orgData.length === 0) {
        console.log('No orgData available, returning empty array');
        return [];
      }

      // Build the complete hierarchy from all orgData
      const fullHierarchy = buildHierarchy(orgData);
      console.log('Built full hierarchy with nodes:', fullHierarchy.length);

      // Apply alumni filter at the hierarchy level
      const applyAlumniFilter = (nodes: OrgChartPosition[]): OrgChartPosition[] => {
        if (showAlumni) {
          // Show all nodes including alumni
          return nodes.map(node => ({
            ...node,
            children: node.children ? applyAlumniFilter(node.children) : []
          }));
        } else {
          // Filter out alumni nodes but keep their children
          const result: OrgChartPosition[] = [];
          for (const node of nodes) {
            const filteredChildren = node.children ? applyAlumniFilter(node.children) : [];
            if (node.isAlumni) {
              // Skip alumni node but include its children
              result.push(...filteredChildren);
            } else {
              // Include non-alumni node with its filtered children
              result.push({ ...node, children: filteredChildren });
            }
          }
          return result;
        }
      };

      const alumniFilteredHierarchy = applyAlumniFilter(fullHierarchy);
      console.log('Alumni filtered hierarchy nodes:', alumniFilteredHierarchy.length);

      // Apply matched contacts filter at the hierarchy level
      const applyMatchedFilter = (nodes: OrgChartPosition[]): OrgChartPosition[] => {
        if (!showMatchedOnly) {
          // Show all nodes when matched filter is off
          return nodes.map(node => ({
            ...node,
            children: node.children ? applyMatchedFilter(node.children) : []
          }));
        }

        // When matched-only is ON: show only contacts with externalId (linked to CRM)
        // and their organizational paths. Search filtering is handled separately.
        const result: OrgChartPosition[] = [];
        for (const node of nodes) {
          const filteredChildren = node.children ? applyMatchedFilter(node.children) : [];
          const hasExternalId = typeof node.externalId === 'string' && node.externalId.trim().length > 0;

          // Check if matches search term (if present)
          const matchesSearch = !searchTerm ||
            (node.fullName && node.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (node.title && node.title.toLowerCase().includes(searchTerm.toLowerCase()));

          // Show matched contacts (externalId) that ALSO match search, or have matching children
          if ((hasExternalId && matchesSearch) || filteredChildren.length > 0) {
            result.push({ ...node, children: filteredChildren });
          }
        }
        return result;
      };

      const matchedFilteredHierarchy = applyMatchedFilter(alumniFilteredHierarchy);
      console.log('Matched filtered hierarchy nodes:', matchedFilteredHierarchy.length);

      // Apply group/department filter - show only vertical paths where nodes match selected groups
      const applyGroupFilter = (nodes: OrgChartPosition[]): OrgChartPosition[] => {
        // If all groups are selected, no filtering needed
        if (selectedGroups.length === GROUP_FILTERS.length) {
          return nodes;
        }

        // If no groups are selected, return empty
        if (selectedGroups.length === 0) {
          return [];
        }

        // Get the selected group filters
        const selectedGroupFilters = GROUP_FILTERS.filter(g => selectedGroups.includes(g.name));

        // Helper to check if a node or any of its descendants match the group filter
        const hasMatchingDescendant = (node: OrgChartPosition): boolean => {
          // Check if this node matches
          if (matchesGroupFilter(node.title, selectedGroupFilters)) {
            return true;
          }
          // Check children recursively
          if (node.children && node.children.length > 0) {
            return node.children.some(child => hasMatchingDescendant(child));
          }
          return false;
        };

        // Filter nodes: keep only those that match or have matching descendants
        // This creates a vertical path from root to matching nodes
        const filterNodes = (nodes: OrgChartPosition[]): OrgChartPosition[] => {
          const result: OrgChartPosition[] = [];
          for (const node of nodes) {
            if (hasMatchingDescendant(node)) {
              // This node or one of its descendants matches
              // Recursively filter its children to only include matching paths
              const filteredChildren = node.children ? filterNodes(node.children) : [];
              result.push({ ...node, children: filteredChildren });
            }
          }
          return result;
        };

        return filterNodes(nodes);
      };

      const finalHierarchy = applyGroupFilter(matchedFilteredHierarchy);
      console.log('Final hierarchy nodes (after group filter):', finalHierarchy.length);

      return finalHierarchy;
    }
    return [];
  }, [
    viewMode,
    orgData, // Use orgData as primary source
    buildHierarchy,
    showAlumni,
    showMatchedOnly,
    searchTerm, // Include search term for matched filter logic
    forceRefreshCounter, // force recalculation when we need to refresh
    currentData.length,
    selectedGroups // Include selectedGroups for group filtering
  ]);



  // This duplicate filteredByFilters implementation was causing issues
  // The one above that processes orgData is now the primary implementation

  // Check if person matches current search/filters
  const isPersonMatching = useCallback((person: OrgChartPosition): boolean => {
    // Membership in role/persona/group/alumni filtered set
    const inFilters = filteredByFilters.some(p => p.id === person.id);
    const isSearchMatch = searchTerm ? filteredPeople.some(p => p.id === person.id) : true;

    if (showMatchedOnly) {
      // When matched-only is ON, respect search when present; otherwise rely on filtered set
      if (searchTerm) {
        return isSearchMatch && inFilters;
      }
      return inFilters;
    }

    // Matched-only is OFF
    // With search, require both search match and filter membership
    if (searchTerm) {
      return isSearchMatch && inFilters;
    }
    // No search: rely solely on filters to determine matching for dimming
    return inFilters;
  }, [filteredByFilters, filteredPeople, searchTerm, showMatchedOnly]);

  // Refresh org chart data after a contact is added via drag-and-drop
  const handleDropRefresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const clientEnv = typeof window !== 'undefined'
        ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
          ? 'saleslife-dev'
          : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
        : 'saleslife';
      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
      const refreshApiCode = orgView === 'my' ? '17108D21' : (orgView === 'buying' ? '2ED50F19' : '739D87F5');
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/${refreshApiCode}?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
        {
          headers: {
            accept: 'application/json',
            authToken: localStorage.getItem('authToken') || ''
          }
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.data?.data && Array.isArray(data.data.data)) {
          interface DropRefreshItem {
            id?: string; positionId?: number; fullName?: string; title?: string;
            email?: string; linkedInUrl?: string; managerId?: string; externalId?: string;
            isApproved?: boolean; isInserted?: boolean; nodeType?: string; isAlumni?: boolean;
            addedDate?: string; alumniDate?: string; role?: string; persona?: string;
            placeList?: { id?: string; city?: string; state?: string; country?: string }[] | null;
          }
          const newOrgData = data.data.data.map((item: DropRefreshItem) => ({
            id: item.id || '',
            positionId: item.positionId || 0,
            fullName: item.fullName || 'Unknown',
            title: item.title || '',
            email: item.email || '',
            linkedInUrl: item.linkedInUrl || '',
            managerId: item.managerId || '',
            externalId: item.externalId || '',
            isApproved: Boolean(item.isApproved),
            isInserted: Boolean(item.isInserted),
            nodeType: item.nodeType || 'position',
            isAlumni: Boolean(item.isAlumni),
            addedDate: item.addedDate || '',
            children: [],
            level: 0,
            alumniDate: item.alumniDate || '',
            placeList: Array.isArray(item.placeList) ? item.placeList : null
          }));

          // Sync role/persona assignments from API
          try {
            (data.data.data as DropRefreshItem[]).forEach((item) => {
              if (item?.id) {
                if (typeof item.role === 'string' && item.role.trim().length > 0) {
                  assignRole(item.id, item.role as BuyerRole);
                }
                if (typeof item.persona === 'string' && item.persona.trim().length > 0) {
                  identifyPersona(item.id, item.persona as PersonaType);
                }
              }
            });
          } catch (e) {
            console.warn('Failed to sync assignments on drop refresh:', e);
          }

          setOrgData(newOrgData);
          setHookData(newOrgData);
          setForceRefreshCounter(prev => prev + 1);
          setTimeout(() => {
            setRefreshKey(prev => prev + 1);
          }, 0);
        }
      }
    } catch (e) {
      console.warn('Failed to refresh org chart after drop:', e);
    } finally {
      setIsLoading(false);
    }
  }, [domain, orgView, assignRole, identifyPersona, setHookData]);

  const handlePersonClick = useCallback((person: OrgChartPosition) => {
    // Find the most current version of this person from orgData to ensure we have latest status
    const currentPerson = orgData.find(p => p.id === person.id) || person;
    setSelectedPerson(currentPerson);
    // Track contact visit from org chart
    try {
      trackEvent({
        page: 'OrgChart',
        element: 'VisitedContactFromOrgChart',
        pageAction: 'VisitContact',
        contactId: person.id,
        contactName: person.fullName
      });
    } catch (e) {
      console.debug('trackEvent failed (VisitContact)', e);
    }
  }, [orgData]);

  const handleRoleAssign = useCallback((person: OrgChartPosition, role: BuyerRole) => {
    assignRole(person.id, role);
    try {
      trackEvent({
        page: 'OrgChart',
        element: 'BuyerRoleAssigned',
        pageAction: 'AssignRole',
        contactId: person.id,
        contactName: person.fullName,
        role
      });
    } catch (e) {
      console.debug('trackEvent failed (AssignRole)', e);
    }
    if (orgView === 'my') {
      setForceRefreshCounter(prev => prev + 1);
    }
    setShowRoleModal(false);
    setSelectedPerson(null);
  }, [assignRole, orgView]);

  // Function to create a contact when clicking on external link
  const handleCreateContact = useCallback(async (personId: string, personName: string, personLinkedinUrl?: string): Promise<ContactResponse | null> => {
    // if (!personLinkedinUrl) {
    //   toast({
    //     title: "Error",
    //     description:
    //       "No LinkedIn URL found for this person. Please try again.",
    //     variant: "destructive",
    //   });
    //   return null;
    // }

    try {
      setIsCreatingContact(true);

      // Split name into first and last name
      const nameParts = personName.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      // Make API call to create contact
      const response = await fetch(`${API_BASE_URL}/8D1FD405?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email: "", // No email available in OrgChartPosition type
          linkedin: personLinkedinUrl || "",
        }),
      });

      if (response.ok) {
        // Parse the JSON response to get contact data
        const contactData = await response.json() as ContactResponse;

        toast({
          title: "Success",
          description: "Navigating to contact details.",
        });

        // Log the contact data for debugging
        console.log("Contact created with data:", contactData);
        try {
          trackEvent({
            page: 'OrgChart',
            element: 'ContactAddedFromOrgChart',
            pageAction: 'AddContact',
            contactId: contactData.contactId,
            contactName: personName
          });
        } catch (e) {
          console.debug('trackEvent failed (AddContact)', e);
        }

        // Call onContactClick to open the contact tab
        if (onContactClick && contactData.contactId) {
          onContactClick(
            contactData.contactId,
            personName,
            undefined, // No email available in OrgChartPosition
            personLinkedinUrl
          );
        }

        // Return the contact data to be used by onContactClick
        return contactData;
      } else {
        throw new Error("Failed to create contact");
      }
    } catch (error) {
      console.error("Error creating contact:", error);
      toast({
        title: "Error",
        description: "Failed to create contact. Please try again later.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsCreatingContact(false);
    }
  }, [onContactClick]);

  const syncContactToCrm = useCallback(async (person: OrgChartPosition): Promise<void> => {
    const nameParts = person.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const contactRes = await fetch(`${API_BASE_URL}/8D1FD405?${getAppVersionParam()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authToken: localStorage.getItem('authToken') || '',
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email: person.email || '',
        linkedin: person.linkedInUrl || '',
      }),
    });

    if (!contactRes.ok) throw new Error('Failed to resolve contact');

    const contactData = await contactRes.json();
    const contactId = contactData?.contactId;
    if (!contactId) throw new Error('No contactId returned');

    const syncRes = await fetch(`${API_BASE_URL}/B3F91D5A/${contactId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authToken: localStorage.getItem('authToken') || '',
      },
    });

    if (!syncRes.ok) {
      let errMsg = 'CRM sync failed. Please try again.';
      try {
        const errData = await syncRes.json();
        if (errData?.message) errMsg = errData.message;
      } catch { /* ignore */ }
      toast({ title: 'Sync Failed', description: errMsg, variant: 'destructive' });
      return;
    }

    const syncData = await syncRes.json();
    if (syncData?.outcome === 'Skipped' && syncData?.message) {
      toast({ title: 'Sync Skipped', description: syncData.message });
      return;
    }

    await fetchOrgChartData();
  }, [fetchOrgChartData]);

  const handlePersonaIdentify = useCallback((person: OrgChartPosition, persona: PersonaType) => {
    identifyPersona(person.id, persona);
    try {
      trackEvent({
        page: 'OrgChart',
        element: persona === 'Target Buyer' ? 'BuyerPersonaAdded' : 'UserPersonaAdded',
        pageAction: 'AddPersona',
        contactId: person.id,
        contactName: person.fullName,
        persona
      });
    } catch (e) {
      console.debug('trackEvent failed (AddPersona)', e);
    }
    if (orgView === 'my') {
      setForceRefreshCounter(prev => prev + 1);
    }
    setShowPersonaModal(false);
    setSelectedPerson(null);
  }, [identifyPersona, orgView]);

  // Add to My Org Chart
  const handleAddToMyOrgChart = useCallback(async (p: OrgChartPosition) => {
    if (!p) return;
    if (!p.title) console.warn('Adding to My Org Chart with empty title:', p.id, p.fullName);
    try {
      const resolvedManagerId = orgData.find(x => x.id === p.id)?.managerId ?? p.managerId ?? '';
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
      const role = getPersonRole(p.id);
      const persona = getPersonPersona(p.id);
      const payload = {
        domain: cleanedDomain,
        fullName: p.fullName || '',
        email: p.email || '',
        phoneNumber: (p as any).phoneNumber || '',
        linkedInUrl: p.linkedInUrl || '',
        managerId: resolvedManagerId,
        title: p.title || '',
        companyId: companyId || '',
        isAlumni: p.isAlumni ?? false,
        ...(role ? { role } : {}),
        ...(persona ? { persona } : {}),
        source: 'Default Org Chart',
      };
      const resp = await fetch(`${GoLang_Company_Url}/api/v1/3F53259B?x-client=${clientEnv}&${getAppVersionParam()}`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          authToken: localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify(payload)
      });
      if (resp.status === 409) {
        toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
        // Refresh to ensure UI reflects current server state, but keep modal open
        await fetchOrgChartData();
        return;
      }
      if (!resp.ok) {
        const t = await resp.text();
        console.error('Add to My Org Chart failed:', t);
        toast({ title: 'Error', description: 'Failed to add to My Org Chart', variant: 'destructive' });
        return;
      }
      toast({ title: 'Added', description: 'Person added to My Org Chart' });
      // Optimistically update current selection's flag so the modal reflects immediately
      setSelectedPerson(prev => prev && prev.id === p.id ? { ...prev, isInMyOrgChart: true } : prev);

      // Refresh org chart data to get the latest status from API
      await fetchOrgChartData();
      // Keep the details modal open; PersonDetailsModal handles local badge state

      // Track creation/update of custom org chart entry
      // try {
      //   trackEvent({
      //     page: 'OrgChart',
      //     element: 'CreatedCustomOrgChart',
      //     pageAction: 'CreateCustom',
      //     contactId: p.id,
      //     contactName: p.fullName
      //   });
      // } catch (e) {
      //   console.debug('trackEvent failed (CreateCustom)', e);
      // }
    } catch (e) {
      console.error('Error adding to My Org Chart:', e);
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    }
  }, [domain, fetchOrgChartData, companyId, orgData, getPersonRole, getPersonPersona]);

  // Delete from My Org Chart
  const handleDeleteFromMyOrgChart = useCallback(async (p: OrgChartPosition) => {
    if (!p) return;
    try {
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      const token = localStorage.getItem('authToken') || '';
      const id = p.id;
      let url = `${GoLang_Company_Url}/api/v1/D1237EC4?x-client=${clientEnv}&id=${encodeURIComponent(id)}&${getAppVersionParam()}`;
      if (companyId) {
        url += `&companyId=${encodeURIComponent(companyId)}`;
      }
      const resp = await fetch(url, {
        method: 'DELETE',
        headers: {
          accept: 'application/json',
          authToken: token,
        },
      });
      if (!resp.ok) {
        const t = await resp.text();
        console.error('Delete from My Org Chart failed:', t);
        toast({ title: 'Error', description: 'Failed to remove from My Org Chart', variant: 'destructive' });
        return;
      }
      toast({ title: 'Removed', description: 'Person removed from My Org Chart' });
      // Track removal from custom org chart
      try {
        trackEvent({
          page: 'OrgChart',
          element: 'RemovedFromCustomOrgChart',
          pageAction: 'RemoveCustom',
          contactId: p.id,
          contactName: p.fullName
        });
      } catch (e) {
        console.debug('trackEvent failed (RemoveCustom)', e);
      }
      setForceRefreshCounter(prev => prev + 1);
      // If details modal is open, close it to avoid showing stale info
      setSelectedPerson(null);
    } catch (e) {
      console.error('Error removing from My Org Chart:', e);
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    }
  }, []);

  const handleAIConfirm = useCallback(async (confirm: boolean) => {
    if (!aiConfirmPerson) return;
    try {
      setIsAIConfirmLoading(true);
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      const token = localStorage.getItem('authToken') || '';
      await fetch(`${GoLang_Company_Url}/api/v1/C7E2B941?id=${encodeURIComponent(aiConfirmPerson.id)}&confirm=${confirm}&x-client=${clientEnv}`, {
        method: 'POST',
        headers: { authToken: token },
      });
      toast({ title: confirm ? 'Confirmed' : 'Dismissed', description: confirm ? 'Person confirmed in My Org Chart' : 'AI suggestion dismissed' });
      setAiConfirmPerson(null);
      setForceRefreshCounter(prev => prev + 1);
    } catch (e) {
      console.error('AI confirm failed:', e);
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    } finally {
      setIsAIConfirmLoading(false);
    }
  }, [aiConfirmPerson]);

  // Define API response item type to avoid using 'any'
  interface OrgChartApiResponseItem {
    id?: string;
    positionId?: number;
    fullName?: string;
    title?: string;
    email?: string; // Add email support
    linkedInUrl?: string;
    managerId?: string;
    externalId?: string;
    isApproved?: boolean;
    isInserted?: boolean;
    nodeType?: string;
    isAlumni?: boolean;
    addedDate?: string;
    alumniDate?: string;
    placeList?: { id?: string; city?: string; state?: string; country?: string }[] | null;
  }

  const handleMarkAlumni = useCallback(async (person: OrgChartPosition, notes?: string) => {
    try {
      setIsAlumniLoading(true);
      await markAsAlumni(person, domain, notes);
      try {
        trackEvent({
          page: 'OrgChart',
          element: 'MarkedAlumni',
          pageAction: 'MarkAlumni',
          contactId: person.id,
          contactName: person.fullName
        });
      } catch (e) {
        console.debug('trackEvent failed (MarkAlumni)', e);
      }

      // Refresh org chart data
      setIsLoading(true);
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';

      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

      // Call the API to refresh org chart data
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/739D87F5?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
        {
          headers: {
            'accept': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("refreshdata: " + data.data.data);
        if (data.data.data && Array.isArray(data.data.data)) {
          console.log("data is array");
          const newOrgData = data.data.data.map((item: OrgChartApiResponseItem) => ({
            id: item.id || '',
            positionId: item.positionId || 0,
            fullName: item.fullName || 'Unknown',
            title: item.title || '',
            email: item.email || '',
            linkedInUrl: item.linkedInUrl || '',
            managerId: item.managerId || '',
            externalId: item.externalId || '',
            isApproved: Boolean(item.isApproved),
            isInserted: Boolean(item.isInserted),
            nodeType: item.nodeType || 'position',
            isAlumni: Boolean(item.isAlumni),
            addedDate: item.addedDate || '',
            children: [],
            level: 0,
            alumniDate: item.alumniDate || '',
            placeList: Array.isArray(item.placeList) ? item.placeList : null
          }));
          console.log("new org data: " + newOrgData);
          // Update all state variables to ensure data consistency and force UI refresh
          setOrgData(newOrgData);
          setHookData(newOrgData); // Directly update the hook's internal state

          // Force the UI to refresh by updating counters
          setForceRefreshCounter(prev => prev + 1);

          // Use a microtask to ensure the refresh happens after state updates
          setTimeout(() => {
            setRefreshKey(prev => prev + 1);
            console.log('Forcing refresh with new key:', refreshKey + 1);
          }, 0);
        }
      }

      // Close modal and clear selection
      setShowAlumniModal(false);
      setSelectedPerson(null);

      toast({
        title: "Success",
        description: "Successfully marked as alumni",
      });
    } catch (error) {
      console.error('Error marking as alumni:', error);
      toast({
        title: "Error",
        description: "Failed to mark as alumni. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAlumniLoading(false);
      setIsLoading(false);
    }
  }, [markAsAlumni, domain, setOrgData, setHookData, setForceRefreshCounter, refreshKey, setIsLoading]);

  const handleUnmarkAlumni = useCallback(async (person: OrgChartPosition, notes?: string) => {
    try {
      setIsAlumniLoading(true);
      await unmarkAsAlumni(person, domain, notes);

      // Refresh org chart data
      setIsLoading(true);
      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';

      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

      // Call the API to refresh org chart data
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/739D87F5?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
        {
          headers: {
            'accept': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("refreshdata: " + data.data.data);
        if (data.data.data && Array.isArray(data.data.data)) {
          console.log("data is array");
          const newOrgData = data.data.data.map((item: OrgChartApiResponseItem) => ({
            id: item.id || '',
            positionId: item.positionId || 0,
            fullName: item.fullName || 'Unknown',
            title: item.title || '',
            email: item.email || '',
            linkedInUrl: item.linkedInUrl || '',
            managerId: item.managerId || '',
            externalId: item.externalId || '',
            isApproved: Boolean(item.isApproved),
            isInserted: Boolean(item.isInserted),
            nodeType: item.nodeType || 'position',
            isAlumni: Boolean(item.isAlumni),
            addedDate: item.addedDate || '',
            children: [],
            level: 0,
            alumniDate: item.alumniDate || '',
            placeList: item.placeList || null
          }));

          // Update all state variables to ensure data consistency and force UI refresh
          setOrgData(newOrgData);
          setHookData(newOrgData); // Directly update the hook's internal state

          // Force the UI to refresh by updating counters
          setForceRefreshCounter(prev => prev + 1);

          // Use a microtask to ensure the refresh happens after state updates
          setTimeout(() => {
            setRefreshKey(prev => prev + 1);
            console.log('Forcing refresh with new key:', refreshKey + 1);
          }, 0);
        }
      }

      // Close modal and clear selection
      setShowAlumniModal(false);
      setSelectedPerson(null);

      toast({
        title: "Success",
        description: "Successfully unmarked as alumni",
      });
    } catch (error) {
      console.error('Error unmarking as alumni:', error);
      toast({
        title: "Error",
        description: "Failed to unmark as alumni. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAlumniLoading(false);
      setIsLoading(false);
    }
  }, [unmarkAsAlumni, domain, setOrgData, setHookData, setForceRefreshCounter, refreshKey, setIsLoading]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
    // Also reset the "matched contacts only" filter when search is cleared
    setShowMatchedOnly(false);
  }, [setSearchTerm, setShowMatchedOnly]);

  // Clear all filters - resets everything to default state
  const clearAllFilters = useCallback(() => {
    setSearchTerm('');
    setShowMatchedOnly(false);
    setShowAlumni(false);
    clearFilters(); // This resets role, persona, and groups
  }, [setSearchTerm, setShowMatchedOnly, setShowAlumni, clearFilters]);

  // Check if any filters are active (for showing clear button)
  const hasAnyActiveFilter = useMemo(() => {
    return searchTerm.length > 0 ||
      showMatchedOnly ||
      showAlumni ||
      selectedRole !== null ||
      selectedPersona !== null ||
      selectedGroups.length < GROUP_FILTERS.length;
  }, [searchTerm, showMatchedOnly, showAlumni, selectedRole, selectedPersona, selectedGroups]);

  // Handler for alumni switch that focuses on top-level person
  const handleAlumniToggle = useCallback((checked: boolean) => {
    setShowAlumni(checked);

    // Focus on the top-level person (first root node)
    if (rootNodes.length > 0) {
      const topLevelPerson = rootNodes[0];
      // Toggle to null first so the same id can trigger focusing again
      setFocusNodeId(null);
      setTimeout(() => setFocusNodeId(topLevelPerson.id), 0);
    }
  }, [rootNodes, setShowAlumni]);

  // Handler for matched contacts switch that focuses on top-level person
  const handleMatchedToggle = useCallback((checked: boolean) => {
    setShowMatchedOnly(checked);

    // Focus on the top-level person (first root node)
    if (rootNodes.length > 0) {
      const topLevelPerson = rootNodes[0];
      // Toggle to null first so the same id can trigger focusing again
      setFocusNodeId(null);
      setTimeout(() => setFocusNodeId(topLevelPerson.id), 0);
    }
  }, [rootNodes, setShowMatchedOnly]);

  const stats = useMemo(() => {
    const total = currentData.length;
    const active = currentData.filter(p => !p.isAlumni).length;
    const alumni = currentData.filter(p => p.isAlumni).length;
    const withRoles = currentData.filter(p => getPersonRole(p.id)).length;
    const withPersonas = currentData.filter(p => getPersonPersona(p.id)).length;
    return { total, active, alumni, withRoles, withPersonas };
  }, [currentData, getPersonRole, getPersonPersona]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }



  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <Users className="w-12 h-12 text-gray-400 mb-3" />
        <h3 className="text-xs font-medium text-gray-900 dark:text-gray-100 mb-1">No Organization Data Available</h3>
        <p className="text-gray-500 dark:text-gray-400">
          We couldn't find any organizational data for this company.
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full bg-teams shadow-md ${isFullScreen ? 'flex flex-col min-h-0 h-screen' : ''} relative`}>
      {/* Fullscreen Button - Fixed to right side */}
      {onToggleFullScreen && (
        <div className="absolute top-2 right-2 z-10">
          <button
            onClick={onToggleFullScreen}
            className="bg-card hover:bg-accent rounded-full p-1 text-foreground shadow-md transition-colors"
            title={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullScreen ? (
              <Minimize className="w-5 h-5" />
            ) : (
              <Maximize className="w-5 h-5" />
            )}
          </button>
        </div>
      )}
      {/* Header */}
      {/* <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Organization Chart</h1>
            <p className="text-muted-foreground mt-1 text-body">
              Explore the organizational hierarchy and assign buyer roles & personas
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <ActionButtons onAddPerson={() => setShowAddPersonModal(true)} />
            <ViewModeSelector viewMode={viewMode} onViewModeChange={setViewMode} />
          </div>
        </div>
      </div>  */}

      {/* Search and Filters Container */}
      <div ref={filterRowRef} className="flex flex-wrap items-stretch gap-2 relative">
        {/* Controls wrapper - Disabled when org chart is empty (G010) */}
        <div className={`flex flex-wrap items-stretch gap-2 flex-1`}>
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onClearSearch={clearSearch}
            placeholder="Search by name or job title (e.g., 'Sarah Marketing' for best matches)..."
            className="order-1 w-56 sm:w-64 md:w-72 lg:w-80 xl:w-96 shrink-0"
          />
          {/* Org View Dropdown (Buying committee hidden) */}
          <Select value={orgView} onValueChange={(v) => setOrgView(v as 'default' | 'my' | 'buying')}>
            <SelectTrigger className="order-3 w-auto min-w-[180px] h-9 text-sm">
              <SelectValue placeholder="Org view" />
            </SelectTrigger>
            <SelectContent className="max-h-[70vh] max-w-[90vw] overflow-auto">
              <SelectItem value="default">Default org chart</SelectItem>
              <SelectItem value="my">My org chart</SelectItem>
            </SelectContent>
          </Select>

          {/* Buyer Roles Filter - Moved out of More button */}
          <Select
            value={selectedRole || 'all'}
            onValueChange={(value) => setSelectedRole(value === 'all' ? null : value as BuyerRole)}
          >
            <SelectTrigger className="order-6 w-auto min-w-[180px] h-9 text-sm">
              <SelectValue placeholder="All Buyer Roles" />
            </SelectTrigger>
            <SelectContent className="max-h-[70vh] max-w-[90vw] overflow-auto">
              <SelectItem value="all">All Buyer Roles</SelectItem>
              {['Decision Maker', 'Influencer', 'Champion', 'Detractor', 'Gatekeeper',
                'User', 'Economic Buyer', 'Technical Buyer', 'Coach', 'Blocker',
                'Sponsor', 'Procurement', 'Evaluator', 'End User', 'Initiator',
                'Approver', 'Recommender'].map(role => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
            </SelectContent>
          </Select>

          {/* More/Less Button */}
          <div className="order-9 flex items-center">
            <Button
              variant="outline"
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className="h-9 text-sm whitespace-nowrap"
            >
              {showMoreFilters ? 'Less' : 'More'}
            </Button>
          </div>

          {/* Additional Filters - Hidden by default, shown when showMoreFilters is true */}
          {showMoreFilters && (
            <>
              {/* All Groups Filter - Moved into More button */}
              <GroupFilterMultiSelect
                selectedGroups={selectedGroups}
                onSelectionChange={setSelectedGroups}
                className="order-2 w-auto"
              />

              {/* Visual Org Chart Dropdown - Moved into More button */}
              <div className="order-8 flex items-center">
                <Select value={viewMode} onValueChange={(value) => setViewMode(value as 'grid' | 'hierarchy' | 'visual')}>
                  <SelectTrigger className="w-auto min-w-[160px] h-9 text-sm">
                    <SelectValue placeholder="Chart views" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="visual">
                      <div className="flex items-center gap-2">
                        <Network className="w-4 h-4" />
                        <span>Visual Org Chart</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="grid">
                      <div className="flex items-center gap-2">
                        <Grid className="w-4 h-4" />
                        <span>Team Grid</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="hierarchy">
                      <div className="flex items-center gap-2">
                        <Workflow className="w-4 h-4" />
                        <span>Hierarchy Tree</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Alumni Switch */}
              <div className="order-4 flex items-center gap-2 px-2 py-1 rounded-md bg-card/50">
                <label htmlFor="toggle-alumni" className="text-xs text-foreground select-none">Alumni</label>
                <Switch id="toggle-alumni" checked={showAlumni} onCheckedChange={handleAlumniToggle} />
              </div>

              {/* Matched contacts only Switch */}
              <div className="order-5 flex items-center gap-2 px-2 py-1 rounded-md bg-card/50">
                <label htmlFor="toggle-matched" className="text-xs text-foreground select-none">Matched contacts only</label>
                <Switch id="toggle-matched" checked={showMatchedOnly} onCheckedChange={handleMatchedToggle} />
              </div>

              {/* Personas Filter */}
              <Select
                value={selectedPersona || 'all'}
                onValueChange={(value) => setSelectedPersona(value === 'all' ? null : value as PersonaType)}
              >
                <SelectTrigger className="order-7 w-auto min-w-[140px] h-9 text-sm">
                  <SelectValue placeholder="All Personas" />
                </SelectTrigger>
                <SelectContent className="max-h-[70vh] max-w-[90vw] overflow-auto">
                  <SelectItem value="all">All Personas</SelectItem>
                  {['Target Buyer', 'User Persona'].map(persona => (
                    <SelectItem key={persona} value={persona}>{persona}</SelectItem>
                  ))}
                </SelectContent>
              </Select>


            </>
          )}

          {/* Clear All Filters Button - Shown whenever any filter is active */}
          {hasAnyActiveFilter && (
            <Button
              onClick={clearAllFilters}
              className="order-10 h-9 text-sm whitespace-nowrap text-white hover:opacity-90"
              style={{ backgroundColor: '#444791' }}
              title="Clear all filters"
            >
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>
        {/* Contacts + Add Person Buttons */}
        <div className="flex items-center gap-2 shrink-0 w-auto justify-end md:justify-start mr-10">
          {(orgView === 'my' || orgView === 'default') && (
          <Popover open={floatingCardOpen} onOpenChange={(o) => { setFloatingCardOpen(o); if (!o) { setFloatingSearch(''); setFloatingRole(''); } }}>
            <PopoverTrigger asChild>
              <Button
                className="rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
                title="Contacts"
              >
                <Users className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" side="bottom" className="w-[314px] p-0">
              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    Contacts{!floatingLoading && floatingFilteredContacts.length > 0 ? ` (${floatingFilteredContacts.length})` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {/* Role filter */}
                  {!floatingLoading && floatingUniqueRoles.length > 0 && (
                    <Popover open={floatingRoleFilterOpen} onOpenChange={(o) => { setFloatingRoleFilterOpen(o); if (!o) setFloatingRoleSearch(''); }}>
                      <PopoverTrigger asChild>
                        <button
                          className="relative p-0.5 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
                          title="Filter by role"
                        >
                          <Filter className="w-3.5 h-3.5" />
                          {floatingRole && (
                            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-blue-500" />
                          )}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-48 p-1">
                        <div className="flex items-center gap-1 border border-border rounded px-2 py-1 mb-1 bg-background">
                          <Search className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                          <input
                            value={floatingRoleSearch}
                            onChange={(e) => setFloatingRoleSearch(e.target.value)}
                            placeholder="Search roles..."
                            className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground min-w-0"
                          />
                          {floatingRoleSearch && (
                            <button onClick={() => setFloatingRoleSearch('')} className="text-muted-foreground hover:text-foreground flex-shrink-0">
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="max-h-36 overflow-y-auto">
                          {(['', ...floatingUniqueRoles] as string[])
                            .filter((role) => !role || role.toLowerCase().includes(floatingRoleSearch.toLowerCase()))
                            .map((role) => (
                              <button
                                key={role || '__all__'}
                                onClick={() => { setFloatingRole(role); setFloatingRoleFilterOpen(false); setFloatingRoleSearch(''); }}
                                className="w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded hover:bg-muted transition-colors text-left"
                              >
                                <span className="w-3 flex-shrink-0">{floatingRole === role ? '✓' : ''}</span>
                                <span className={`truncate ${!role ? 'text-muted-foreground' : ''}`}>
                                  {role || 'All roles'}
                                </span>
                              </button>
                            ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
              {/* Search input */}
              <div className="px-2 pb-1">
                <div className="flex items-center gap-1 border border-border rounded px-2 py-1 bg-background">
                  <Search className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <input
                    ref={floatingSearchRef}
                    value={floatingSearch}
                    onChange={(e) => setFloatingSearch(e.target.value)}
                    placeholder="Search contacts..."
                    className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground min-w-0"
                    autoFocus
                  />
                  {floatingSearch && (
                    <button
                      onClick={() => { setFloatingSearch(''); floatingSearchRef.current?.focus(); }}
                      className="text-muted-foreground hover:text-foreground flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              {/* Contact list */}
              {floatingLoading && (
                <div className="px-3 py-2 space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse space-y-1">
                      <div className="h-3 bg-muted rounded w-3/4" />
                      <div className="h-2.5 bg-muted rounded w-1/2" />
                    </div>
                  ))}
                </div>
              )}
              {!floatingLoading && floatingFilteredContacts.length === 0 && (
                <div className="px-3 py-3 text-center">
                  <p className="text-xs text-muted-foreground">
                    {floatingContacts.length > 0 ? 'No contacts match' : 'No contacts found'}
                  </p>
                </div>
              )}
              {!floatingLoading && floatingFilteredContacts.length > 0 && (
                <div className="max-h-48 overflow-y-auto border-t border-border">
                  {orgView === 'my' ? (
                    <>
                      {floatingOrgChartContacts.length > 0 && (
                        <div>
                          <div
                            className="px-3 py-1.5 bg-muted/40 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between cursor-pointer hover:bg-muted/60 transition-colors"
                            onClick={() => setOrgSectionOpen((v) => !v)}
                          >
                            <span>From Default Org Chart ({floatingOrgChartContacts.length})</span>
                            {orgSectionOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </div>
                          {orgSectionOpen && floatingOrgChartContacts.map((contact, idx) => {
                            const alreadyInChart = isContactInChart(contact);
                            return (
                              <div
                                key={contact.contactId || contact.email || `org-${idx}`}
                                draggable={!alreadyInChart}
                                onDragStart={(e) => {
                                  if (alreadyInChart) { e.preventDefault(); return; }
                                  e.dataTransfer.setData('application/json', JSON.stringify(contact));
                                  e.dataTransfer.effectAllowed = 'copy';
                                  (e.currentTarget as HTMLElement).style.opacity = '0.5';
                                }}
                                onDragEnd={(e) => {
                                  (e.currentTarget as HTMLElement).style.opacity = '1';
                                }}
                                className={alreadyInChart
                                  ? 'px-3 py-2 border-b border-border last:border-b-0 opacity-50 cursor-default'
                                  : 'px-3 py-2 border-b border-border last:border-b-0 cursor-grab hover:bg-muted/50 active:cursor-grabbing transition-colors'
                                }
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-foreground truncate">{contact.name}</p>
                                    {contact.designation && <p className="text-[11px] text-muted-foreground/80 truncate">{contact.designation}</p>}
                                    <p className="text-xs text-muted-foreground truncate">{contact.email}</p>
                                  </div>
                                  {alreadyInChart && (
                                    <span className="shrink-0 text-[10px] bg-muted text-muted-foreground rounded px-1 py-0.5 mt-0.5">In chart</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {floatingCrmContacts.length > 0 && (
                        <div>
                          <div
                            className="px-3 py-1.5 bg-muted/40 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between cursor-pointer hover:bg-muted/60 transition-colors"
                            onClick={() => setCrmSectionOpen((v) => !v)}
                          >
                            <span>From Contacts ({floatingCrmContacts.length})</span>
                            {crmSectionOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </div>
                          {crmSectionOpen && floatingCrmContacts.map((contact, idx) => {
                            const alreadyInChart = isContactInChart(contact);
                            return (
                              <div
                                key={contact.contactId || contact.email || `crm-${idx}`}
                                draggable={!alreadyInChart}
                                onDragStart={(e) => {
                                  if (alreadyInChart) { e.preventDefault(); return; }
                                  e.dataTransfer.setData('application/json', JSON.stringify(contact));
                                  e.dataTransfer.effectAllowed = 'copy';
                                  (e.currentTarget as HTMLElement).style.opacity = '0.5';
                                }}
                                onDragEnd={(e) => {
                                  (e.currentTarget as HTMLElement).style.opacity = '1';
                                }}
                                className={alreadyInChart
                                  ? 'px-3 py-2 border-b border-border last:border-b-0 opacity-50 cursor-default'
                                  : 'px-3 py-2 border-b border-border last:border-b-0 cursor-grab hover:bg-muted/50 active:cursor-grabbing transition-colors'
                                }
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-foreground truncate">{contact.name}</p>
                                    {contact.designation && <p className="text-[11px] text-muted-foreground/80 truncate">{contact.designation}</p>}
                                    <p className="text-xs text-muted-foreground truncate">{contact.email}</p>
                                  </div>
                                  {alreadyInChart && (
                                    <span className="shrink-0 text-[10px] bg-muted text-muted-foreground rounded px-1 py-0.5 mt-0.5">In chart</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    floatingFilteredContacts.map((contact, idx) => {
                      const alreadyInChart = isContactInChart(contact);
                      return (
                        <div
                          key={contact.contactId || contact.email || idx}
                          draggable={!alreadyInChart}
                          onDragStart={(e) => {
                            if (alreadyInChart) { e.preventDefault(); return; }
                            e.dataTransfer.setData('application/json', JSON.stringify(contact));
                            e.dataTransfer.effectAllowed = 'copy';
                            (e.currentTarget as HTMLElement).style.opacity = '0.5';
                          }}
                          onDragEnd={(e) => {
                            (e.currentTarget as HTMLElement).style.opacity = '1';
                          }}
                          className={alreadyInChart
                            ? 'px-3 py-2 border-b border-border last:border-b-0 opacity-50 cursor-default'
                            : 'px-3 py-2 border-b border-border last:border-b-0 cursor-grab hover:bg-muted/50 active:cursor-grabbing transition-colors'
                          }
                        >
                          <div className="flex items-start justify-between gap-1">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-foreground truncate">{contact.name}</p>
                              {contact.designation && <p className="text-[11px] text-muted-foreground/80 truncate">{contact.designation}</p>}
                              <p className="text-xs text-muted-foreground truncate">{contact.email}</p>
                            </div>
                            {alreadyInChart && (
                              <span className="shrink-0 text-[10px] bg-muted text-muted-foreground rounded px-1 py-0.5 mt-0.5">In chart</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </PopoverContent>
          </Popover>
          )}
          <ActionButtons onAddPerson={() => setShowAddPersonModal(true)} />
        </div>
      </div>

      {/* Search Results Summary */}
      {searchSummary && (
        <div ref={searchSummaryRef} className="mt-1 mb-1">
          <SearchResultsSummary
            searchTerm={searchSummary.searchTerm}
            resultCount={searchSummary.resultCount}
            totalCount={searchSummary.totalCount}
            hintText={viewMode === 'hierarchy' ? " (Click for next match)" : undefined}
            onClick={() => {
              if (filteredPeople.length > 0) {
                // If we are in Hierarchy Tree view, we want to cycle through results
                // Logic:
                // 1. Calculate next index (wrap around)
                // 2. Get the person at that index
                // 3. Focus that person

                const nextIndex = currentResultIndex >= filteredPeople.length - 1 ? 0 : currentResultIndex + 1;
                setCurrentResultIndex(nextIndex);

                const nextPerson = filteredPeople[nextIndex];
                if (nextPerson) {
                  // Toggle to null first so the same id can trigger focusing again (scrolling effect re-trigger)
                  setFocusNodeId(null);
                  setTimeout(() => setFocusNodeId(nextPerson.id), 0);

                  // Optional: Show toast or indicator of which result this is? 
                  // "Showing 2 of 5" - already in banner maybe? 
                  // But banner "Found X of Y" is static summary. 
                  // This feature request specifically asked for "show next result in tree".
                }
              }
            }}
          />
          <button
            onClick={clearSearch}
            className="text-xs text-blue-600 hover:text-blue-800 ml-2 mt-1 underline"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Active Filters Indicator */}
      <ActiveFiltersIndicator
        selectedRole={selectedRole}
        selectedPersona={selectedPersona}
      />

      {/* Content */}
      <div className={`mt-2 flex flex-col ${isFullScreen ? `h-[calc(100vh-${100 + filterRowHeight + searchSummaryHeight}px)] overflow-auto min-h-0` : 'min-h-[50px]'}`}>
        {/* G010 Empty State - Show chart with overlaid add icon when org chart is empty */}
        {isG010Empty && orgData.length === 0 ? (
          <div className={`space-y-1 flex flex-col flex-grow h-full ${isFullScreen ? 'min-h-0' : ''} relative`}>
            {/* Chart in background (empty state) */}
            <div className={isFullScreen ? 'min-h-0 overflow-auto pr-2 bg-card h-full flex-1' : 'bg-card h-full flex-1'}>
              <VisualOrgChart
                key={`org-chart-empty-${refreshKey}`}
                data={[]}
                onPersonClick={() => { }}
                getPersonRole={() => undefined}
                getPersonPersona={() => undefined}
                handleCreateContact={async () => null}
                isFullScreen={isFullScreen}
                filterRowHeight={filterRowHeight}
                searchSummaryHeight={searchSummaryHeight}
              />
            </div>
            {/* Centered Add Icon Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/80 rounded-lg z-10">
              <button
                onClick={() => setShowAddPersonModal(true)}
                className="w-16 h-16 rounded-full bg-teams-icon-hover flex items-center justify-center hover:bg-primary/80 transition-colors shadow-lg"
                title="Add first person to org chart"
              >
                <UserPlus className="w-8 h-8 text-white" />
              </button>
              <p className="mt-4 text-muted-foreground text-sm">
                Start building your org chart
              </p>
            </div>
          </div>
        ) : filteredPeople.length === 0 && activeFilters ? (
          <EmptyState
            hasSearchTerm={!!searchTerm}
            searchTerm={searchTerm}
            onClearSearch={searchTerm ? clearSearch : undefined}
            onClearFilters={clearFilters}
          />
        ) : viewMode === 'visual' ? (
          <div className={`space-y-1 flex flex-col flex-grow h-full ${isFullScreen ? 'min-h-0' : ''}`}>
            {/* <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground ">Visual Organization Chart</h2>
              <div className="text-xs text-muted-foreground">
                {filteredPeople.length} of {orgData.length} people {activeFilters ? 'match filters' : 'shown'}
              </div>
            </div> */}
            <div className={isFullScreen ? 'min-h-0 overflow-auto pr-2 bg-card h-full flex-1' : 'bg-card h-full flex-1'}>
              <VisualOrgChart
                key={`org-chart-${refreshKey}-${filterRowHeight}-${searchSummaryHeight}`} /* Add key prop to force complete re-render when filter or search summary height changes */
                data={displayData}
                onPersonClick={handlePersonClick}
                getPersonRole={(id: string) => {
                  const roleFromAssignment = assignments[id]?.role;
                  if (roleFromAssignment) return roleFromAssignment;
                  const p = orgData.find((x) => x.id === id);
                  return (p && ('role' in p) ? (p as unknown as { role?: BuyerRole }).role : undefined);
                }}
                getPersonPersona={(id: string) => (assignments[id]?.persona)}
                highlightRole={selectedRole}
                highlightPersona={selectedPersona}
                isPersonMatching={isPersonMatching}
                handleCreateContact={handleCreateContact}
                onContactClick={onContactClick}
                isFullScreen={isFullScreen}
                focusNodeId={focusNodeId}
                topConnections={filteredTopConnections}
                topTargetId={topTargetId}
                filterRowHeight={filterRowHeight}
                searchSummaryHeight={searchSummaryHeight}
                domain={domain}
                addPerson={addPerson}
                showContactPanel={orgView === 'my'}
                onPersonAddedFromDrop={handleDropRefresh}
                orgView={orgView}
                onAIPillClick={setAiConfirmPerson}
              />
            </div>
          </div>
        ) : viewMode === 'hierarchy' ? (
          <div className={`space-y-2 ${isFullScreen ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground">Organizational Hierarchy</h2>
              <div className="text-xs text-muted-foreground">
                {filteredPeople.length} of {allPeople.length} people {activeFilters ? 'match filters' : 'shown'}
                {activeFilters && ' • Tree shows matching nodes and their organizational paths'}
              </div>
            </div>
            <div className={isFullScreen ? 'min-h-0 overflow-auto pr-2' : ''}>
              <HierarchyTree
                data={displayData}
                onPersonClick={handlePersonClick}
                getPersonRole={(id: string) => {
                  const roleFromAssignment = assignments[id]?.role;
                  if (roleFromAssignment) return roleFromAssignment;
                  const p = orgData.find((x) => x.id === id);
                  return (p && ('role' in p) ? (p as unknown as { role?: BuyerRole }).role : undefined);
                }}
                getPersonPersona={getPersonPersona}
                highlightRole={selectedRole}
                highlightPersona={selectedPersona}
                isPersonMatching={isPersonMatching}
                searchTerm={searchTerm}
                focusNodeId={focusNodeId}
                handleCreateContact={handleCreateContact}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground">Team Grid View</h2>
              <div className="text-xs text-muted-foreground">
                {filteredPeople.length} of {orgData.length} people {activeFilters ? 'match filters' : 'shown'}
                {searchTerm ? ' • Sorted by relevance' : ' • Sorted alphabetically'}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...filteredPeople]
                .sort((a, b) => a.fullName.localeCompare(b.fullName))
                .map((person) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    role={getPersonRole(person.id)}
                    persona={getPersonPersona(person.id)}
                    onClick={() => handlePersonClick(person)}
                    isHighlighted={
                      (selectedRole && getPersonRole(person.id) === selectedRole) ||
                      (selectedPersona && getPersonPersona(person.id) === selectedPersona) ||
                      false
                    }
                    isMatching={true}
                    handleCreateContact={handleCreateContact}
                    onAIPillClick={setAiConfirmPerson}
                    onSyncToCrm={orgView !== 'default' ? syncContactToCrm : undefined}
                  />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddPersonModal
        isOpen={showAddPersonModal}
        onClose={() => { setShowAddPersonModal(false); setEditPerson(null); }}
        people={orgData}
        orgView={orgView}
        mode={editPerson ? 'edit' : 'add'}
        personToEdit={editPerson}
        onAddPerson={async (personData) => {
          // If adding while viewing My org chart, use My-org endpoint instead of default add API
          if (orgView === 'my') {
            try {
              const clientEnv = typeof window !== 'undefined'
                ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
                  ? 'saleslife-dev'
                  : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
                : 'saleslife';
              const token = localStorage.getItem('authToken') || '';
              const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

              const payload = {
                domain: cleanedDomain,
                fullName: personData.fullName || '',
                email: personData.email || '',
                phoneNumber: personData.phoneNumber || '',
                linkedInUrl: personData.linkedInUrl || '',
                managerId: personData.managerId || '',
                title: personData.title || '',
                companyId: companyId || '',
                source: 'Manual',
              };

              const resp = await fetch(`${GoLang_Company_Url}/api/v1/3F53259B?x-client=${clientEnv}&${getAppVersionParam()}`, {
                method: 'POST',
                headers: {
                  accept: 'application/json',
                  'Content-Type': 'application/json',
                  authToken: token
                },
                body: JSON.stringify(payload)
              });

              if (!resp.ok) {
                const t = await resp.text();
                console.error('My Org add POST failed:', t);
                const errorMsg = resp.status === 409 ? 'Person already exists in My Org Chart' : 'Failed to add person to My Org Chart';
                toast({ title: errorMsg });
              } else {
                toast({ title: 'Added', description: 'Person added to My Org Chart' });
                // Track custom org chart creation via modal add in My view
                // try {
                //   trackEvent({
                //     page: 'OrgChart',
                //     element: 'CreatedCustomOrgChart',
                //     pageAction: 'CreateCustom',
                //     contactName: `${personData.fullName ?? ''}`.trim()
                //   });
                // } catch (e) {
                //   console.debug('trackEvent failed (CreateCustom via modal)', e);
                // }
              }

              // Refresh org chart data after add (same as elsewhere)
              try {
                setIsLoading(true);

                const response = await fetch(
                  `${GoLang_Company_Url}/api/v1/739D87F5?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
                  {
                    headers: {
                      accept: 'application/json',
                      authToken: token
                    }
                  }
                );

                if (response.ok) {
                  const data = await response.json();
                  if (data.data?.data && Array.isArray(data.data.data)) {
                    const newOrgData = data.data.data.map((item: OrgChartApiResponseItem) => ({
                      id: item.id || '',
                      positionId: item.positionId || 0,
                      fullName: item.fullName || 'Unknown',
                      title: item.title || '',
                      email: item.email || '',
                      linkedInUrl: item.linkedInUrl || '',
                      managerId: item.managerId || '',
                      externalId: item.externalId || '',
                      isApproved: Boolean(item.isApproved),
                      isInserted: Boolean(item.isInserted),
                      nodeType: item.nodeType || 'position',
                      isAlumni: Boolean(item.isAlumni),
                      addedDate: item.addedDate || '',
                      children: [],
                      level: 0,
                      alumniDate: item.alumniDate || '',
                      placeList: Array.isArray(item.placeList) ? item.placeList : null
                    }));

                    // Sync assignments from API role/persona fields
                    try {
                      type ApiItemMinimal = { id?: string; role?: string; persona?: string };
                      (data.data.data as ApiItemMinimal[]).forEach((item) => {
                        if (item && item.id) {
                          if (typeof item.role === 'string' && item.role.trim().length > 0) {
                            assignRole(item.id, item.role as BuyerRole);
                          }
                          if (typeof item.persona === 'string' && item.persona.trim().length > 0) {
                            identifyPersona(item.id, item.persona as PersonaType);
                          }
                        }
                      });
                    } catch (e) {
                      console.warn('Failed to sync assignments on refresh:', e);
                    }

                    setOrgData(newOrgData);
                    setHookData(newOrgData);
                    setForceRefreshCounter(prev => prev + 1);
                    setTimeout(() => {
                      setRefreshKey(prev => prev + 1);
                    }, 0);
                  }
                }
              } finally {
                setIsLoading(false);
              }

              // Construct a minimal person to satisfy return type, though UI is refreshed from API
              const tempPerson: OrgChartPosition = {
                id: `temp_${Date.now()}`,
                positionId: 0,
                fullName: personData.fullName || '',
                title: personData.title || '',
                linkedInUrl: personData.linkedInUrl || '',
                managerId: personData.managerId || '',
                externalId: '',
                isApproved: true,
                isInserted: true,
                nodeType: 'person',
                isAlumni: false,
                addedDate: new Date().toISOString(),
                children: [],
                level: 0,
              };
              return tempPerson;
            } catch (e) {
              console.error('Error calling My Org add POST:', e);
              toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
              throw e;
            }
          }

          // Default flow: add the person via API
          const created = await addPerson(personData, domain);

          // After successful add, refresh org chart data (same as alumni handlers)
          try {
            setIsLoading(true);

            const clientEnv = typeof window !== 'undefined'
              ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
                ? 'saleslife-dev'
                : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
              : 'saleslife';

            const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

            const response = await fetch(
              `${GoLang_Company_Url}/api/v1/739D87F5?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
              {
                headers: {
                  accept: 'application/json',
                  authToken: localStorage.getItem('authToken') || ''
                }
              }
            );

            if (response.ok) {
              const data = await response.json();
              if (data.data?.data && Array.isArray(data.data.data)) {
                const newOrgData = data.data.data.map((item: OrgChartApiResponseItem) => ({
                  id: item.id || '',
                  positionId: item.positionId || 0,
                  fullName: item.fullName || 'Unknown',
                  title: item.title || '',
                  email: item.email || '',
                  linkedInUrl: item.linkedInUrl || '',
                  managerId: item.managerId || '',
                  externalId: item.externalId || '',
                  isApproved: Boolean(item.isApproved),
                  isInserted: Boolean(item.isInserted),
                  nodeType: item.nodeType || 'position',
                  isAlumni: Boolean(item.isAlumni),
                  addedDate: item.addedDate || '',
                  children: [],
                  level: 0,
                  alumniDate: item.alumniDate || '',
                  placeList: Array.isArray(item.placeList) ? item.placeList : null
                }));

                // Also sync assignments from role/persona fields returned by API
                try {
                  type ApiItemMinimal = { id?: string; role?: string; persona?: string };
                  (data.data.data as ApiItemMinimal[]).forEach((item) => {
                    if (item && item.id) {
                      if (typeof item.role === 'string' && item.role.trim().length > 0) {
                        assignRole(item.id, item.role as BuyerRole);
                      }
                      if (typeof item.persona === 'string' && item.persona.trim().length > 0) {
                        identifyPersona(item.id, item.persona as PersonaType);
                      }
                    }
                  });
                } catch (e) {
                  console.warn('Failed to sync assignments on refresh:', e);
                }

                setOrgData(newOrgData);
                setHookData(newOrgData);
                setForceRefreshCounter(prev => prev + 1);
                setTimeout(() => {
                  setRefreshKey(prev => prev + 1);
                }, 0);
              }
            }
          } finally {
            setIsLoading(false);
          }

          return created;
        }}
        onUpdatePerson={async (personId, personData) => {
          // If editing while viewing My org chart, persist via My-org endpoint and SKIP default PATCH API
          if (orgView === 'my') {
            try {
              const clientEnv = typeof window !== 'undefined' ?
                (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
                  window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
              const token = localStorage.getItem('authToken') || '';
              const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
              const existingPerson = orgData.find(p => p.id === personId);
              const payload = {
                id: personId,
                domain: cleanedDomain,
                fullName: personData.fullName || '',
                email: personData.email || '',
                phoneNumber: personData.phoneNumber || '',
                linkedInUrl: personData.linkedInUrl || '',
                managerId: personData.managerId || '',
                title: personData.title || '',
                source: existingPerson?.source || ''
              };
              const resp = await fetch(`${GoLang_Company_Url}/api/v1/17DE284B?x-client=${clientEnv}`, {
                method: 'PATCH',
                headers: {
                  accept: 'application/json',
                  'Content-Type': 'application/json',
                  authToken: token
                },
                body: JSON.stringify(payload)
              });
              if (!resp.ok) {
                const t = await resp.text();
                console.error('My Org edit POST failed:', t);
                toast({ title: 'Error', description: 'Failed to save changes to My Org Chart', variant: 'destructive' });
              } else {
                toast({ title: 'Saved', description: 'Changes saved to My Org Chart' });
              }
            } catch (e) {
              console.error('Error calling My Org edit POST:', e);
              toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
            }

            // Manually update local and hook data (do NOT call updatePerson which hits 21C8FF8C)
            const base = orgData.find(p => p.id === personId);
            const updated = base ? {
              ...base,
              fullName: personData.fullName || base.fullName,
              title: personData.title || base.title,
              linkedInUrl: personData.linkedInUrl ?? base.linkedInUrl,
              managerId: personData.managerId ?? base.managerId,
            } : {
              id: personId,
              positionId: 0,
              fullName: personData.fullName || '',
              title: personData.title || '',
              linkedInUrl: personData.linkedInUrl || '',
              managerId: personData.managerId || '',
              externalId: '',
              isApproved: true,
              isInserted: true,
              nodeType: 'person',
              isAlumni: false,
              addedDate: new Date().toISOString(),
              children: [],
              level: 0,
            } as OrgChartPosition;

            setOrgData(prev => prev.map(p => (p.id === personId ? { ...p, ...updated } : p)));
            setHookData(prev => prev.map(p => (p.id === personId ? { ...p, ...updated } : p)));
            setSelectedPerson(prev => (prev && prev.id === personId ? { ...prev, ...updated } : prev));
            setForceRefreshCounter(prev => prev + 1);
            setTimeout(() => setRefreshKey(prev => prev + 1), 0);
            return updated;
          }

          // If editing while viewing Buying Committee, use Buying-Committee endpoint and SKIP default PATCH API
          if (orgView === 'buying') {
            try {
              const clientEnv = typeof window !== 'undefined' ?
                (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
                  window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
              const token = localStorage.getItem('authToken') || '';
              const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
              const payload = {
                id: personId,
                domain: cleanedDomain,
                fullName: personData.fullName || '',
                email: personData.email || '',
                linkedInUrl: personData.linkedInUrl || '',
                managerId: personData.managerId || '',
                title: personData.title || ''
              };
              const resp = await fetch(`${GoLang_Company_Url}/api/v1/C2BA22BE?x-client=${clientEnv}`, {
                method: 'PATCH',
                headers: {
                  accept: 'application/json',
                  'Content-Type': 'application/json',
                  authToken: token
                },
                body: JSON.stringify(payload)
              });
              if (!resp.ok) {
                const t = await resp.text();
                console.error('Buying Committee edit PATCH failed:', t);
                toast({ title: 'Error', description: 'Failed to save changes to Buying Committee', variant: 'destructive' });
              } else {
                toast({ title: 'Saved', description: 'Changes saved to Buying Committee' });
              }
            } catch (e) {
              console.error('Error calling Buying Committee edit PATCH:', e);
              toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' });
            }

            // Update local and hook data without hitting the default updatePerson
            const base = orgData.find(p => p.id === personId);
            const updated = base ? {
              ...base,
              fullName: personData.fullName || base.fullName,
              title: personData.title || base.title,
              linkedInUrl: personData.linkedInUrl ?? base.linkedInUrl,
              managerId: personData.managerId ?? base.managerId,
            } : {
              id: personId,
              positionId: 0,
              fullName: personData.fullName || '',
              title: personData.title || '',
              linkedInUrl: personData.linkedInUrl || '',
              managerId: personData.managerId || '',
              externalId: '',
              isApproved: true,
              isInserted: true,
              nodeType: 'person',
              isAlumni: false,
              addedDate: new Date().toISOString(),
              children: [],
              level: 0,
            } as OrgChartPosition;

            setOrgData(prev => prev.map(p => (p.id === personId ? { ...p, ...updated } : p)));
            setHookData(prev => prev.map(p => (p.id === personId ? { ...p, ...updated } : p)));
            setSelectedPerson(prev => (prev && prev.id === personId ? { ...prev, ...updated } : prev));
            setForceRefreshCounter(prev => prev + 1);
            setTimeout(() => setRefreshKey(prev => prev + 1), 0);
            return updated;
          }

          // For other views, continue with existing update flow
          const updated = await updatePerson(personId, personData, domain);
          setOrgData(prev => prev.map(p => (p.id === updated.id ? { ...p, ...updated } : p)));
          setHookData(prev => prev.map(p => (p.id === updated.id ? { ...p, ...updated } : p)));
          setSelectedPerson(prev => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
          setForceRefreshCounter(prev => prev + 1);
          setTimeout(() => setRefreshKey(prev => prev + 1), 0);
          return updated;
        }}
      />

      <AlumniModal
        isOpen={showAlumniModal}
        onClose={() => setShowAlumniModal(false)}
        person={selectedPerson}
        onMarkAlumni={handleMarkAlumni}
        onUnmarkAlumni={handleUnmarkAlumni}
        isLoading={isAlumniLoading}
      />

      <RoleAssignmentModal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        person={selectedPerson}
        onAssign={handleRoleAssign}
        domain={domain}
        isMyOrgChart={orgView === 'my'}
      />

      <PersonaModal
        isOpen={showPersonaModal}
        onClose={() => setShowPersonaModal(false)}
        person={selectedPerson}
        onIdentify={handlePersonaIdentify}
        domain={domain}
        isMyOrgChart={orgView === 'my'}
      />

      <PersonDetailsModal
        person={selectedPerson}
        isOpen={!!selectedPerson}
        onClose={() => setSelectedPerson(null)}
        onAssignRole={() => setShowRoleModal(true)}
        onIdentifyPersona={() => setShowPersonaModal(true)}
        onManageAlumni={() => setShowAlumniModal(true)}
        onEdit={(selectedPerson && topConnections.some(tc => tc.id === selectedPerson.id)) ? undefined : () => { setEditPerson(selectedPerson); setSelectedPerson(null); setShowAddPersonModal(true); }}
        onNavigateToContact={handleCreateContact}
        getPersonRole={getPersonRole}
        getPersonPersona={getPersonPersona}
        orgChartData={{ data: orgData }}
        onAddToMyOrgChart={orgView === 'my' ? undefined : handleAddToMyOrgChart}
        onDeleteFromMyOrgChart={orgView === 'my' ? handleDeleteFromMyOrgChart : undefined}
        onAddToBuyingCommittee={orgView === 'buying' ? undefined : handleAddToBuyingCommittee}
        onDeleteFromBuyingCommittee={orgView === 'buying' ? handleDeleteFromBuyingCommittee : undefined}
        onSyncToCrm={orgView !== 'default' ? syncContactToCrm : undefined}
      />

      {/* AI Confirmation Dialog */}
      <Dialog open={!!aiConfirmPerson} onOpenChange={(open) => { if (!open) setAiConfirmPerson(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>AI-Added Contact</DialogTitle>
            <DialogDescription>
              <strong>{aiConfirmPerson?.fullName}</strong>
              {aiConfirmPerson?.title ? ` (${aiConfirmPerson.title})` : ''} was added by AI to your org chart.
              Would you like to confirm or dismiss this suggestion?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 mt-2">
            <Button
              variant="outline"
              onClick={() => handleAIConfirm(false)}
              disabled={isAIConfirmLoading}
              className="flex-1"
            >
              Dismiss
            </Button>
            <Button
              onClick={() => handleAIConfirm(true)}
              disabled={isAIConfirmLoading}
              className="flex-1 text-white"
              style={{ backgroundColor: '#444791' }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
