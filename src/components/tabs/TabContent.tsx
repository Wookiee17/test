import React from 'react';
import type { Tab } from './TabsContainer';
import DealView from '../deal/DealView';
import DealHealthTab from '../deal-health/DealHealthTab';
import CompanyTabularView from '../company/CompanyTabularView';
import { Deal, CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, PeopleYouKnowResponse, Personnel, KeyPersonnelResponse, ContactApiResponse, PersonalityInsightsApiResponse, Contact } from '@/types';
import { YahooFinanceNewsData, YahooFinanceStockData } from '@/utils/indexedDB';
import ContactTabularView from '../contact/ContactTabularView';
import { LinkedInPost } from '@/types/linkedin';
import { MeetingDetail } from '../meetings/MeetingDetail';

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
  };
  dealData?: {
    deal: Deal | null;
  };
  deletedDealId?: string | null;
  activeCompanyId?: string;
  activeContactId?: string;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  onContactClick?: (contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string) => void;
  onMeetingClick?: (meeting: {
    id: string;
    subject?: string;
    start?: string;
    end?: string;
    location?: string;
    description?: string;
  }) => void;
  onOrgChartClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  onDealClick?: (dealId: string, dealName?: string) => void;
  onDealHealthClick?: (dealId: string) => void;
  onShowSampleDealHealth?: (dealId: string) => void;
  contactData?: {
    contactData: ContactApiResponse | null;
    contactApiResponseKeyPersonnel: KeyPersonnelResponse | null;
    personalityInsightsData: PersonalityInsightsApiResponse | null;
    linkedInPostsData: LinkedInPost[] | null;
    selectedItemName: string | null;
    onToggleDetails: () => void;
    onAddContact: (contact: Personnel) => Promise<void>;
    onRefreshContact: (refreshData: boolean, updatedContact?: Partial<Contact>) => void;
    onToggleContactList: () => void;
    isContactListCollapsed: boolean;
    showContactDetailsPanel: boolean;
    isLoading: boolean;
    showOnlyPersonalIntelligence?: boolean;
    contacts?: Contact[];
    isContactEnriched?: boolean;
    phone?: string;
  };
  onToggleMeetingList?: () => void;
  isMeetingListCollapsed?: boolean;
  onTabTitleUpdate?: (tabId: string, title: string) => void;
}

const TabContent: React.FC<TabContentProps> = ({ tab, companyData, dealData, deletedDealId, activeCompanyId, activeContactId, contactData, onCompanyClick, onDealClick, onContactClick, onMeetingClick, onOrgChartClick, onDealHealthClick, onShowSampleDealHealth, onToggleMeetingList, isMeetingListCollapsed, onTabTitleUpdate }) => {
  if (!tab) return null;

  switch (tab.type) {
    case 'deal': {
      const dealId = tab.data?.dealId?.toString() || dealData?.deal?.id;
      if (!dealId) {
        return <div className="p-4">Error: Deal ID is missing</div>;
      }
      return (
        <div className="flex-1 overflow-auto min-w-0">
          <DealView
            deal={dealData?.deal || null}
            dealId={dealId}
            isDeleted={!!deletedDealId && deletedDealId === dealId}
            onCompanyClick={onCompanyClick}
            onContactClick={onContactClick}
            onMeetingClick={onMeetingClick}
            onOrgChartClick={onOrgChartClick}
            onDealHealthClick={onDealHealthClick}
            onShowSampleDealHealth={onShowSampleDealHealth}
          />
        </div>
      );
    }
    case 'dealHealth': {
      const dealId = tab.data?.dealId?.toString() || dealData?.deal?.id;
      if (!dealId) {
        return <div className="p-4">Error: Deal ID is missing</div>;
      }

      return (
        <div className="flex-1 overflow-auto min-w-0">
          <DealHealthTab dealId={dealId} showSampleData={!!tab.data?.showSampleData} />
        </div>
      );
    }
    case 'company': {
      if (!companyData) return <div className="p-4">Loading company data...</div>;

      // Use the activeCompanyId for this specific tab instead of the global selectedCompanyId
      const companyId = activeCompanyId || tab.data?.companyId?.toString() || companyData.selectedCompanyId;

      if (!companyId) return <div className="p-4">Error: Company ID is missing</div>;

      // Get initialOrgView from tab data if present
      const initialOrgView = tab.data?.initialOrgView as "default" | "my" | "buying" | undefined;

      return (
        <div className="flex-1 overflow-auto min-w-0">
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
            companyApiResponsePYK={companyData.companyApiResponsePYK}
            selectedItemName={tab.title || companyData.selectedItemName || ''}
            selectedCompanyDomain={typeof tab.data?.companyWebsite === 'string' ? tab.data.companyWebsite : companyData.selectedCompanyDomain || null}
            selectedCompanyId={companyId || ''}
            currentInterval={companyData.currentInterval}
            onIntervalChange={companyData.onIntervalChange}
            onToggleDetails={companyData.onToggleDetails}
            onAddContact={companyData.onAddContact}
            onContactClick2={onContactClick}
            onPersonClick={onContactClick}
            isNewCompanyLoading={companyData.isNewCompanyLoading || false}
            onNewCompanyLoadingComplete={companyData.onNewCompanyLoadingComplete}
            initialOrgView={initialOrgView}
            onMeetingClick={onMeetingClick}
            companyApiErrors={companyData.companyApiErrors}
            crmRedirectUrl={typeof tab.data?.crmRedirectUrl === 'string' ? tab.data.crmRedirectUrl : undefined}
            providerId={typeof tab.data?.providerId === 'string' ? tab.data.providerId : undefined}
          />
        </div>
      );
    }
    case 'contact': {
      if (!contactData) return <div className="p-4">Loading contact data...</div>;

      // Use the activeContactId for this specific tab instead of the global selectedContactId
      const contactId = activeContactId || tab.data?.contactId?.toString() || activeContactId;

      if (!contactId) return <div className="p-4">Error: Contact ID is missing</div>;

      return (
        <div className="flex-1 flex flex-col overflow-hidden min-h-0 min-w-0">
          <ContactTabularView
            contactData={contactData.contactData}
            contactApiResponseKeyPersonnel={contactData.contactApiResponseKeyPersonnel}
            personalityInsightsData={contactData.personalityInsightsData}
            linkedInPostsData={contactData.linkedInPostsData || undefined}
            // Prefer Dashboard's selectedItemName (kept in sync with the enrichment API) over
            // tab.title — tab.title is seeded with the "Contact <uuid>" fallback when a contact
            // is opened by id only, and would otherwise win the `||` and freeze the header.
            selectedItemName={
              (contactData.selectedItemName &&
                !/^Contact\s+[0-9a-f-]{8,}$/i.test(contactData.selectedItemName))
                ? contactData.selectedItemName
                : (tab.title || contactData.selectedItemName || '')
            }
            onToggleDetails={contactData.onToggleDetails}
            onAddContact={contactData.onAddContact}
            onRefreshContact={contactData.onRefreshContact}
            onToggleContactList={contactData.onToggleContactList}
            isContactListCollapsed={contactData.isContactListCollapsed}
            showContactDetailsPanel={contactData.showContactDetailsPanel}
            isLoading={contactData.isLoading}
            showOnlyPersonalIntelligence={contactData.showOnlyPersonalIntelligence}
            isContactEnriched={contactData.isContactEnriched}
            selectedContactId={contactId}
            email={typeof tab.data?.contactEmail === 'string' ? tab.data.contactEmail : ''}
            phone={contactData.phone || ''}
            linkedinFromList={typeof tab.data?.linkedinUrl === 'string' ? tab.data.linkedinUrl : ''}
            onCompanyClick={onCompanyClick}
            onDealClick={onDealClick}
            onMeetingClick={onMeetingClick}
            contacts={contactData.contacts}
            crmRedirectUrl={typeof tab.data?.crmRedirectUrl === 'string' ? tab.data.crmRedirectUrl : undefined}
            providerId={typeof tab.data?.providerId === 'string' ? tab.data.providerId : undefined}
            designation={typeof tab.data?.designation === 'string' ? tab.data.designation : ''}
          />
        </div>
      );
    }
    case 'meeting': {
      const meetingId = tab.data?.meetingId as string | undefined;

      if (!meetingId) {
        return <div className="p-4">Error: Meeting ID is missing</div>;
      }

      return (
        <div className="flex-1 overflow-auto min-w-0">
          <MeetingDetail
            selectedMeeting={undefined}
            onToggleDetails={() => { }}
            playbooks={[]}
            setSelectedSecondaryItem={() => { }}
            onToggleMeetingList={onToggleMeetingList}
            isMeetingListCollapsed={isMeetingListCollapsed}
            isPlaybooksLoading={false}
            meetingIdOverride={meetingId}
            onCompanyClick={onCompanyClick}
            onContactClick={onContactClick}
            onSubjectResolved={onTabTitleUpdate && tab ? (subject) => onTabTitleUpdate(tab.id, subject) : undefined}
          />
        </div>
      );
    }
    default:
      return <div className="p-4">Unsupported tab type</div>;
  }
};

export default TabContent;
