import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Building2, FileText, Calendar } from "lucide-react";
import TabsContainer from "./TabsContainer";
import type { Tab } from "./TabsContainer";
import TabContent from "./TabContent";
import DealList from "../deal/DealList";
import { Deal, Company, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, PeopleYouKnowResponse, Personnel, KeyPersonnelResponse, PersonalityInsightsResponse, LinkedInPostsResponse, ContactApiResponse, Contact, PersonalityInsightsApiResponse, MeetingModel } from '@/types';
import { YahooFinanceNewsData, YahooFinanceStockData } from '@/utils/indexedDB';
import { LinkedInPost } from "@/types/linkedin";

// Define types needed for TabContent that might not be exported from @/types
type Interval = "5m" | "15m" | "30m" | "1h" | "1d" | "1wk" | "1mo" | "3mo";

interface CompanyDataType {
  companyApiResponse: CompanyApiResponse | null;
  companyApiResponseB: CompanyApiResponseSetB | null;
  companyApiResponseC: CompanyApiResponseSetC | null;
  companyApiResponseD: CompanyApiResponseSetD | null;
  companyApiResponseE: CompanyApiResponseSetE | null;
  companyApiResponseF: CompanyApiResponseSetF | null;
  stockGraphApiResponse: YahooFinanceStockData | null;
  tickerNewsResponse: YahooFinanceNewsData | null;
  companyApiResponseKeyPersonnel: KeyPersonnelResponse | null;
  companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null;
  selectedItemName: string | null;
  selectedCompanyDomain: string | null;
  selectedCompanyId: string | null;
  currentInterval: Interval;
  onIntervalChange: (interval: Interval) => void;
  onToggleDetails: () => void;
  onAddContact: (contact: Personnel) => Promise<void>;
  isNewCompanyLoading?: boolean;
  onNewCompanyLoadingComplete?: () => void;
}

interface ContactDataType {
  onToggleDetails: () => void;
  selectedItemName: string | null;
  contactData: ContactApiResponse | null;
  contactApiResponseKeyPersonnel: KeyPersonnelResponse | null;
  personalityInsightsData: PersonalityInsightsApiResponse | null;
  linkedInPostsData: LinkedInPost[] | null;
  onAddContact: (contact: Personnel) => Promise<void>;
  onRefreshContact: (refreshData: boolean, updatedContact?: Partial<Contact>) => void;
  onToggleContactList: () => void;
  isContactListCollapsed: boolean;
  showContactDetailsPanel: boolean;
  isLoading: boolean;
  contacts?: Contact[];
}

interface TabManagerProps {
  selectedCompany: Company | null;
  selectedDeal: Deal | null;
  selectedContact?: Contact | null;
  selectedMeeting?: MeetingModel | null;
  companyData: CompanyDataType | null;
  onDealClick?: (dealId: string) => void;
  onContactClick?: (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => void;
  fetchCompanyData?: (website: string, company_id: string) => Promise<void>;
  fetchContactData?: (contactData: Contact, refreshData: boolean) => Promise<void>;
  contactData?: ContactDataType | null;
  onToggleMeetingList?: () => void;
  isMeetingListCollapsed?: boolean;
}

/**
 * TabManager component that manages the Chrome-like tab system
 */
const TabManager: React.FC<TabManagerProps> = ({ selectedCompany, selectedDeal, selectedContact, selectedMeeting, companyData, onDealClick, fetchCompanyData, fetchContactData, contactData, onToggleMeetingList, isMeetingListCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  const meetingRouteContext = useMemo(() => {
    const parts = location.pathname.split('/');
    const isMeetingRoute = (parts[1] || '').toLowerCase() === 'm' && !!parts[2];
    return {
      isMeetingRoute,
      meetingId: isMeetingRoute ? parts[2] : null,
      nestedType: isMeetingRoute ? (parts[3] || null) : null,
      nestedId: isMeetingRoute ? (parts[4] || null) : null,
    };
  }, [location.pathname]);

  // Effect to create a tab when a deal is selected
  // Use refs to track previous selections to avoid infinite loops
  const prevDealIdRef = React.useRef<string | null>(null);
  const prevContactIdRef = React.useRef<string | null>(null);
  const prevCompanyIdRef = React.useRef<string | null>(null);
  const prevMeetingIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    // Handle deal deletion - clear tabs when selectedDeal becomes null
    if (!selectedDeal && prevDealIdRef.current !== null) {
      console.log('TabManager - Deal cleared, clearing all tabs');
      prevDealIdRef.current = null;
      setTabs([]);
      setActiveTabId(null);
      return;
    }

    // Handle deal selection
    if (selectedDeal && selectedDeal.id && prevDealIdRef.current !== selectedDeal.id) {
      prevDealIdRef.current = selectedDeal.id;
      const dealTabId = `deal-${selectedDeal.id}`;

      // Create new tab
      const newTab: Tab = {
        id: dealTabId,
        title: selectedDeal.name || `Deal ${selectedDeal.id}`,
        type: "deal",
        data: { dealId: selectedDeal.id, crmRedirectUrl: selectedDeal.crmRedirectUrl, providerId: selectedDeal.providerid },
        icon: <FileText size={16} />,
      };

      // Clear all tabs and add the new deal tab
      setTabs([newTab]);

      setActiveTabId(dealTabId);
    }

    // Handle company deletion - clear tabs when selectedCompany becomes null
    if (!selectedCompany && prevCompanyIdRef.current !== null) {
      console.log('TabManager - Company deleted or cleared, clearing all tabs');
      prevCompanyIdRef.current = null;
      setTabs([]);
      setActiveTabId(null);
      return;
    }

    // Handle company selection - but only if we're not on the main companies route (/a)
    // When on main companies route, we want to show "No tabs open"
    if (selectedCompany && selectedCompany.id && prevCompanyIdRef.current !== selectedCompany.id) {
      prevCompanyIdRef.current = selectedCompany.id;

      // Check if we're on the main companies route (/a) or contacts route (/c)
      // If we are, don't create a tab EXCEPT when a new company is being loaded
      const onMainListRoute = window.location.pathname === '/a' || window.location.pathname === '/c';
      const allowTabOnAForNewCompany = !!companyData?.isNewCompanyLoading && window.location.pathname === '/a';
      if (onMainListRoute && !allowTabOnAForNewCompany) {
        // On main routes, avoid auto-creating a new tab, but DO NOT clear existing tabs.
        // This preserves a tab opened during new company load even after loading completes.
        return;
      }

      const companyTabId = `company-${selectedCompany.id}`;

      // Create new tab
      const newTab: Tab = {
        id: companyTabId,
        title: selectedCompany.name || `Company ${selectedCompany.id}`,
        type: "company",
        data: { companyId: selectedCompany.id, companyName: selectedCompany.name, companyWebsite: selectedCompany.website, crmRedirectUrl: selectedCompany.crmRedirectUrl, providerId: selectedCompany.providerId },
        icon: <Building2 size={16} />,
      };

      // Find if this company tab already exists
      const existingTab = tabs.find(tab => tab.id === companyTabId);

      if (!existingTab) {
        // Add new company tab to existing tabs
        // setTabs(prevTabs => [...prevTabs, newTab]);
        setTabs([newTab]);

      } else {
        // Update existing company tab while preserving other tabs
        setTabs(prevTabs =>
          prevTabs.map(tab => tab.id === companyTabId ? newTab : tab)
        );
      }

      setActiveTabId(companyTabId);
    }

    // Handle contact deletion - clear tabs when selectedContact becomes null
    if (!selectedContact && prevContactIdRef.current !== null) {
      console.log('TabManager - Contact cleared, clearing all tabs');
      prevContactIdRef.current = null;
      setTabs([]);
      setActiveTabId(null);
      return;
    }

    // Handle contact selection
    if (selectedContact && selectedContact.id && prevContactIdRef.current !== selectedContact.id) {
      prevContactIdRef.current = selectedContact.id;
      const contactTabId = `contact-${selectedContact.id}`;

      // Create new tab
      const newTab: Tab = {
        id: contactTabId,
        title: selectedContact.displayName || `${selectedContact.firstName} ${selectedContact.lastName}`.trim() || `Contact ${selectedContact.id}`,
        type: "contact",
        data: {
          contactId: selectedContact.id,
          contactName: selectedContact.displayName || `${selectedContact.firstName} ${selectedContact.lastName}`.trim(),
          contactEmail: selectedContact.email,
          linkedinUrl: selectedContact.linkedin,
          crmRedirectUrl: selectedContact.crmRedirectUrl,
          providerId: selectedContact.providerId,
          designation: selectedContact.designation
        },
        icon: <Building2 size={16} />,
      };

      // Find if this contact tab already exists
      const existingTab = tabs.find(tab => tab.id === contactTabId);

      if (!existingTab) {
        // For the main contact view, we start with just this tab
        setTabs([newTab]);
      } else {
        // Update existing tab data
        setTabs(prevTabs =>
          prevTabs.map(tab => tab.id === contactTabId ? newTab : tab)
        );
      }

      setActiveTabId(contactTabId);
    } else if (selectedContact && selectedContact.id && prevContactIdRef.current === selectedContact.id) {
      // Same contact id — update tab title/data in case contact loaded asynchronously (e.g. after page reload)
      const contactTabId = `contact-${selectedContact.id}`;
      const resolvedTitle = selectedContact.displayName || `${selectedContact.firstName} ${selectedContact.lastName}`.trim() || `Contact ${selectedContact.id}`;
      setTabs(prevTabs =>
        prevTabs.map(tab =>
          tab.id === contactTabId
            ? { ...tab, title: resolvedTitle, data: { ...tab.data, contactName: resolvedTitle } }
            : tab
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeal, selectedCompany, selectedContact, companyData]);

  // Handle meeting selection - create a meeting tab when selectedMeeting changes
  useEffect(() => {
    const openMeetingTab = (meetingId: string, meeting?: MeetingModel | null) => {
      if (!meetingId) return;
      const meetingTabId = `meeting-${meetingId}`;

      // If we've already processed this meetingId, only short-circuit when the tab is already open/active.
      // This prevents getting stuck on the empty state when navigating directly to /meetings/:id.
      if (
        prevMeetingIdRef.current === meetingId &&
        (activeTabId === meetingTabId || tabs.some((t) => t.id === meetingTabId))
      ) {
        return;
      }

      prevMeetingIdRef.current = meetingId;

      const newTab: Tab = {
        id: meetingTabId,
        title: meeting?.subject || "Meeting",
        type: "meeting",
        data: {
          meetingId: meetingId,
          subject: meeting?.subject,
          start: meeting?.starttime,
          end: meeting?.endtime,
          location: meeting?.location,
          description: meeting?.description,
        },
        icon: <Calendar size={16} />,
      };

      setTabs([newTab]);
      setActiveTabId(meetingTabId);
    };

    if (selectedMeeting?.id) {
      openMeetingTab(selectedMeeting.id, selectedMeeting);
      return;
    }

    // Fallback: open meeting tab based on route, even if selectedMeeting isn't hydrated
    const pathLower = location.pathname.toLowerCase();
    const isMeetingRoute = pathLower.startsWith("/m/") || pathLower.startsWith("/meetings/");
    if (isMeetingRoute) {
      const meetingIdFromPath = location.pathname.split("/")[2];
      if (meetingIdFromPath) {
        openMeetingTab(meetingIdFromPath, null);
      }
    }
  }, [activeTabId, location.pathname, selectedMeeting, tabs]);

  // Handle nested meeting routes (deep links): /m/:meetingId/c/:contactId and /m/:meetingId/a/:companyId
  // This opens/selects the appropriate tab while keeping MeetingDetail as the active view.
  useEffect(() => {
    if (!meetingRouteContext.isMeetingRoute || !meetingRouteContext.meetingId) return;
    if (!meetingRouteContext.nestedType || !meetingRouteContext.nestedId) return;

    const nestedType = meetingRouteContext.nestedType.toLowerCase();
    const nestedId = meetingRouteContext.nestedId;

    if (nestedType === 'c') {
      const contactTabId = `contact-${nestedId}`;
      const exists = tabs.some((t) => t.id === contactTabId);
      if (!exists) {
        // Try to restore contact name from localStorage (saved when tab was first opened)
        let restoredName = `Contact ${nestedId}`;
        let restoredEmail = '';
        let restoredLinkedin = '';
        try {
          const stored = localStorage.getItem(`contactMeta:${nestedId}`);
          if (stored) {
            const meta = JSON.parse(stored);
            restoredName = meta.name || restoredName;
            restoredEmail = meta.email || '';
            restoredLinkedin = meta.linkedin || '';
          }
        } catch { /* ignore */ }
        const newTab: Tab = {
          id: contactTabId,
          title: restoredName,
          type: 'contact',
          data: {
            contactId: nestedId,
            contactName: restoredName,
            contactEmail: restoredEmail || undefined,
            linkedinUrl: restoredLinkedin || undefined,
          },
          icon: <Building2 size={16} />,
        };
        setTabs((prevTabs) => [...prevTabs, newTab]);
      }
      setActiveTabId(contactTabId);
      return;
    }

    if (nestedType === 'a') {
      const companyTabId = `company-${nestedId}`;
      const exists = tabs.some((t) => t.id === companyTabId);
      if (!exists) {
        const newTab: Tab = {
          id: companyTabId,
          title: `Company ${nestedId}`,
          type: 'company',
          data: { companyId: nestedId, companyName: `Company ${nestedId}` },
          icon: <Building2 size={16} />,
        };
        setTabs((prevTabs) => [...prevTabs, newTab]);
      }
      setActiveTabId(companyTabId);
    }
  }, [meetingRouteContext.isMeetingRoute, meetingRouteContext.meetingId, meetingRouteContext.nestedId, meetingRouteContext.nestedType, tabs]);

  // Handle tab click (switching between tabs)
  const handleTabClick = (tabId: string) => {
    setActiveTabId(tabId);

    // Find the tab
    const tab = tabs.find((t) => t.id === tabId);
    if (!tab) return;

    // Only update deal navigation - keep company tabs within tab interface
    if (tab.type === "deal") {
      navigate(`/d/${tab.data.dealId}`);
    }

    // When inside a meeting, keep the MeetingDetail page but update the URL to reflect the active nested tab.
    if (meetingRouteContext.isMeetingRoute && meetingRouteContext.meetingId) {
      if (tab.type === 'meeting') {
        navigate(`/m/${meetingRouteContext.meetingId}`);
      }
      if (tab.type === 'contact') {
        const { contactId } = tab.data as { contactId: string };
        if (contactId) {
          navigate(`/m/${meetingRouteContext.meetingId}/c/${contactId}`);
        }
      }
      if (tab.type === 'company') {
        const { companyId } = tab.data as { companyId: string };
        if (companyId) {
          navigate(`/m/${meetingRouteContext.meetingId}/a/${companyId}`);
        }
      }
    }
    // if (tab.type === "company") {
    //   navigate(`/a/${tab.data.companyId}`);
    // }
    // Handle contact tab refresh when switching to it
    if (tab.type === "contact" && fetchContactData) {
      // Get the contact data from the tab with proper typing
      const { contactId, contactName, contactEmail, linkedinUrl } = tab.data as {
        contactId: string;
        contactName: string;
        contactEmail?: string;
        linkedinUrl?: string;
      };

      console.log(`Refreshing contact data for ${contactName} (ID: ${contactId})`);

      // Create a Contact object with the available data
      const linkedinOverrideKey = `contactLinkedinOverride:${contactId}`;
      const storedLinkedinOverride = localStorage.getItem(linkedinOverrideKey) || '';
      const effectiveLinkedinUrl = (linkedinUrl || storedLinkedinOverride || '').trim();

      const contactObject: Contact = {
        id: contactId,
        firstName: contactName.split(' ')[0] || '',
        lastName: contactName.split(' ').slice(1).join(' ') || '',
        displayName: contactName || '',
        email: contactEmail || '',
        designation: '',
        linkedin: effectiveLinkedinUrl || '',
        isActive: true,
        userId: '',
        orgId: '',
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString()
      };

      // Fetch contact data with refresh=true to force a refresh
      fetchContactData(contactObject, false).catch(error => {
        console.error(`Error refreshing contact data:`, error);
      });
    }
  };

  const handleDealHealthClick = (dealId: string) => {
    if (!dealId) return;

    const dealHealthTabId = `dealHealth-${dealId}`;
    const newTab: Tab = {
      id: dealHealthTabId,
      title: "Deal Health",
      type: "dealHealth",
      data: { dealId },
      icon: <FileText size={16} />,
    };

    setTabs((prevTabs) => {
      const exists = prevTabs.some((tab) => tab.id === dealHealthTabId);
      if (exists) return prevTabs;
      return [...prevTabs, newTab];
    });
    setActiveTabId(dealHealthTabId);
  };

  // Handle closing a tab
  const handleTabClose = (tabId: string) => {
    const tabIndex = tabs.findIndex((tab) => tab.id === tabId);
    const tab = tabs[tabIndex];

    if (activeTabId === tabId) {
      // Choose a new active tab
      if (tabs.length === 1) {
        setActiveTabId(null);
        if (meetingRouteContext.isMeetingRoute && meetingRouteContext.meetingId) {
          navigate(`/m/${meetingRouteContext.meetingId}`);
          return;
        }
        if (tab.type === "deal") {
          navigate("/d");
        }
        if (tab.type === "company") {
          navigate("/a");
        }
        return;
      }

      // Choose the tab to the left or right
      const newActiveTabIndex = tabIndex === tabs.length - 1 ? tabIndex - 1 : tabIndex;
      const newActiveTab = tabs[newActiveTabIndex];
      setActiveTabId(newActiveTab.id);

      if (meetingRouteContext.isMeetingRoute && meetingRouteContext.meetingId) {
        if (newActiveTab.type === 'meeting') {
          navigate(`/m/${meetingRouteContext.meetingId}`);
        }
        if (newActiveTab.type === 'contact') {
          const { contactId } = newActiveTab.data as { contactId: string };
          if (contactId) {
            navigate(`/m/${meetingRouteContext.meetingId}/c/${contactId}`);
          }
        }
        if (newActiveTab.type === 'company') {
          const { companyId } = newActiveTab.data as { companyId: string };
          if (companyId) {
            navigate(`/m/${meetingRouteContext.meetingId}/a/${companyId}`);
          }
        }
        // Continue to remove the tab below (but do not navigate to non-meeting routes)
      }

      if (!meetingRouteContext.isMeetingRoute) {
        if (newActiveTab.type === "deal") {
          navigate(`/d/${newActiveTab.data.dealId}`);
        }
        if (newActiveTab.type === "company") {
          navigate(`/a/${newActiveTab.data.companyId}`);
        }
      }
      // We no longer navigate for company tabs, content will load in the tab
    }

    // Remove the tab
    setTabs((prevTabs) => prevTabs.filter((t) => t.id !== tabId));
  };

  // Handle meeting click from DealView Events card - open a meeting tab
  const handleMeetingClick = async (
    meeting: {
      id: string;
      subject?: string;
      start?: string;
      end?: string;
      location?: string;
      description?: string;
    }
  ) => {
    if (!meeting.id) {
      return;
    }

    const meetingTabId = `meeting-${meeting.id}`;

    const newTab: Tab = {
      id: meetingTabId,
      title: meeting.subject || "Meeting",
      type: "meeting",
      data: {
        meetingId: meeting.id,
        subject: meeting.subject,
        start: meeting.start,
        end: meeting.end,
        location: meeting.location,
        description: meeting.description,
      },
      icon: <Calendar size={16} />,
    };

    const existingTabIndex = tabs.findIndex((tab) => tab.id === meetingTabId);

    if (existingTabIndex === -1) {
      setTabs((prevTabs) => [...prevTabs, newTab]);
    } else {
      setTabs((prevTabs) =>
        prevTabs.map((tab) => (tab.id === meetingTabId ? newTab : tab))
      );
    }

    setActiveTabId(meetingTabId);
  };

  // Handle company click from DealView
  const handleCompanyClick = async (companyId: string, companyName: string, companyWebsite?: string) => {
    // If we're currently inside a meeting route (but NOT a deal route), update the URL to reflect the nested company selection
    // while keeping the MeetingDetail UI in place.
    // If we're in a deal route, don't navigate - just open the company tab within the current context.
    const pathLower = location.pathname.toLowerCase();
    if (pathLower.startsWith('/m/') && !pathLower.startsWith('/d/')) {
      const meetingIdFromPath = location.pathname.split('/')[2];
      if (meetingIdFromPath) {
        navigate(`/m/${meetingIdFromPath}/a/${companyId}`);
      }
    }

    // Create a new tab for the company
    const companyTabId = `company-${companyId}`;

    // Check if tab already exists
    const existingTabIndex = tabs.findIndex((tab) => tab.id === companyTabId);

    if (existingTabIndex === -1) {
      // Create new tab
      const newTab: Tab = {
        id: companyTabId,
        title: companyName || `Company ${companyId}`,
        type: "company",
        data: { companyId, companyName, companyWebsite },
        icon: <Building2 size={16} />,
      };

      setTabs((prevTabs) => [...prevTabs, newTab]);
      setActiveTabId(companyTabId);
    } else {
      // Activate existing tab
      setActiveTabId(companyTabId);
    }

    // Load company data if fetchCompanyData is available
    if (fetchCompanyData && companyWebsite) {
      try {
        console.log(`Loading company data for ${companyName} (ID: ${companyId})`);
        await fetchCompanyData(companyWebsite, companyId);
      } catch (error) {
        console.error(`Error loading company data:`, error);
      }
    } else if (fetchCompanyData) {
      // If we don't have the website, try to use the company ID for loading data
      try {
        console.log(`Loading company data with ID only: ${companyId}`);
        await fetchCompanyData(companyId, companyId);
      } catch (error) {
        console.error(`Error loading company data:`, error);
      }
    }
  };

  // Handle contact click from DealView
  const handleContactClick = async (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => {
    console.log("TabManager: handleContactClick invoked", {
      contactId,
      contactName,
      contactEmail,
      linkedinUrl,
    });

    // If we're currently inside a meeting route (but NOT a deal route), update the URL to reflect the nested contact selection
    // while keeping the MeetingDetail UI in place.
    // If we're in a deal route, don't navigate - just open the contact tab within the current context.
    const pathLower = location.pathname.toLowerCase();
    if (pathLower.startsWith('/m/') && !pathLower.startsWith('/d/')) {
      const meetingIdFromPath = location.pathname.split('/')[2];
      if (meetingIdFromPath) {
        navigate(`/m/${meetingIdFromPath}/c/${contactId}`);
      }
    }

    // Create a new tab for the contact
    const contactTabId = `contact-${contactId}`;

    // Check if tab already exists
    const existingTabIndex = tabs.findIndex((tab) => tab.id === contactTabId);

    const linkedinOverrideKey = `contactLinkedinOverride:${contactId}`;
    const storedLinkedinOverride = localStorage.getItem(linkedinOverrideKey) || '';
    const effectiveLinkedinUrl = (linkedinUrl || storedLinkedinOverride || '').trim();

    const tabData = {
      contactId,
      contactName,
      contactEmail,
      linkedinUrl: effectiveLinkedinUrl || undefined
    };

    // Persist contact metadata so the tab title survives a page refresh
    if (contactName) {
      try {
        localStorage.setItem(`contactMeta:${contactId}`, JSON.stringify({
          name: contactName,
          email: contactEmail || '',
          linkedin: effectiveLinkedinUrl || '',
        }));
      } catch { /* ignore storage errors */ }
    }

    if (existingTabIndex === -1) {
      // Create new tab
      const newTab: Tab = {
        id: contactTabId,
        title: contactName || `Contact ${contactId}`,
        type: "contact",
        data: tabData,
        icon: <Building2 size={16} />,
      };
      console.log("from tab manager contact tab: " + newTab.type);

      setTabs((prevTabs) => [...prevTabs, newTab]);
      setActiveTabId(contactTabId);
    } else {
      // Activate existing tab and update its data/title with the latest values
      setTabs((prevTabs) =>
        prevTabs.map((tab) =>
          tab.id === contactTabId
            ? {
              ...tab,
              title: contactName || tab.title,
              data: { ...tab.data, ...tabData }
            }
            : tab
        )
      );
      setActiveTabId(contactTabId);
    }

    if (!fetchContactData) {
      return;
    }

    // Create a Contact object with the available data
    const contactObject: Contact = {
      id: contactId,
      firstName: contactName.split(' ')[0] || '',
      lastName: contactName.split(' ').slice(1).join(' ') || '',
      displayName: contactName || '',
      email: contactEmail || '',
      designation: '',
      linkedin: effectiveLinkedinUrl || '',
      isActive: true,
      userId: '',
      orgId: '',
      createdDate: new Date().toISOString(),
      modifiedDate: new Date().toISOString()
    };

    try {
      console.log("TabManager: Contact object for fetchContactData", contactObject);
      // For new tabs, force a fresh fetch (refreshData=true) so the skeleton stays visible
      // until the 74683A13 API responds — cached data being shown immediately would make
      // the skeleton vanish before the actual enrichment data arrives.
      // For existing tabs that are re-activated, use cached data (refreshData=false) to
      // avoid unnecessary re-fetching of data the user has already seen.
      const isNewTab = existingTabIndex === -1;
      await fetchContactData(contactObject, isNewTab);
    } catch (error) {
      console.error(`Error loading contact data:`, error);
    }
  };

  // Handle org chart click from DealView - open company tab with org chart view
  const handleOrgChartClick = async (companyId: string, companyName: string, companyWebsite?: string) => {
    // Create a new tab for the company with org chart view
    const companyTabId = `company-${companyId}`;

    // Check if tab already exists
    const existingTabIndex = tabs.findIndex((tab) => tab.id === companyTabId);

    if (existingTabIndex === -1) {
      // Create new tab with initialOrgView set to show "my" org chart
      const newTab: Tab = {
        id: companyTabId,
        title: companyName || `Company ${companyId}`,
        type: "company",
        data: { companyId, companyName, companyWebsite, initialOrgView: "my" },
        icon: <Building2 size={16} />,
      };

      setTabs((prevTabs) => [...prevTabs, newTab]);
      setActiveTabId(companyTabId);
    } else {
      // Activate existing tab and update it to show org chart view
      setTabs((prevTabs) =>
        prevTabs.map((tab) =>
          tab.id === companyTabId
            ? { ...tab, data: { ...tab.data, initialOrgView: "my" } }
            : tab
        )
      );
      setActiveTabId(companyTabId);
    }

    // Load company data if fetchCompanyData is available
    if (fetchCompanyData && companyWebsite) {
      try {
        console.log(`Loading company data for org chart: ${companyName} (ID: ${companyId})`);
        await fetchCompanyData(companyWebsite, companyId);
      } catch (error) {
        console.error(`Error loading company data:`, error);
      }
    } else if (fetchCompanyData) {
      try {
        console.log(`Loading company data with ID only for org chart: ${companyId}`);
        await fetchCompanyData(companyId, companyId);
      } catch (error) {
        console.error(`Error loading company data:`, error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Tab bar */}
      {tabs.length > 0 && (
        <TabsContainer
          tabs={tabs}
          activeTabId={activeTabId}
          onTabClick={handleTabClick}
          onTabClose={handleTabClose}
        />
      )}

      {/* Tab content */}
      {activeTabId ? (
        <TabContent
          tab={tabs.find((t) => t.id === activeTabId) || null}
          companyData={
            companyData
              ? {
                ...companyData,
                // Pass through stock graph data without transformation - API already returns correct format
                stockGraphApiResponse: companyData.stockGraphApiResponse,
                // Transform ticker news data to match YahooFinanceNewsData
                tickerNewsResponse: companyData.tickerNewsResponse
                  ? {
                    ...companyData.tickerNewsResponse
                  }
                  : null
              }
              : undefined
          }
          dealData={selectedDeal ? { deal: selectedDeal } : undefined}
          activeCompanyId={activeTabId && tabs.find((t) => t.id === activeTabId)?.type === 'company' ? String(tabs.find((t) => t.id === activeTabId)?.data?.companyId) : undefined}
          activeContactId={activeTabId && tabs.find((t) => t.id === activeTabId)?.type === 'contact' ? String(tabs.find((t) => t.id === activeTabId)?.data?.contactId) : undefined}
          onCompanyClick={handleCompanyClick}
          onContactClick={handleContactClick}
          onMeetingClick={handleMeetingClick}
          onOrgChartClick={handleOrgChartClick}
          onDealHealthClick={handleDealHealthClick}
          contactData={contactData || undefined}
          onToggleMeetingList={onToggleMeetingList}
          isMeetingListCollapsed={isMeetingListCollapsed}
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-6 bg-teams-bg text-teams-foreground-muted">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-sm font-medium mb-2">No tabs open</h3>
          <p className="text-xs">Select a item from the list to get started</p>
        </div>
      )}
    </div>
  );
};

export default TabManager;

