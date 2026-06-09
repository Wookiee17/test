import React from 'react';
import { Company, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, Contact, ContactApiResponse, Deal, KeyPersonnelResponse, LinkedInPostsResponse, PeopleYouKnowResponse, PersonalityInsightsApiResponse, PersonalityInsightsResponse, Personnel } from '@/types';
import TabManager from '../tabs/TabManager';
import { useNavigate } from 'react-router-dom';
import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';
import { LinkedInPost } from '@/types/linkedin';

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

interface CompanyTabWrapperProps {
  selectedCompany?: Company | null;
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
    companyApiResponsePYK: PeopleYouKnowResponse | null;
    selectedItemName: string | null;
    selectedCompanyDomain: string | null;
    selectedCompanyId: string | null;
    currentInterval: Interval;
    onIntervalChange: (interval: Interval) => void;
    onToggleDetails: () => void;
    onAddContact: (contact: Personnel) => Promise<void>;
    isNewCompanyLoading?: boolean;
    onNewCompanyLoadingComplete?: () => void;
    companyApiErrors?: {
      setA: boolean;
      setB: boolean;
      setC: boolean;
      setD: boolean;
      setE: boolean;
      setF: boolean;
      keyPersonnel: boolean;
      peopleYouKnow: boolean;
      pyk: boolean;
    };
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
    onRefreshContact: (refreshData: boolean, updatedContact?: Partial<Contact>) => void;
    onToggleContactList: () => void;
    isContactListCollapsed: boolean;
    showContactDetailsPanel: boolean;
    isLoading: boolean;
  };
}

/**
 * CompanyTabWrapper is a lightweight component that wraps the TabManager
 * and handles Company and Contact interactions for the tab system.
 */
const CompanyTabWrapper: React.FC<CompanyTabWrapperProps> = ({    
  selectedCompany,
  companyData,
  fetchCompanyData,
  fetchContactData,
  contactData,
}) => {
  const navigate = useNavigate();

  const handleCompanyClick = (company: Company) => {
    // Navigate to the company page
    navigate(`/a/${company.id}`);
  };

  // Handle contact click from CompanyView
  const handleContactClick = (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => {
    // Navigate to the contact in the tab system
    console.log(`Opening contact tab for ${contactName} (ID: ${contactId})`);
    // TabManager will handle the actual tab creation and data fetching
  };

  return (
    <div className="h-full w-full overflow-hidden pl-0">
      <TabManager
        selectedDeal={null}
        selectedCompany={selectedCompany}
        companyData={{
          ...companyData,
          isNewCompanyLoading: companyData?.isNewCompanyLoading || false,
          onNewCompanyLoadingComplete: companyData?.onNewCompanyLoadingComplete
        }}
        fetchCompanyData={fetchCompanyData}
        fetchContactData={fetchContactData}
        contactData={contactData}
        onContactClick={handleContactClick}
      />
    </div>
  );
};

export default CompanyTabWrapper;
