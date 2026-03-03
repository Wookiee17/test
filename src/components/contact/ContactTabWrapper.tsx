import React, { useEffect } from 'react';
import TabManager from '../tabs/TabManager';
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, Contact, ContactApiResponse, KeyPersonnelResponse, PeopleYouKnowResponse, PersonalityInsightsApiResponse, Personnel } from '@/types';
import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';
import { LinkedInPost } from '@/types/linkedin';
import { useNavigate } from 'react-router-dom';

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

interface ContactTabWrapperProps {
    selectedContact?: Contact | null;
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
        isNewCompanyLoading?: boolean;
        onNewCompanyLoadingComplete?: () => void;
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
        contacts?: Contact[];
    };
}

/**
 * ContactTabWrapper wraps TabManager for the Contact view.
 * It ensures that contacts are displayed in a tabbed interface.
 */
const ContactTabWrapper: React.FC<ContactTabWrapperProps> = ({
    selectedContact,
    companyData,
    fetchCompanyData,
    fetchContactData,
    contactData,
}) => {
    const navigate = useNavigate();

    return (
        <div className="h-full w-full overflow-hidden pl-0">
            <TabManager
                selectedCompany={null}
                selectedDeal={null}
                selectedContact={selectedContact}
                companyData={companyData}
                fetchCompanyData={fetchCompanyData}
                fetchContactData={fetchContactData}
                contactData={contactData}
            />
        </div>
    );
};

export default ContactTabWrapper;
