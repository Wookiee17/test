import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, FileText } from "lucide-react";
import TabsContainer, { Tab } from "./TabsContainer";
import TabContent from "./TabContent";
import DealList from "../deal/DealList";
import { Deal, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, PeopleYouKnowResponse, Personnel, KeyPersonnelResponse } from '@/types';
import { YahooFinanceNewsData, YahooFinanceStockData } from '@/utils/indexedDB';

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
}

interface TabManagerProps {
  selectedDeal: Deal | null;
  companyData: CompanyDataType | null;
  onDealClick?: (dealId: string) => void;
  fetchCompanyData?: (website: string, company_id: string) => Promise<void>;
}

/**
 * TabManager component that manages the Chrome-like tab system
 */
const TabManager: React.FC<TabManagerProps> = ({ selectedDeal, companyData, onDealClick, fetchCompanyData }) => {
  const navigate = useNavigate();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Effect to create a tab when a deal is selected
  useEffect(() => {
    if (selectedDeal && selectedDeal.id) {
      const dealTabId = `deal-${selectedDeal.id}`;

      // Check if tab already exists
      const existingTabIndex = tabs.findIndex((tab) => tab.id === dealTabId);

      if (existingTabIndex === -1) {
        // Create new tab
        const newTab: Tab = {
          id: dealTabId,
          title: selectedDeal.name || `Deal ${selectedDeal.id}`,
          type: "deal",
          data: { dealId: selectedDeal.id },
          icon: <FileText size={16} />,
        };

        setTabs((prevTabs) => [...prevTabs, newTab]);
        setActiveTabId(dealTabId);
      } else {
        // Activate existing tab
        setActiveTabId(dealTabId);
      }
    }
  }, [selectedDeal]);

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
    // We no longer navigate for company tabs, content will load in the tab
  };

  // Handle closing a tab
  const handleTabClose = (tabId: string) => {
    const tabIndex = tabs.findIndex((tab) => tab.id === tabId);
    const tab = tabs[tabIndex];

    if (activeTabId === tabId) {
      // Choose a new active tab
      if (tabs.length === 1) {
        setActiveTabId(null);
        navigate("/d");
        return;
      }

      // Choose the tab to the left or right
      const newActiveTabIndex = tabIndex === tabs.length - 1 ? tabIndex - 1 : tabIndex;
      const newActiveTab = tabs[newActiveTabIndex];
      setActiveTabId(newActiveTab.id);

      if (newActiveTab.type === "deal") {
        navigate(`/d/${newActiveTab.data.dealId}`);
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

  return (
    <div className="flex flex-col h-full">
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
                        body: companyData.stockGraphApiResponse.body || {}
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
          onCompanyClick={handleCompanyClick}
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-6 bg-teams-bg text-teams-foreground-muted">
          <div className="text-6xl mb-4">📑</div>
          <h3 className="text-xl font-medium mb-2">No tabs open</h3>
          <p>Select a deal from the list to get started</p>
        </div>
      )}
    </div>
  );
};

export default TabManager;
