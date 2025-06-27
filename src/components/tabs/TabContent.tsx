import React from 'react';
import { Tab } from './TabsContainer';
import DealView from '../deal/DealView';
import CompanyTabularView from '../company/CompanyTabularView';
import { Deal, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, PeopleYouKnowResponse, Personnel, KeyPersonnelResponse } from '@/types';
import { YahooFinanceNewsData, YahooFinanceStockData } from '@/utils/indexedDB';

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

interface TabContentProps {
  tab: Tab | null;
  companyData?: {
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
  };
  dealData?: {
    deal: Deal | null;
  };
  activeCompanyId?: string;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
}

const TabContent: React.FC<TabContentProps> = ({ tab, companyData, dealData, activeCompanyId, onCompanyClick }) => {
  if (!tab) return null;

  switch (tab.type) {
    case 'deal': {
      const dealId = tab.data?.dealId?.toString();
      if (!dealId) {
        return <div className="p-4">Error: Deal ID is missing</div>;
      }
      return (
        <div className="flex-1 overflow-auto">
          <DealView dealId={dealId} onCompanyClick={onCompanyClick} />
        </div>
      );
    }
    case 'company': {
      if (!companyData) return <div className="p-4">Loading company data...</div>;
      
      // Use the activeCompanyId for this specific tab instead of the global selectedCompanyId
      const companyId = activeCompanyId || tab.data?.companyId?.toString() || companyData.selectedCompanyId;
      
      if (!companyId) return <div className="p-4">Error: Company ID is missing</div>;
      
      return (
        <div className="flex-1 overflow-auto">
          <CompanyTabularView
            companyApiResponse={companyData.companyApiResponse}
            companyApiResponseB={companyData.companyApiResponseB}
            companyApiResponseC={companyData.companyApiResponseC}
            companyApiResponseD={companyData.companyApiResponseD}
            companyApiResponseE={companyData.companyApiResponseE}
            companyApiResponseF={companyData.companyApiResponseF}
            stockGraphApiResponse={companyData.stockGraphApiResponse}
            tickerNewsResponse={companyData.tickerNewsResponse}
            companyApiResponseKeyPersonnel={companyData.companyApiResponseKeyPersonnel}
            companyApiResponsePeopleYouKnow={companyData.companyApiResponsePeopleYouKnow}
            selectedItemName={tab.title || companyData.selectedItemName || ''} 
            selectedCompanyDomain={typeof tab.data?.companyWebsite === 'string' ? tab.data.companyWebsite : companyData.selectedCompanyDomain || null}
            selectedCompanyId={companyId || ''}
            currentInterval={companyData.currentInterval}
            onIntervalChange={companyData.onIntervalChange}
            onToggleDetails={companyData.onToggleDetails}
            onAddContact={companyData.onAddContact}
          />
        </div>
      );
    }
    default:
      return <div className="p-4">Unsupported tab type</div>;
  }
};

export default TabContent;
