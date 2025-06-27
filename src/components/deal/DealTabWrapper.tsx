import React from 'react';
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, Contact, ContactApiResponse, Deal, KeyPersonnelResponse, LinkedInPostsResponse, PeopleYouKnowResponse, PersonalityInsightsApiResponse, PersonalityInsightsResponse, Personnel } from '@/types';
import TabManager from '../tabs/TabManager';
import { useNavigate } from 'react-router-dom';
import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';
import { LinkedInPost } from '@/types/linkedin';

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
  fetchContactData?: (contactData: Contact, refreshData: boolean) => Promise<void>;
  contactData?: {
    onToggleDetails: () => void;
    selectedItemName: string | null;
    contactData: ContactApiResponse | null;
    contactApiResponseKeyPersonnel: KeyPersonnelResponse | null;
    personalityInsightsData: PersonalityInsightsApiResponse | null;
    linkedInPostsData: LinkedInPost[] | null;
    onAddContact: (contact: Personnel) => Promise<void>;
    onRefreshContact: (refreshData: boolean) => void;
    onToggleContactList: () => void;
    isContactListCollapsed: boolean;
    showContactDetailsPanel: boolean;
    isLoading: boolean;
  };
}

/**
 * DealTabWrapper is a lightweight component that wraps the TabManager
 * and handles Deal and Company interactions for the tab system.
 */
const DealTabWrapper: React.FC<DealTabWrapperProps> = ({    
  selectedDeal,
  companyData,
  fetchCompanyData,
  fetchContactData,
  contactData,
}) => {
  const navigate = useNavigate();

  const handleDealClick = (deal: Deal) => {
    // Navigate to the deal page
    navigate(`/d/${deal.id}`);
  };

  return (
    <div className="h-full pl-5">
      <TabManager
        selectedDeal={selectedDeal}
        companyData={companyData}
        fetchCompanyData={fetchCompanyData}
        fetchContactData={fetchContactData}
        contactData={contactData}
      />
    </div>
  );
};

export default DealTabWrapper;
