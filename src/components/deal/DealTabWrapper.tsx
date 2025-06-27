import React from 'react';
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, Deal, KeyPersonnelResponse, PeopleYouKnowResponse, Personnel } from '@/types';
import TabManager from '../tabs/TabManager';
import { useNavigate } from 'react-router-dom';
import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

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

interface DealTabWrapperProps {
  selectedDeal?: Deal | null;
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
  fetchCompanyData?: (website: string, company_id: string) => Promise<void>;
}

/**
 * DealTabWrapper is a lightweight component that wraps the TabManager
 * and handles Deal and Company interactions for the tab system.
 */
const DealTabWrapper: React.FC<DealTabWrapperProps> = ({ 
  selectedDeal,
  companyData,
  fetchCompanyData
}) => {
  const navigate = useNavigate();

  const handleDealClick = (deal: Deal) => {
    // Navigate to the deal page
    navigate(`/d/${deal.id}`);
  };

  return (
    <div className="h-full">
      <TabManager
        selectedDeal={selectedDeal}
        companyData={companyData}
        fetchCompanyData={fetchCompanyData}
      />
    </div>
  );
};

export default DealTabWrapper;
