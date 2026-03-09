import React from 'react';
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, Contact, ContactApiResponse, KeyPersonnelResponse, MeetingModel, PeopleYouKnowResponse, PersonalityInsightsApiResponse, Personnel } from '@/types';
import TabManager from '../tabs/TabManager';
import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';
import { LinkedInPost } from '@/types/linkedin';

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

interface MeetingTabWrapperProps {
  selectedMeeting?: MeetingModel | null;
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
    onRefreshContact: (refreshData: boolean, updatedContact?: Partial<Contact>) => void;
    onToggleContactList: () => void;
    isContactListCollapsed: boolean;
    showContactDetailsPanel: boolean;
    isLoading: boolean;
  };
  onToggleMeetingList?: () => void;
  isMeetingListCollapsed?: boolean;
}

/**
 * MeetingTabWrapper is a lightweight component that wraps the TabManager
 * and handles Meeting, Company, and Contact interactions for the tab system.
 * When a meeting is selected, it creates a meeting tab. Clicking on companies
 * or contacts within the meeting opens them as additional tabs.
 */
const MeetingTabWrapper: React.FC<MeetingTabWrapperProps> = ({
  selectedMeeting,
  companyData,
  fetchCompanyData,
  fetchContactData,
  contactData,
  onToggleMeetingList,
  isMeetingListCollapsed,
}) => {
  return (
    <div className="h-full flex-1 min-w-0 overflow-hidden pl-0">
      <TabManager
        selectedCompany={null}
        selectedDeal={null}
        selectedMeeting={selectedMeeting}
        companyData={companyData || null}
        fetchCompanyData={fetchCompanyData}
        fetchContactData={fetchContactData}
        contactData={contactData}
        onToggleMeetingList={onToggleMeetingList}
        isMeetingListCollapsed={isMeetingListCollapsed}
      />
    </div>
  );
};

export default MeetingTabWrapper;
