import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, FileText } from "lucide-react";
import TabsContainer, { Tab } from "./TabsContainer";
import TabContent from "./TabContent";
import DealList from "../deal/DealList";
import { Deal, Company, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, PeopleYouKnowResponse, Personnel, KeyPersonnelResponse, PersonalityInsightsResponse, LinkedInPostsResponse, ContactApiResponse, Contact, PersonalityInsightsApiResponse } from '@/types';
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
}

interface TabManagerProps {
  selectedCompany: Company | null;
  selectedDeal: Deal | null;
  companyData: CompanyDataType | null;
  onDealClick?: (dealId: string) => void;
  onContactClick?: (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => void;
  fetchCompanyData?: (website: string, company_id: string) => Promise<void>;
  fetchContactData?: (contactData: Contact, refreshData: boolean) => Promise<void>;
  contactData?: ContactDataType | null;
}

/**
 * TabManager component that manages the Chrome-like tab system
 */
const TabManager: React.FC<TabManagerProps> = ({ selectedCompany, selectedDeal, companyData, onDealClick, fetchCompanyData, fetchContactData, contactData }) => {
  const navigate = useNavigate();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Effect to create a tab when a deal is selected
  // Use refs to track previous selections to avoid infinite loops
  const prevDealIdRef = React.useRef<string | null>(null);
  const prevCompanyIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    // Handle deal selection
    if (selectedDeal && selectedDeal.id && prevDealIdRef.current !== selectedDeal.id) {
      prevDealIdRef.current = selectedDeal.id;
      const dealTabId = `deal-${selectedDeal.id}`;

      // Create new tab
      const newTab: Tab = {
        id: dealTabId,
        title: selectedDeal.name || `Deal ${selectedDeal.id}`,
        type: "deal",
        data: { dealId: selectedDeal.id },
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
        data: { companyId: selectedCompany.id, companyName: selectedCompany.name, companyWebsite: selectedCompany.website },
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeal, selectedCompany, companyData]);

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
      const contactObject: Contact = {
        id: contactId,
        firstName: contactName.split(' ')[0] || '',
        lastName: contactName.split(' ').slice(1).join(' ') || '',
        displayName: contactName || '',
        email: contactEmail || '',
        designation: '',
        linkedin: linkedinUrl || '',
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

  // Handle closing a tab
  const handleTabClose = (tabId: string) => {
    const tabIndex = tabs.findIndex((tab) => tab.id === tabId);
    const tab = tabs[tabIndex];

    if (activeTabId === tabId) {
      // Choose a new active tab
      if (tabs.length === 1) {
        setActiveTabId(null);
        if(tab.type === "deal"){
          navigate("/d");
        }
        if(tab.type === "company"){
          navigate("/a");
        }
        return;
      }

      // Choose the tab to the left or right
      const newActiveTabIndex = tabIndex === tabs.length - 1 ? tabIndex - 1 : tabIndex;
      const newActiveTab = tabs[newActiveTabIndex];
      setActiveTabId(newActiveTab.id);

      if (newActiveTab.type === "deal") {
        navigate(`/d/${newActiveTab.data.dealId}`);
      }
      if (newActiveTab.type === "company") {
        navigate(`/a/${newActiveTab.data.companyId}`);
      }
      // We no longer navigate for company tabs, content will load in the tab
    }

    // Remove the tab
    setTabs((prevTabs) => prevTabs.filter((t) => t.id !== tabId));
  };

  // Handle company click from DealView
  const handleCompanyClick = async (companyId: string, companyName: string, companyWebsite?: string) => {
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
  const handleContactClick = async (contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string) => {
    // Create a new tab for the contact
    const contactTabId = `contact-${contactId}`;

    // Check if tab already exists
    const existingTabIndex = tabs.findIndex((tab) => tab.id === contactTabId);

    if (existingTabIndex === -1) {
      // Create new tab
      const newTab: Tab = {
        id: contactTabId,
        title: contactName || `Contact ${contactId}`,
        type: "contact",
        data: { contactId, contactName, contactEmail, linkedinUrl },
        icon: <Building2 size={16} />,
      };
      console.log("from tab manager contact tab: " + newTab.type);

      setTabs((prevTabs) => [...prevTabs, newTab]);
      setActiveTabId(contactTabId);
    } else {
      // Activate existing tab
      setActiveTabId(contactTabId);
    }

    // Load contact data if fetchContactData is available
    if (fetchContactData) {
      try {
        console.log(`Loading contact data for ${contactName} (ID: ${contactId})`);
        // Create a Contact object with the available data
        const contactObject: Contact = {
          id: contactId,
          // Split contact name into first and last name if possible
          firstName: contactName.split(' ')[0] || '',
          lastName: contactName.split(' ').slice(1).join(' ') || '',
          displayName: contactName,
          email: contactEmail || '',
          designation: '',
          linkedin: linkedinUrl || '',
          isActive: true,
          userId: '',
          orgId: '',
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString()
        };
        console.log("from tab manager contact object: " + contactObject);
        await fetchContactData(contactObject, false); // Pass true to refresh the data
      } catch (error) {
        console.error(`Error loading contact data:`, error);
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
                  // Transform stock graph data to match YahooFinanceStockData
                  stockGraphApiResponse: companyData.stockGraphApiResponse
                    ? {
                      success: true,
                      status_code: 200,
                      message: "Success",
                      data: {
                        meta: {
                          processedTime: new Date().toISOString(),
                          currency: "USD",
                          symbol: companyData.selectedItemName || "UNKNOWN",
                          exchangeName: "N/A",
                          fullExchangeName: "N/A",
                          instrumentType: "EQUITY",
                          firstTradeDate: 0,
                          regularMarketTime: Date.now() / 1000,
                          hasPrePostMarketData: false,
                          gmtoffset: 0,
                          timezone: "UTC",
                          exchangeTimezoneName: "UTC",
                          regularMarketPrice: 0,
                          regularMarketDayHigh: 0,
                          regularMarketDayLow: 0,
                          fiftyTwoWeekHigh: 0,
                          fiftyTwoWeekLow: 0,
                          regularMarketVolume: 0,
                          longName:
                            companyData.selectedItemName || "Unknown Company",
                          shortName: companyData.selectedItemName || "UNKNOWN",
                          chartPreviousClose: 0,
                          previousClose: 0,
                          scale: 1,
                          priceHint: 2,
                          dataGranularity: "1d",
                          range: "",
                          version: "1.0",
                          status: 200,
                          copywrite: "Yahoo Finance",
                        },
                        body: companyData.stockGraphApiResponse?.data?.body || {}
                      }
                      } as const
                    : null,
                  // Transform ticker news data to match YahooFinanceNewsData
                  tickerNewsResponse: companyData.tickerNewsResponse
                    ? {
                        ...companyData.tickerNewsResponse
                      }
                    : null
                }
              : undefined
          }
          activeCompanyId={activeTabId && tabs.find((t) => t.id === activeTabId)?.type === 'company' ? String(tabs.find((t) => t.id === activeTabId)?.data?.companyId) : undefined}
          activeContactId={activeTabId && tabs.find((t) => t.id === activeTabId)?.type === 'contact' ? String(tabs.find((t) => t.id === activeTabId)?.data?.contactId) : undefined}
          onCompanyClick={handleCompanyClick}
          onContactClick={handleContactClick}
          contactData={contactData}
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-6 bg-teams-bg text-teams-foreground-muted">
          <div className="text-6xl mb-4">📑</div>
          <h3 className="text-xl font-medium mb-2">No tabs open</h3>
          <p>Select a item from the list to get started</p>
        </div>
      )}
    </div>
  );
};

export default TabManager;
