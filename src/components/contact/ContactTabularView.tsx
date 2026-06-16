import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { SyncLoader } from "react-spinners";
import Masonry from "react-masonry-css";
import { X, User2, ChevronsUpDown, Check, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getContact,
  getContactApiCache,
  clearExpiredContactApiCache,
  deleteContactCardCache,
} from "@/utils/indexedDB";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Import components and types
import {
  Contact,
  ContactStage,
  ContactApiResponse,
  ContactData,
  KeyPersonnelResponse,
  PersonalityInsightsApiResponse,
  Personnel,
} from "@/types";
import { LinkedInPost } from "@/types/linkedin";
import ContactHeader from "./ContactHeader";
import ContactBasicInfoCard from "./cards/ContactBasicInfoCard";
import ContactStageControl from "./ContactStageControl";
import ContactInfoCard from "./cards/ContactInfoCard";
import ContactWorkCard from "./cards/ContactWorkCard";
import ContactDealsCard from "./cards/ContactDealsCard";
import ContactCompaniesCard from "./cards/ContactCompaniesCard";
import ContactEducationCard from "./cards/ContactEducationCard";
import ContactLanguagesCard from "./cards/ContactLanguagesCard";
import ContactLocationsCard from "./cards/ContactLocationsCard";
import ContactPersonalityCard from "./cards/ContactPersonalityCard";
import ContactCommunicationCard from "./cards/ContactCommunicationCard";
import ContactWhatToSayCard from "./cards/ContactWhatToSayCard";
import ContactWhatNotToSayCard from "./cards/ContactWhatNotToSayCard";
import ContactInterestsCard from "./cards/ContactInterestsCard";
import ContactFollowUpActionsCard from "./cards/ContactFollowUpActionsCard";
import EmailPersonalizationCard from "./cards/EmailPersonalizationCard";
import ContactEventsCard from "./cards/ContactEventsCard";
import ContactTimelineFeed from "./cards/ContactTimelineFeed";
import ContactEmailsCard from "./cards/ContactEmailsCard";
import ContactPastMeetingsCard from "./cards/ContactPastMeetingsCard";
import { buildContactEmailList } from "./utils/contactEmailUtils";
import KeyPersonnelCard from "../cards/KeyPersonnelCard";
import LinkedInPostsCard from "./cards/LinkedInPostsCard";
import { AskViviContact } from "../askVivi/AskViviContact";
import {
  API_BASE_URL,
  EditContact,
  GoLang_API_BASE_URL,
  GoLang_Company_Url,
  Person_enrichment_GoLang_API_BASE_URL,
  cn,
  getAppVersionParam,
} from "@/lib/utils";
import ContactInsideNineToFiveCard from "./cards/ContactInsideNineToFiveCard";
import ContactOffTheClockCard from "./cards/ContactOffTheClockCard";
import ContactIcebreakersCard from "./cards/ContactIcebreakersCard";
import ContactDMsCard from "./cards/ContactDMsCard";
import DynamicEmailCard from "./cards/DynamicEmailCard";
import WrongProfileCard from "./cards/WrongProfileCard";
import ContactCardSkeleton, {
  PersonalIntelligenceSkeletons,
  BehavioralIntelligenceSkeletons,
  ProspectingIntelligenceSkeletons,
} from "./skeletons/ContactCardSkeleton";

// Import loading management
import { useCardLoading } from "./hooks/useCardLoading";
import { DynamicSkeleton } from "./skeletons/DynamicSkeleton";
import { CardErrorFallback } from "./cards/CardErrorFallback";
import { CardConfig, GlobalStatus } from "@/types/loading";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
// Card interfaces for the API response
interface CardFeature {
  id: string;
  name: string;
  moduleId: string;
  description: string;
  first: boolean;
  second: boolean;
  third: boolean;
  fourth: boolean;
  isAdmin: boolean;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
  showSequence: number;
  hasSecondaryView: boolean;
  orgId: string;
}

interface CardCustomer {
  id: string;
  orgId: string;
  name: string;
  email: string;
  domain: string;
  phone: string;
  isPaid: boolean;
  isTrial: boolean | null;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
}

interface Card {
  id: string;
  name: string;
  description: string;
  featureId: string;
  feature: CardFeature;
  showCounter: boolean;
  showMore: boolean;
  hasActions: boolean;
  showHeader: boolean;
  showFooter: boolean;
  isActive: boolean;
  showSequence: number;
  createdDate: string;
  modifiedDate: string;
  customerId: string;
  customer: CardCustomer;
  orgId: string;
}

// Define tab categories - fully dynamic from API
type TabCategory = string;

// Map tab categories to URL paths
const tabToUrlMap: Record<string, string> = {
  "personal intelligence": "personal-intelligence",
  "behavioral intelligence": "behavioral-intelligence",
  "prospecting intelligence": "prospecting-intelligence",
  "ask vivi": "ask-vivi",
};

// Map URL paths to tab categories
const urlToTabMap: Record<string, string> = {
  "personal-intelligence": "personal intelligence",
  "behavioral-intelligence": "behavioral intelligence",
  "prospecting-intelligence": "prospecting intelligence",
  "ask-vivi": "ask vivi",
};

interface ContactTabularViewProps {
  onToggleDetails: () => void;
  selectedItemName: string | null;
  contactData?: ContactApiResponse;
  contactApiResponseKeyPersonnel?: KeyPersonnelResponse;
  personalityInsightsData?: PersonalityInsightsApiResponse;
  linkedInPostsData?: LinkedInPost[];
  onAddContact?: (person: Personnel) => Promise<void>;
  onRefreshContact?: (
    refreshData: boolean,
    updatedContact?: Partial<Contact>
  ) => void;
  onUpdateContactInList?: (updatedContact: Partial<Contact>) => void; // Callback to update contact in the contacts list
  onToggleContactList?: () => void;
  isContactListCollapsed?: boolean;
  showContactDetailsPanel?: boolean;
  isLoading?: boolean; // External loading state from parent component
  email?: string; // Email passed from parent component
  phone?: string; // Phone passed from parent component
  selectedContactId?: string;
  linkedinFromList?: string; // LinkedIn URL coming from ContactListSimple when full contact data is not loaded
  showOnlyPersonalIntelligence?: boolean; // When true, only show Personal Intelligence tab (G010 error case)
  isContactEnriched?: boolean; // When true, contact is being enriched — show loading banner
  companyDomain?: string; // Domain for org chart API
  companyId?: string; // Company ID for org chart API
  designation?: string; // Designation from D19EDEBA API for org chart
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void; // Callback to open company in tab
  onDealClick?: (dealId: string, dealName?: string) => void; // Callback to open deal in same-page tabular view
  onMeetingClick?: (meeting: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void;
  contacts?: Contact[]; // Contacts list from parent for interaction history data
  crmRedirectUrl?: string;
  providerId?: string;
}

const INTERACTION_HISTORY_CHANNELS: Array<keyof NonNullable<Contact['lastActivityTime']>> = [
  'email',
  'dm',
  'voiceNote',
  'videoNote',
  'call',
  'meeting',
  'note',
  'task',
];

const ENRICHMENT_LOADING_MESSAGES = [
  "Gathering contact information...",
  "Compiling detailed insights...",
  "Almost there, finalizing details...",
  "Completing your request...",
];

export default function ContactTabularView({
  onToggleDetails,
  selectedItemName,
  contactData,
  personalityInsightsData,
  linkedInPostsData,
  contactApiResponseKeyPersonnel,
  onAddContact,
  onRefreshContact,
  onUpdateContactInList,
  onToggleContactList,
  isContactListCollapsed,
  showContactDetailsPanel,
  isLoading: externalLoading = false,
  email = "",
  phone = "",
  selectedContactId = "",
  linkedinFromList = "",
  showOnlyPersonalIntelligence = false,
  isContactEnriched = false,
  companyDomain = "",
  companyId = "",
  designation = "",
  onCompanyClick,
  onDealClick,
  onMeetingClick,
  contacts = [],
  crmRedirectUrl,
  providerId,
}: ContactTabularViewProps) {

  // Full set of the contact's email addresses (primary first, deduped) so the
  // email + past-meeting cards query every address, not just the primary one.
  const contactEmailList = useMemo(
    () => buildContactEmailList(contactData?.data, email).all,
    [contactData?.data?.email, contactData?.data?.email_ids, email]
  );

  // SAL-597: the contact's persisted stage is read from the detail API (0116A665, below).
  const stageContactId = selectedContactId || contactData?.data?.id;
  const [contactStageData, setContactStageData] = useState<{ stage?: ContactStage; manualOverride?: boolean } | null>(null);
  const refetchContactDetailRef = useRef<() => void>(() => {});
  const stageContact = React.useMemo<Contact | undefined>(() => {
    if (!stageContactId) return undefined;
    const base =
      contacts.find((c) => c.id === stageContactId) ??
      ({
        id: stageContactId,
        firstName: "",
        lastName: "",
        displayName: selectedItemName || "",
        email: "",
        designation: "",
        linkedin: "",
        isActive: true,
        userId: "",
        orgId: "",
        createdDate: "",
        modifiedDate: "",
      } as Contact);
    // Overlay the stage sourced from the detail API when available.
    return contactStageData
      ? {
          ...base,
          stage: contactStageData.stage ?? base.stage,
          manualOverride: contactStageData.manualOverride ?? base.manualOverride,
        }
      : base;
  }, [contacts, stageContactId, selectedItemName, contactStageData]);

  const handleStageChanged = React.useCallback(
    (updated: Contact) => {
      onUpdateContactInList?.(updated);
    },
    [onUpdateContactInList]
  );
  const stageControl = stageContact ? (
    <ContactStageControl
      contact={stageContact}
      onStageChanged={handleStageChanged}
      onSaved={() => refetchContactDetailRef.current?.()}
      onInteractionLogged={() => {
        refetchContactDetailRef.current?.();
        onRefreshContact?.(true);
      }}
      size="md"
    />
  ) : null;

  // Reset failed state when contact changes, but restore tab from URL if present
  useEffect(() => {
    setApisHaveFailed(false);
    setWaitForEnrichmentApi(false);
    setIsEnrichmentLoading(false);
    setIsContactLongLoading(false);
    // Read active tab from current URL path (window.location avoids TDZ from hooks declared later)
    const segments = window.location.pathname.split("/");
    const lastSegment = segments[segments.length - 1];
    const urlTab: TabCategory | null =
      lastSegment !== "ask-vivi" && urlToTabMap[lastSegment]
        ? urlToTabMap[lastSegment]
        : null;
    setActiveTab(urlTab || "");
    setIsFirstLoad(!urlTab);
  }, [selectedContactId]);

  // Fetch contact data from indexedDB when selectedContactId changes
  useEffect(() => {
    const fetchContactFromIndexedDB = async () => {
      if (selectedContactId) {
        try {
          const contact = await getContact(selectedContactId);
          setIndexedDBContact(contact || null);
          console.log('Fetched contact from indexedDB:', contact);
        } catch (error) {
          console.error('Error fetching contact from indexedDB:', error);
          setIndexedDBContact(null);
        }
      } else {
        setIndexedDBContact(null);
      }
    };

    fetchContactFromIndexedDB();
  }, [selectedContactId]);

  // Track if personality API is actively loading (not just missing)
  const [isPersonalityLoading, setIsPersonalityLoading] = useState(false);
  // Track if enrichment APIs are actively loading
  const [isEnrichmentLoading, setIsEnrichmentLoading] = useState(false);
  // Track if we're waiting for 74683A13 response after B49DF23F failure (B49DF23F is now commented out)
  const [waitForEnrichmentApi, setWaitForEnrichmentApi] = useState(false);
  // True when a new contact ID has been detected but contact data has not yet arrived.
  // Declared here (before showEnrichmentBanner) so it's available for the banner calculation.
  const [isNewContactLoading, setIsNewContactLoading] = useState(false);
  // Store contact data fetched from indexedDB
  const [indexedDBContact, setIndexedDBContact] = useState<Contact | null>(null);
  // Track if APIs have failed (to stop showing skeletons)
  const [apisHaveFailed, setApisHaveFailed] = useState(false);
  // Track long loading for enrichment banner (shows secondary message after 3 seconds)
  const [isContactLongLoading, setIsContactLongLoading] = useState(false);
  // Cycling dynamic messages for enrichment banner
  const [enrichmentMessageIndex, setEnrichmentMessageIndex] = useState(0);

  // Show the loading banner while any enrichment/personality API is running, not only
  // when the contact explicitly needs enrichment. isEnrichmentLoading = 391ECA2F is running;
  // waitForEnrichmentApi = contact data loaded but personality/key-personnel not yet arrived.
  // isNewContactLoading = true from the first render of a new contact (covers the skeleton phase).
  const showEnrichmentBanner = isContactEnriched || isNewContactLoading || isEnrichmentLoading || waitForEnrichmentApi;

  console.log("[EnrichmentBanner] isContactEnriched:", isContactEnriched, "isNewContactLoading:", isNewContactLoading, "isEnrichmentLoading:", isEnrichmentLoading, "waitForEnrichmentApi:", waitForEnrichmentApi, "showEnrichmentBanner:", showEnrichmentBanner);
  useEffect(() => {
    if (showEnrichmentBanner) {
      const timer = setTimeout(() => {
        setIsContactLongLoading(true);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setIsContactLongLoading(false);
    }
  }, [showEnrichmentBanner]);

  // Cycle through loading messages every 2 seconds when banner is visible
  useEffect(() => {
    if (!showEnrichmentBanner) {
      setEnrichmentMessageIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setEnrichmentMessageIndex((prev) => (prev + 1) % ENRICHMENT_LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [showEnrichmentBanner]);
  // CRM Auto Sync setting — controls the `new` param in 74683A13 API
  const crmAutoSyncRef = useRef<boolean>(false);

  useEffect(() => {
    const fetchCrmAutoSync = async () => {
      try {
        const authToken = localStorage.getItem('authToken');
        const response = await fetch(
          `${API_BASE_URL}/2E552B02?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5`,
          {
            method: 'GET',
            headers: {
              'authToken': authToken || '',
              'Content-Type': 'application/json',
            },
          }
        );
        if (response.ok) {
          const data = await response.json();
          const value = data === true || data === 'true' || data === 1 || data === '1' || data?.value === true || data?.value === 'true' || data?.settingValue === true || data?.settingValue === 'true';
          crmAutoSyncRef.current = value;
        }
      } catch (err) {
        console.error('Error fetching CRM Auto Sync setting:', err);
      }
    };
    fetchCrmAutoSync();
  }, []);
  const navigate = useNavigate();
  const location = useLocation();
  const { tabPath } = useParams<{ tabPath?: string }>();

  type CurrentWorkWithCompany = {
    company?: {
      domain?: string | null;
    } | null;
    domain?: string | null;
    title?: string | null;
  };

  const extractCompanyDomain = useCallback((): string => {
    const currentWork = (contactData?.data?.current_work as unknown as CurrentWorkWithCompany | null) || null;
    if (companyDomain) return companyDomain;
    // If email is present in the listing, use its domain first (before work experience)
    const contactEmail = email || contactData?.data?.email || '';
    if (contactEmail.includes('@')) {
      const emailDomain = contactEmail.split('@')[1] || '';
      const genericDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
      if (emailDomain && !genericDomains.includes(emailDomain.toLowerCase())) {
        return emailDomain;
      }
    }
    if (currentWork?.domain) return currentWork.domain;
    if (currentWork?.company?.domain) return currentWork.company.domain;
    // Prefer current work_list entries (to is blank) with a domain, then any entry with a domain
    const workList = contactData?.data?.work_list;
    const currentJobDomain = workList?.find((w) => (!w.to || !w.to.trim()) && w.domain?.trim())?.domain?.trim();
    if (currentJobDomain) return currentJobDomain;
    const workListDomain = workList?.find((w) => w.domain?.trim())?.domain?.trim();
    return workListDomain || "";
  }, [companyDomain, email, contactData?.data?.email, contactData?.data?.current_work, contactData?.data?.work_list]);

  // Use a ref to store the last successfully used contact ID and domain to prevent multiple calls
  // for the same contact before data is fully loaded
  const lastFetchedOrgChartContactRef = useRef<{ id: string; domain: string } | null>(null);

  const [isAddToOrgChartDisabled, setIsAddToOrgChartDisabled] = useState(false);
  const [isFetchingCompanyInfo, setIsFetchingCompanyInfo] = useState(false);
  const [fetchedCompanyInfo, setFetchedCompanyInfo] = useState<{
    companyId: string;
    companyName: string;
    companyDomain: string;
  } | null>(null);

  // Fetch company information from the new API endpoint
  useEffect(() => {
    let active = true;
    setIsFetchingCompanyInfo(true);
    const currentDomain = extractCompanyDomain();

    const fetchCompanyInfo = async () => {
      try {
      if (!selectedContactId) {
        setIsAddToOrgChartDisabled(true);
        return;
      }

      // Check if we have a domain available - if so, enable the button even without email
      if (currentDomain) {
        setFetchedCompanyInfo({
          companyId: '',
          companyName: '',
          companyDomain: currentDomain,
        });
        setIsAddToOrgChartDisabled(false);
        return;
      }

      // Only use the linkedin URL from the current job (is_current=true or to is blank)
      const workLinkedin = contactData?.data?.work_list?.find(
        (w) =>
          (w.is_current || !w.to?.trim()) &&
          w.linkedin?.trim() &&
          w.linkedin.trim() !== 'https://www.linkedin.com/company/'
      )?.linkedin?.trim() ?? '';

      // Prevent duplicate fetching for the same contact/domain/workLinkedin combination
      if (
        lastFetchedOrgChartContactRef.current?.id === selectedContactId &&
        lastFetchedOrgChartContactRef.current?.domain === (currentDomain + workLinkedin)
      ) {
        return;
      }

      lastFetchedOrgChartContactRef.current = { id: selectedContactId, domain: currentDomain + workLinkedin };

      // If we have a current-job LinkedIn URL, resolve domain directly via 0F3A1C2D
      // (skips 7B2F4C19 which requires an email)
      if (workLinkedin) {
        try {
          const authToken = localStorage.getItem('authToken');
          const linkedinResp = await fetch(
            `${GoLang_Company_Url}/api/v1/0F3A1C2D?x-client=saleslife&linkedin=${encodeURIComponent(workLinkedin)}`,
            {
              method: 'GET',
              headers: { accept: 'application/json', authToken: authToken || '' },
            }
          );
          if (!active) { lastFetchedOrgChartContactRef.current = null; return; }
          if (linkedinResp.ok) {
            const linkedinResult = await linkedinResp.json();
            const resolvedDomain = linkedinResult?.data?.domain || linkedinResult?.domain;
            if (resolvedDomain) {
              setFetchedCompanyInfo({ companyId: '', companyName: '', companyDomain: resolvedDomain });
              setIsAddToOrgChartDisabled(false);
              return;
            }
          }
        } catch {
          // fall through to 7B2F4C19
        }
      }

      try {
        const authToken = localStorage.getItem('authToken');
        const response = await fetch(
          `${API_BASE_URL}/7B2F4C19?contactId=${selectedContactId}&createIfMissing=true`,
          {
            method: 'GET',
            headers: {
              accept: 'application/json',
              authToken: authToken || '',
            },
          }
        );

        if (!active) {
          // Reset ref guard so the next effect re-run can re-fetch
          // (the response was discarded due to effect cleanup)
          lastFetchedOrgChartContactRef.current = null;
          return;
        }

        if (response.ok) {
          const result = await response.json();
          if (result.hasCompany && result.company) {
            setFetchedCompanyInfo({
              companyId: result.company.id || '',
              companyName: result.company.name || '',
              companyDomain: result.company.domain || '',
            });
            setIsAddToOrgChartDisabled(false);
          } else {
            setFetchedCompanyInfo(null);
            setIsAddToOrgChartDisabled(true);
          }
        } else {
          if (response.status === 400) {
            console.log('7B2F4C19 API returned 400 - contact email missing');
          }
          setFetchedCompanyInfo(null);
          setIsAddToOrgChartDisabled(true);
        }
      } catch (error) {
        if (!active) {
          // Reset ref guard so the next effect re-run can re-fetch
          lastFetchedOrgChartContactRef.current = null;
          return;
        }
        console.error('Error fetching company info:', error);
        setFetchedCompanyInfo(null);
        setIsAddToOrgChartDisabled(true);
      }
      } finally {
        if (active) setIsFetchingCompanyInfo(false);
      }
    };

    fetchCompanyInfo();
    return () => {
      active = false;
    };
  }, [selectedContactId, extractCompanyDomain, contactData?.data?.work_list]);

  // Extract the current tab from the URL path
  const getTabFromUrl = useCallback((): TabCategory | null => {
    // Don't use URL for Ask Vivi tab - keep it as inline only
    if (tabPath === "ask-vivi") {
      return null;
    }
    if (tabPath && urlToTabMap[tabPath]) {
      return urlToTabMap[tabPath];
    }
    // Fallback: check last segment of URL if useParams doesn't capture it (e.g. if rendered outside strict route match)
    const pathSegments = location.pathname.split("/");
    const lastSegment = pathSegments[pathSegments.length - 1];
    if (lastSegment === "ask-vivi") {
      return null;
    }
    return urlToTabMap[lastSegment] || null;
  }, [tabPath, location.pathname]);

  // State for cards and tabs from localStorage
  const [contactCards, setContactCards] = useState<Card[]>([]);
  const [contactTabs, setContactTabs] = useState<Card[]>([]);

  // Show Timeline below Basic Info card when contact is not enriched.
  // Matches ContactInfoCard's "Add a LinkedIn URL" logic: a contact without a
  // loaded LinkedIn URL has no enrichment data. (linkedinFromList is a transient
  // list value and is intentionally NOT used here.)
  const showTimelineFirst =
    (isContactEnriched || !contactData?.data?.linkedin_url) &&
    contactCards.some((card) => card.name === "Interaction History") &&
    !!(selectedContactId || contactData?.data?.id);
  const [loading, setLoading] = useState(false);
  // Tracks the previously seen contact ID to detect navigation to a new contact
  const prevSelectedContactIdRef = useRef<string>("");
  // Tracks whether externalLoading was ever true during the current contact loading cycle,
  // so we can detect when Dashboard's fetch completed (true→false) for the no-data case.
  const sawExternalLoadingTrueRef = useRef(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [activeTab, setActiveTab] = useState<TabCategory>(
    getTabFromUrl() || ""
  );
  const [showEditContactPopup, setShowEditContactPopup] = useState(false);
  const { toast } = useToast();
  // Outreach cooldown from OutreachTask.FollowUpOn
  const [outreachCooldown, setOutreachCooldown] = useState<string | undefined>(
    undefined
  );
  // Add to My Org Chart state
  const [isAddingToOrg, setIsAddingToOrg] = useState(false);
  const [isInMyOrgChart, setIsInMyOrgChart] = useState(false);
  const [isOrgChartStatusLoading, setIsOrgChartStatusLoading] = useState(false);

  // Industry interface to match API response
  interface Industry {
    id: string; // This will be the 'code' from API
    name: string; // This will be the 'title' from API
  }

  // Interface for the raw industry data from API
  interface IndustryApiItem {
    code: string;
    title: string;
  }

  // Industry state for searchable dropdown
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(
    null
  );
  const [industrySearch, setIndustrySearch] = useState("");
  const [industryPopoverOpen, setIndustryPopoverOpen] = useState(false);
  const [filteredIndustries, setFilteredIndustries] = useState<Industry[]>([]);
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);

  // Load tabs from localStorage - ONLY on mount (not on contact change)
  useEffect(() => {
    try {
      const storedCards = localStorage.getItem("askViviCards");
      if (storedCards) {
        const cards: Card[] = JSON.parse(storedCards);

        // Filter tabs (entries with all-zero ID belonging to Contacts feature)
        const allContactTabs = cards.filter(
          (card) =>
            card.id === "00000000-0000-0000-0000-000000000000" &&
            (card.feature?.name === "Contacts" || card.featureId === "06b34b47-ae4a-4935-8ee9-d21e4a863a28")
        );

        // Separate active and inactive tabs
        const activeTabs = allContactTabs.filter(card => card.isActive).sort((a, b) => a.showSequence - b.showSequence);
        const inactiveTabs = allContactTabs.filter(card => !card.isActive);

        setContactTabs(activeTabs);

        // Log tab visibility status
        console.log("========== CONTACT TABS STATUS ==========");
        console.log(`âœ… SHOWN TABS (${activeTabs.length}):`, activeTabs.map(t => `"${t.name}" (sequence: ${t.showSequence})`));
        console.log(`âŒ HIDDEN TABS (${inactiveTabs.length}):`, inactiveTabs.map(t => `"${t.name}"`));
        console.log("=========================================");

        // Set default active tab
        // On first load, keep activeTab empty so no tab is highlighted
        // Priority: 1. URL tab, 2. Keep empty for first load
        const urlTab = getTabFromUrl();

        if (urlTab && activeTabs.some(tab => tab.name.toLowerCase() === urlTab)) {
          setActiveTab(urlTab);
          console.log(`ðŸŽ¯ Active tab set from URL: "${urlTab}"`);
        }
        // On first load, don't set a default tab - keep it empty so all cards show without tab selection

        // Filter cards that belong to Contacts feature
        const filteredCards = cards.filter(
          (card) =>
            card.id !== "00000000-0000-0000-0000-000000000000" &&
            ((card.feature && card.feature.name === "Contacts") ||
              card.name === "Role Play")
        );
        setContactCards(filteredCards);
        console.log("Contact cards loaded:", filteredCards.length);
      }
    } catch (error) {
      console.error("Error loading or defaulting card configurations:", error);
      // Fallback to an empty array if any error occurs during setup, to prevent crashes
      setContactCards([]);
      setContactTabs([]);
    }
  }, []); // Empty dependency - load tabs once on mount

  // Card configurations for loading management
  const cardConfigs: CardConfig[] = useMemo(() => [
    {
      id: 'dms',
      name: 'DMs',
      type: 'api',
      apiEndpoint: '/27BBA640',
      requiredFields: ['data'],
      fallbackBehavior: 'show-error',
      skeletonType: 'detailed'
    },
    {
      id: 'work',
      name: 'Work Experience',
      type: 'api',
      requiredFields: ['company', 'title'],
      fallbackBehavior: 'hide',
      skeletonType: 'detailed'
    },
    {
      id: 'education',
      name: 'Education',
      type: 'api',
      requiredFields: ['school', 'degree'],
      fallbackBehavior: 'hide',
      skeletonType: 'detailed'
    },
    {
      id: 'personality',
      name: 'Personality Insights',
      type: 'api',
      requiredFields: ['traits'],
      fallbackBehavior: 'hide',
      skeletonType: 'detailed'
    },
    {
      id: 'interests',
      name: 'Interests',
      type: 'api',
      requiredFields: ['interests'],
      fallbackBehavior: 'hide',
      skeletonType: 'detailed'
    },
    {
      id: 'basic-info',
      name: 'Basic Information',
      type: 'static',
      fallbackBehavior: 'show-basic',
      skeletonType: 'basic'
    },
    {
      id: 'contact-info',
      name: 'Contact Information',
      type: 'static',
      fallbackBehavior: 'show-basic',
      skeletonType: 'basic'
    }
  ], []);

  // Initialize loading management
  const {
    cardStates,
    globalStatus,
    startCardLoading,
    completeCardLoading,
    failCardLoading,
    retryCardLoading,
    resetAllStates
  } = useCardLoading({
    contactId: selectedContactId,
    cardConfigs,
    onGlobalStatusChange: (status: GlobalStatus) => {
      console.log('Global loading status changed:', status);

      // Handle "all APIs failed" scenario — but only if we're not still waiting
      // for 74683A13 to respond. Card APIs may fail early because they depend on
      // data that hasn't arrived yet; once 74683A13 responds, they will retry.
      if (status === 'failed' && !isNewContactLoading) {
        console.log('All APIs failed - showing only basic cards');
        setApisHaveFailed(true);
      }
    },
    onError: (cardId: string, error) => {
      console.error(`Card ${cardId} failed to load:`, error);
    }
  });

  // Track card data availability
  const [cardDataAvailability, setCardDataAvailability] = useState<Record<string, boolean>>({});

  // Function to handle card data completion
  const handleCardDataComplete = (cardId: string, data: unknown) => {
    const hasData = data && (
      (Array.isArray(data) && data.length > 0) ||
      (typeof data === 'object' && data !== null)
    );

    setCardDataAvailability(prev => ({
      ...prev,
      [cardId]: hasData
    }));

    completeCardLoading(cardId, data);
  };

  // Handle loading state changes when contact changes
  useEffect(() => {
    // Reset card data availability when contact changes
    setCardDataAvailability({});

    // Set loading state based on both external loading prop and contactData status
    // If external loading is true, always show loading regardless of contactData status
    // This ensures loading shows when editing from ContactListSimple
    if (externalLoading) {
      setLoading(true);
    } else {
      // Only set loading based on contactData if external loading is false
      const newLoading = contactData === undefined;
      setLoading(newLoading);
    }
  }, [contactData, externalLoading]);

  // Sync old loading state with new loading system
  useEffect(() => {
    console.log("Global status changed:", globalStatus);
    // and we're waiting for 74683A13 enrichment to complete
    const hasPersonalityData = !!personalityInsightsData?.data;
    const hasKeyPersonnelData = !!contactApiResponseKeyPersonnel?.data;
    const hasAnyEnrichedData = hasPersonalityData || hasKeyPersonnelData;
    // Include isNewContactLoading so that a new contact being fetched is never
    // mistaken for "APIs have failed" — the 74683A13 call hasn't completed yet.
    const isDataLoading = externalLoading || loading || isEnrichmentLoading || isNewContactLoading;

    // Only wait for enrichment if we have contact data, not currently loading, and no enriched data yet
    const shouldWaitForEnrichment = contactData !== undefined &&
      contactData !== null && // null means 74683A13 hasn't responded yet — don't wait for enrichment
      !isDataLoading &&
      !hasAnyEnrichedData;

    // Determine if APIs have failed - we have contactData but no enriched data and enrichment is not running
    // This should trigger after enrichment APIs complete without returning data
    // contactData must be actual data (not null) — null means we're still waiting for the initial response
    const hasApisFailedNow = contactData !== undefined &&
      contactData !== null &&
      !isDataLoading &&
      !waitForEnrichmentApi && // Wait one cycle to ensure we're not mid-transition
      !hasAnyEnrichedData;

    setWaitForEnrichmentApi(shouldWaitForEnrichment);

    // Only set apisHaveFailed if we've already tried loading and it failed
    // Don't set it immediately to allow time for enrichment to complete
    if (hasApisFailedNow && !hasAnyEnrichedData) {
      // Small delay to ensure we're not in a transition state
      const timer = setTimeout(() => {
        setApisHaveFailed(true);
        console.log("APIs have failed - hiding skeletons");
      }, 500);
      return () => clearTimeout(timer);
    } else if (hasAnyEnrichedData) {
      setApisHaveFailed(false);
    }

    console.log("Loading states updated:", {
      shouldWaitForEnrichment,
      hasApisFailed: hasApisFailedNow,
      hasContactData: contactData !== undefined,
      hasPersonalityData,
      hasKeyPersonnelData,
      isDataLoading,
      externalLoading,
      loading,
      isEnrichmentLoading
    });
  }, [contactData, externalLoading, personalityInsightsData?.data, contactApiResponseKeyPersonnel?.data, loading, isEnrichmentLoading, waitForEnrichmentApi, isNewContactLoading]);

  // Fetch industries on component mount
  useEffect(() => {
    const fetchIndustries = async () => {
      setIsLoadingIndustries(true);
      try {
        const response = await fetch(`${GoLang_API_BASE_URL}/C3DDE147`, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.data && Array.isArray(data.data)) {
            const formattedIndustries = data.data.map(
              (industry: IndustryApiItem) => ({
                id:
                  industry.code ||
                  `industry-${industry.title
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`,
                name: industry.title,
              })
            );
            setIndustries(formattedIndustries);
            setFilteredIndustries(formattedIndustries);
          }
        } else {
          console.error("Failed to fetch industries:", response.status);
        }
      } catch (error) {
        console.error("Error fetching industries:", error);
      } finally {
        setIsLoadingIndustries(false);
      }
    };

    fetchIndustries();
  }, []);

  // Fetch outreach task for selected contact to determine FollowUpOn (outreach cooldown).
  // SAL-597: alongside it, call the D19EDEBA contact detail API to read the persisted
  // stage + manualOverride that seed the stage dropdown (a visible network request).
  useEffect(() => {
    const controller = new AbortController();
    const headers = () => ({
      accept: "application/json",
      authToken: localStorage.getItem("authToken") || "",
    });

    const fetchOutreachCooldown = async () => {
      try {
        if (!selectedContactId) {
          setOutreachCooldown(undefined);
          return;
        }
        const resp = await fetch(
          `${API_BASE_URL}/0116A665?contactId=${encodeURIComponent(selectedContactId)}`,
          { method: "GET", headers: headers(), signal: controller.signal }
        );
        if (!resp.ok) {
          setOutreachCooldown(undefined);
          return;
        }
        let followUpOn: string | undefined = undefined;
        const text = await resp.text();
        if (text) {
          try {
            const json = JSON.parse(text);
            if (json) followUpOn = json.FollowUpOn ?? json.followUpOn;
          } catch {
            // Not JSON; ignore
          }
        }
        setOutreachCooldown(followUpOn || undefined);
      } catch (e) {
        if ((e as { name?: string })?.name !== "AbortError") setOutreachCooldown(undefined);
      }
    };

    // SAL-597: contact stage comes from the D19EDEBA detail API.
    const fetchContactStage = async () => {
      try {
        if (!selectedContactId) {
          setContactStageData(null);
          return;
        }
        const resp = await fetch(
          `${API_BASE_URL}/D19EDEBA?contactId=${encodeURIComponent(selectedContactId)}`,
          { method: "GET", headers: headers(), signal: controller.signal }
        );
        if (!resp.ok) return;
        const text = await resp.text();
        if (!text) return;
        const json = JSON.parse(text);
        const data = json?.data ?? json ?? {};
        setContactStageData({
          stage: (data.stage ?? data.Stage) as ContactStage | undefined,
          manualOverride: data.manualOverride ?? data.ManualOverride,
        });
      } catch (e) {
        if ((e as { name?: string })?.name !== "AbortError") {
          console.error("[ContactTabularView] D19EDEBA stage fetch failed:", e);
        }
      }
    };

    // Expose a refetch (used after a successful stage change) and run both now.
    refetchContactDetailRef.current = () => { fetchContactStage(); };
    fetchOutreachCooldown();
    fetchContactStage();
    return () => controller.abort();
  }, [selectedContactId]);

  // Function to handle enrichment API calls
  const callEnrichmentAPIs = async (contactId: string, linkedinUrl: string, personId: string, emailParam?: string) => {
    const linkedinOverrideKey = contactId ? `contactLinkedinOverride:${contactId}` : null;
    const storedLinkedinOverride = linkedinOverrideKey ? localStorage.getItem(linkedinOverrideKey) : null;
    const effectiveLinkedinUrl = (linkedinUrl || storedLinkedinOverride || "").trim();

    if (!contactId || !effectiveLinkedinUrl) {
      console.log('Cannot call enrichment APIs without contactId and LinkedIn URL');
      return;
    }

    const authToken = localStorage.getItem('authToken') || '';
    // Use email from form if provided, otherwise use email from contactData
    const email = emailParam || contactData?.data?.email || "";

    try {
      // Set loading states for enrichment APIs
      setIsPersonalityLoading(true);
      setIsEnrichmentLoading(true);
      setWaitForEnrichmentApi(false); // Reset waiting state when enrichment starts
      setApisHaveFailed(false); // Reset failed state when enrichment starts

      // Determine client environment
      const clientEnv = typeof window !== 'undefined'
        ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
          ? 'saleslife-dev'
          : window.location.hostname.includes('staging.')
            ? 'saleslife-staging'
            : 'saleslife')
        : 'saleslife';

      // Call LinkedIn profile API (74683A13) with GET request
      console.log('Calling LinkedIn profile enrichment API...', { effectiveLinkedinUrl });
      const linkedinProfilePromise = fetch(
        `${Person_enrichment_GoLang_API_BASE_URL}/74683A13?email=${encodeURIComponent(email)}&new=${crmAutoSyncRef.current ? "true" : "false"}&contact_id=${contactId}&x-client=${clientEnv}&ln=en&linkedin_url=${encodeURIComponent(effectiveLinkedinUrl)}`,
        {
          method: 'GET',
          headers: {
            accept: 'application/json',
            authToken
          }
        }
      );

      // Call Content Analysis API (391ECA2F) - requires person ID
      console.log('Calling Content Analysis API...');
      const contentAnalysisPromise = personId ?
        fetch(`${API_BASE_URL}/391ECA2F?personId=${personId}&contact_id=${selectedContactId}`, {
          method: 'GET',
          headers: {
            accept: 'application/json',
            authToken
          }
        }) : Promise.resolve(new Response(null, { status: 400 }));

      // Call LinkedIn Posts API (CACDC50C) with GET request
      console.log('Calling LinkedIn Posts API...');
      const linkedinPostsPromise = fetch(
        `${API_BASE_URL}/CACDC50C?contact_id=${contactId}&x-client=${clientEnv}&linkedin=${encodeURIComponent(linkedinUrl)}`,
        {
          method: 'GET',
          headers: {
            accept: 'application/json',
            authToken
          }
        }
      );

      // Execute all API calls in parallel
      const responses = await Promise.allSettled([
        linkedinProfilePromise,
        contentAnalysisPromise,
        linkedinPostsPromise
      ]);

      // Log the results
      const apiNames = ['LinkedIn Profile (74683A13)', 'Content Analysis (391ECA2F)', 'LinkedIn Posts (CACDC50C)'];
      responses.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          console.log(`${apiNames[index]} API call succeeded with status: ${result.value.status}`);
        } else {
          console.error(`${apiNames[index]} API call failed:`, result.reason);
        }
      });

    } catch (error) {
      console.error('Error calling enrichment APIs:', error);
    } finally {
      // Reset loading state after API calls complete
      setIsEnrichmentLoading(false);
      setWaitForEnrichmentApi(false); // Reset waiting state when enrichment completes
      // Keep personality loading state true - it will be cleared when parent refreshes the data
    }
  };

  // Handle industry search
  const handleIndustrySearch = useCallback(
    (searchTerm: string) => {
      setIndustrySearch(searchTerm);
      if (!searchTerm.trim()) {
        setFilteredIndustries(industries);
        return;
      }

      const filtered = industries.filter((industry) =>
        industry.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredIndustries(filtered);
    },
    [industries]
  );

  // Handle selecting an industry from search results
  const handleSelectIndustry = (industry: Industry) => {
    setSelectedIndustry(industry);
    setIndustrySearch(industry.name);
    setIndustryPopoverOpen(false);
  };

  // Handle creating custom industry if not found
  const handleCreateCustomIndustry = () => {
    if (!industrySearch.trim()) return;

    const customIndustry: Industry = {
      id: crypto.randomUUID(),
      name: industrySearch.trim(),
    };

    // Add to industries list
    setIndustries((prev) => [...prev, customIndustry]);
    setFilteredIndustries((prev) => [...prev, customIndustry]);

    // Select this industry
    setSelectedIndustry(customIndustry);
    setIndustryPopoverOpen(false);
  };

  // Handle tab change and URL update
  const handleTabChange = (tabName: string) => {
    // Prevent tab switching only when contact data is not yet available or submitting an edit
    if ((loading || externalLoading) && !hasContactData || isSubmittingEdit) {
      console.log("Tab switching disabled during loading state");
      return;
    }

    console.log("handleTabChange called", { tabName, selectedContactId });
    setActiveTab(tabName);
    setIsFirstLoad(false);

    // Don't navigate for Ask Vivi tab - just keep it as an inline tab
    const normalizedTabName = tabName.toLowerCase().trim();
    if (normalizedTabName === "ask vivi" || normalizedTabName === "ask-vivi") {
      console.log('Skipping navigation for Ask Vivi tab - keeping it inline');
      // Navigate back to remove ask-vivi from URL
      const pathLower = location.pathname.toLowerCase();
      if (pathLower.includes('/ask-vivi')) {
        if (pathLower.startsWith('/m/')) {
          // Meeting context: /m/:meetingId/c/:contactId/ask-vivi -> /m/:meetingId/c/:contactId
          const pathParts = location.pathname.split('/');
          if (pathParts[3] === 'c' && pathParts[4]) {
            navigate(`/m/${pathParts[2]}/c/${pathParts[4]}`, { replace: true });
          }
        } else {
          // Contact context: /c/:contactId/ask-vivi -> /c/:contactId
          navigate(`/c/${selectedContactId}`, { replace: true });
        }
      }
      return;
    }

    // If this ContactTabularView is opened within a meeting, deal, or company context (via TabManager),
    // do not navigate to the standalone contact route (/c/:contactId/...).
    // We must stay on the parent detail page; only the active tab content should change.
    const pathLower = location.pathname.toLowerCase();
    if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/') || pathLower.startsWith('/a/')) {
      console.log('Skipping /c route navigation because current route is a meeting, deal, or company route:', location.pathname);
      setActiveTab(tabName);
      setIsFirstLoad(false);
      return;
    }

    // Update URL
    const urlSlug = tabToUrlMap[tabName];
    console.log("urlSlug lookup", { tabName, urlSlug, tabToUrlMap });

    if (urlSlug && selectedContactId) {
      console.log("Navigating to:", `/c/${selectedContactId}/${urlSlug}`);
      navigate(`/c/${selectedContactId}/${urlSlug}`);
    } else {
      console.warn("Navigation skipped", { urlSlug, selectedContactId });
    }
  };

  // Handle refresh button click
  // NOTE: guard typeof check needed because ContactHeader passes this directly as onClick,
  // which causes React to call it with a MouseEvent instead of a string.
  const handleRefresh = (newLinkedinUrl?: string) => {
    const linkedinUrl = typeof newLinkedinUrl === 'string' ? newLinkedinUrl : undefined;
    if (onRefreshContact) {
      setLoading(true);
      // Clear per-card caches so cards refetch fresh data
      if (selectedContactId) {
        deleteContactCardCache(selectedContactId).catch(() => {});
        onRefreshContact(true, {
          id: selectedContactId,
          ...(linkedinUrl ? { linkedin: linkedinUrl } : {}),
        });
      } else {
        onRefreshContact(true);
      }
    }
  };

  // Check if contact is already in org chart
  useEffect(() => {
    // Reset state when contact changes
    setIsInMyOrgChart(false);
    setIsOrgChartStatusLoading(false);

    const checkOrgChartStatus = async () => {
      // Only proceed if we have selectedContactId and company info
      if (!selectedContactId || !fetchedCompanyInfo?.companyDomain) return;

      setIsOrgChartStatusLoading(true);

      // Use domain from the new API endpoint
      const cleanedDomain = fetchedCompanyInfo.companyDomain
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .replace(/\/+$/, '');

      // Get email and LinkedIn URL
      const currentEmail = contactData?.data?.email || email || "";
      const currentLinkedIn = contactData?.data?.linkedin_url || linkedinFromList || "";

      try {
        const clientEnv = typeof window !== 'undefined'
          ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
            ? 'saleslife-dev'
            : window.location.hostname.includes('staging.')
              ? 'saleslife-staging'
              : 'saleslife')
          : 'saleslife';

        const response = await fetch(`${GoLang_Company_Url}/api/v1/9F0E1D2C?x-client=${clientEnv}`, {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
            authToken: localStorage.getItem('authToken') || '',
          },
          body: JSON.stringify({
            domain: cleanedDomain,
            email: currentEmail,
            linkedInUrl: currentLinkedIn,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data?.exists) {
            setIsInMyOrgChart(true);
          }
        }
      } catch (error) {
        console.error("Error checking org chart status:", error);
      } finally {
        setIsOrgChartStatusLoading(false);
      }
    };

    checkOrgChartStatus();
  }, [selectedContactId, fetchedCompanyInfo?.companyDomain]);

  // Handle Add to My Org Chart button click
  const handleAddToOrgChart = useCallback(async () => {
    if (!contactData?.data) {
      toast({
        title: "Error",
        description: "Contact data not available",
        variant: "destructive",
      });
      return;
    }

    // Use company info from the new API endpoint
    if (!fetchedCompanyInfo || !fetchedCompanyInfo.companyDomain) {
      toast({
        title: "Company not found",
        description: "Add email to fetch company",
        variant: "destructive",
      });
      return;
    }

    setIsAddingToOrg(true);
    try {
      const currentWork = (contactData.data.current_work as unknown as CurrentWorkWithCompany | null) || null;

      // Use domain from the new API endpoint
      const cleanedDomain = fetchedCompanyInfo.companyDomain
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .replace(/\/+$/, '');

      // Build full name from contact data
      const fullName = `${contactData.data.first_name || ''} ${contactData.data.last_name || ''}`.trim();

      // Get LinkedIn URL
      const linkedInUrl = linkedinFromList || contactData.data.linkedin_url || "";

      // Get title - prefer designation, fallback to current_work position/role/title, then contactApiData
      const title = designation
        || (currentWork as any)?.position
        || (currentWork as any)?.role
        || currentWork?.title
        || (contactData?.data as any)?.current_work?.[0]?.title
        || "";
      if (!title) {
        console.warn('Adding to My Org Chart with empty title for contact:', selectedContactId, fullName);
      }

      // Build payload matching OrgChart.tsx implementation
      // Use companyId from the new API endpoint
      const payload = {
        domain: cleanedDomain,
        fullName,
        linkedInUrl,
        managerId: '', // No manager context from contact page
        title,
        contactId: selectedContactId || '',
        companyId: fetchedCompanyInfo.companyId || '',
        source: 'My Contact',
      };

      // Determine client environment
      const clientEnv = typeof window !== 'undefined'
        ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
          ? 'saleslife-dev'
          : window.location.hostname.includes('staging.')
            ? 'saleslife-staging'
            : 'saleslife')
        : 'saleslife';

      const response = await fetch(`${GoLang_Company_Url}/api/v1/3F53259B?x-client=${clientEnv}&${getAppVersionParam()}`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          authToken: localStorage.getItem('authToken') || '',
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 409) {
        toast({
          title: "Already Added",
          description: "Contact is already in your Org Chart",
          variant: "destructive",
        });
        setIsInMyOrgChart(true);
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Add to My Org Chart failed:', errorText);
        toast({
          title: "Error",
          description: "Failed to add to My Org Chart",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Added",
        description: "Contact added to My Org Chart",
      });
      setIsInMyOrgChart(true);
    } catch (error) {
      console.error('Error adding to My Org Chart:', error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAddingToOrg(false);
    }
  }, [contactData, fetchedCompanyInfo, linkedinFromList, selectedContactId, designation, toast]);

  // Functions to handle edit contact popup
  const handleOpenEditContact = () => {
    console.log("handleOpenEditContact");

    // Reset all form fields to empty values
    const form = document.getElementById(
      "edit-contact-form"
    ) as HTMLFormElement;
    if (form) {
      form.reset();
    }

    // Reset industry selection when opening edit modal
    setSelectedIndustry(null);
    setIndustrySearch("");

    setShowEditContactPopup(true);
  };

  const handleCloseEditContact = () => {
    setShowEditContactPopup(false);
  };

  // Function to handle form submission
  const handleSubmitContactEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const firstName = (form.elements.namedItem("firstName") as HTMLInputElement)
      .value;
    const lastName = (form.elements.namedItem("lastName") as HTMLInputElement)
      .value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const linkedin = ((form.elements.namedItem("linkedin") as HTMLInputElement)
      .value || "").trim();
    const designation = (
      form.elements.namedItem("designation") as HTMLInputElement
    ).value;
    const phoneValue = ((form.elements.namedItem("phone") as HTMLInputElement)?.value || "").trim();

    console.log("DEBUG: handleSubmitContactEdit form values:", {
      firstName,
      lastName,
      email,
      linkedin,
      designation,
      phone: phoneValue,
    });

    if (!selectedContactId) {
      toast({
        title: "Error",
        description: "No contact selected. Please select a contact to edit.",
        variant: "destructive",
      });
      return;
    }

    const linkedinOverrideKey = `contactLinkedinOverride:${selectedContactId}`;
    if (linkedin) {
      localStorage.setItem(linkedinOverrideKey, linkedin);
    } else {
      localStorage.removeItem(linkedinOverrideKey);
    }

    // Set loading states
    setIsSubmittingEdit(true);
    setLoading(true);

    // Show loading toast
    const loadingToast = toast({
      title: "Updating contact...",
      description: "Please wait while we update the contact information.",
      variant: "default",
      duration: 3000,
    });

    try {
      // Save the contact data to the API
      const authToken = localStorage.getItem("authToken") || "";
      const response = await fetch(
        `${API_BASE_URL}/${EditContact}/${selectedContactId}?${getAppVersionParam()}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            linkedin,
            designation,
            industry: selectedIndustry?.name || "",
            phone: phoneValue,
          }),
        }
      );

      // Check if the response is OK (status 200-299)
      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error Response:", errorText);
        throw new Error(
          `Failed to update contact: ${response.status} ${response.statusText}`
        );
      }

      // Close the edit popup
      handleCloseEditContact();

      // Clear per-card caches so cards refetch fresh data after edit
      deleteContactCardCache(selectedContactId).catch(() => {});

      // Try to parse the response as JSON, but don't fail if it's empty or not JSON
      let updatedContactData = null;
      const responseText = await response.text();

      if (responseText) {
        try {
          updatedContactData = JSON.parse(responseText);
        } catch (parseError) {
          console.warn(
            "Response is not valid JSON, continuing with empty data"
          );
        }
      }

      try {
        // Update the new API cache with edited contact data
        const existingApiCache = await getContactApiCache(selectedContactId);

        if (existingApiCache && existingApiCache.data.contactApiData) {
          // Create updated contact API data
          const updatedContactApiData = {
            ...existingApiCache.data.contactApiData,
            data: {
              ...existingApiCache.data.contactApiData.data,
              first_name: firstName,
              last_name: lastName,
              email: email,
              phone: phoneValue,
              linkedin_url: linkedin,
              current_work: {
                ...(existingApiCache.data.contactApiData.data.current_work ||
                  {}),
                title: designation,
              },
            },
          };

          // Save the updated contact API data to cache
          await saveContactApiCache(
            selectedContactId,
            updatedContactApiData,
            existingApiCache.data.personalityApiData,
            existingApiCache.data.keyPersonnelData,
            existingApiCache.data.linkedInPostsData
          );

          console.log("Updated contact API cache with edited data");
        }

        // Also update the old cache format for backward compatibility
        const existingContact = await getContact(selectedContactId);

        if (existingContact) {
          // Update the contact data with the new values
          const updatedData = {
            ...existingContact.data,
            contactData: {
              ...existingContact.data.contactData,
              data: {
                ...existingContact.data.contactData.data,
                first_name: firstName,
                last_name: lastName,
                email: email,
                phone: phoneValue,
                linkedin_url: linkedin,
                current_work: {
                  ...(existingContact.data.contactData.data.current_work || {}),
                  title: designation,
                },
              },
            },
          };

          // Save the updated contact data to IndexedDB
          await saveContact(selectedContactId, updatedData);
        }
      } catch (dbError) {
        console.error("Error updating contact in IndexedDB:", dbError);
        // Continue even if IndexedDB update fails, as we've already updated the API
      }

      // Update the contacts list in the parent component with the new data
      if (onUpdateContactInList && selectedContactId) {
        const updatedContactData = {
          id: selectedContactId,
          firstName: firstName,
          lastName: lastName,
          email: email,
          linkedin: linkedin,
          designation: designation,
          industry: selectedIndustry?.name || "",
        };
        onUpdateContactInList(updatedContactData);
      }

      // Show success message
      toast({
        title: "Success",
        description: "Contact updated successfully",
        variant: "default",
      });

      // After saving contact, fetch meeting details to get LinkedIn URL for enrichment
      // Check both localStorage keys for meeting ID
      const lastMeetingId = localStorage.getItem("lastViewedMeetingId") || localStorage.getItem("currentMeetingId");
      console.log("Checking for meeting ID to fetch LinkedIn URL. lastViewedMeetingId:", localStorage.getItem("lastViewedMeetingId"), "currentMeetingId:", localStorage.getItem("currentMeetingId"));

      if (lastMeetingId && authToken) {
        try {
          console.log("Calling /B32B822F API for LinkedIn URL enrichment, meetingId:", lastMeetingId);
          const meetingResponse = await fetch(
            `${API_BASE_URL}/B32B822F?id=${lastMeetingId}`,
            {
              method: "POST",
              headers: {
                authToken: authToken,
                "Content-Type": "application/json",
              },
            }
          );

          if (meetingResponse.ok) {
            const meetingData = await meetingResponse.json();
            console.log("Meeting details from /B32B822F API:", meetingData);

            // Find attendee matching this contact by email and get LinkedIn URL
            if (meetingData?.eventData?.eventAttendees) {
              const matchingAttendee = meetingData.eventData.eventAttendees.find(
                (attendee: { email?: string; linkedinurl?: string }) =>
                  attendee.email?.toLowerCase() === email.toLowerCase()
              );

              if (matchingAttendee?.linkedinurl) {
                console.log("Found LinkedIn URL from meeting attendee:", matchingAttendee.linkedinurl);
                const meetingLinkedinOverrideKey = `contactLinkedinOverride:${selectedContactId}`;
                if (meetingLinkedinOverrideKey) {
                  localStorage.setItem(meetingLinkedinOverrideKey, matchingAttendee.linkedinurl.trim());
                }
              } else {
                console.log("No matching attendee found with email:", email);
              }
            } else {
              console.log("No eventAttendees found in meeting data");
            }
          } else {
            console.error("Meeting API call failed with status:", meetingResponse.status);
          }
        } catch (meetingError) {
          console.error("Error fetching meeting details for LinkedIn URL:", meetingError);
          // Continue even if meeting fetch fails
        }
      } else {
        console.log("No meeting ID found in localStorage, skipping /B32B822F API call");
      }

      // Refresh the contact data with updated contact information
      if (onRefreshContact) {
        const updatedContactForRefresh = {
          id: selectedContactId,
          firstName: firstName,
          lastName: lastName,
          email: email,
          linkedin: linkedin,
          designation: designation,
          industry: selectedIndustry?.name || "",
        };
        onRefreshContact(true, updatedContactForRefresh); // Pass true to force refresh from API and updated contact data

        // Also update the contact list directly to ensure immediate UI update
        if (onUpdateContactInList) {
          onUpdateContactInList(updatedContactForRefresh);
        }
      }
    } catch (error) {
      console.error("Error updating contact:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update contact. Please try again.",
        variant: "destructive",
      });
    } finally {
      // Reset loading states
      setIsSubmittingEdit(false);
      // Keep setLoading(true) here so ContactTabularView shows loading while refreshing data
      // The loading will be cleared when onRefreshContact completes
    }
  };

  // Check if we have key personnel data
  const keyPersonnelData = contactApiResponseKeyPersonnel || null;

  // Define loading message based on what's being loaded
  // (kept for backward compatibility, used when showing full-page spinner during form submission)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getLoadingMessage = () => {
    // Check if contact data is still loading
    if (contactData === undefined || contactData === null)
      return "Loading contact data...";

    // If contact data is loaded, check which additional data is loading
    const loadingItems = [];

    if (personalityInsightsData === undefined)
      loadingItems.push("personality insights");
    if (linkedInPostsData === undefined) loadingItems.push("LinkedIn posts");
    if (contactApiResponseKeyPersonnel === undefined)
      loadingItems.push("key personnel");

    if (loadingItems.length === 0) return "Loading additional data...";
    if (loadingItems.length === 1) return `Loading ${loadingItems[0]}...`;
    if (loadingItems.length === 2)
      return `Loading ${loadingItems[0]} and ${loadingItems[1]}...`;

    // If more than 2 items are loading, format as a list with the last item using "and"
    const lastItem = loadingItems.pop();
    return `Loading ${loadingItems.join(", ")} and ${lastItem}...`;
  };
  // Check if there's a Role Play card with empty GUID and feature name Contacts
  const hasRolePlayCard = contactCards.some(
    (card) => card.name === "Role Play"
  );
  console.log("Role Play Card Found:", hasRolePlayCard);

  // Check if Icebreakers card is enabled in configuration
  const hasIcebreakersCard = contactCards.some(
    (card) => card.name === "Icebreakers"
  );

  // Get personal info cards
  const getPersonalInfoCards = () => {
    console.log("Inside getPersonalInfoCards, contactData:", contactData);
    console.log(
      "contact basic card check",
      contactCards.some((card) => card.name === "Basic Information")
    );
    if (!contactData?.data) {
      console.log(
        "getPersonalInfoCards returning early because !contactData?.data"
      );
      return [];
    }

    const effectiveEmail = email || contactData.data.email || "";
    const contactIdForTimeline = selectedContactId || contactData.data.id || '';

    return [
      // Basic info card — when not enriched, Timeline is shown below it in the same column
      contactCards.some((card) => card.name === "Basic Information") && (
        showTimelineFirst ? (
          <div key="basic-info-with-timeline" className="flex flex-col gap-4">
            <ContactBasicInfoCard
              data={contactData.data}
              outreachCooldown={outreachCooldown}
              headerSlot={stageControl}
            />
            <ContactTimelineFeed
              contactId={contactIdForTimeline}
              contactName={contactData.data.display_name}
              contactAvatarUrl={contactData.data.profile_pic || undefined}
              contactEmail={contactData.data.email}
              contactEmails={contactEmailList}
              outreachCooldown={outreachCooldown}
              onMeetingClick={onMeetingClick}
            />
          </div>
        ) : (
          <ContactBasicInfoCard
            key="basic-info"
            data={contactData.data}
            outreachCooldown={outreachCooldown}
            headerSlot={stageControl}
          />
        )
      ),

      // Contact info card
      contactCards.some((card) => card.name === "Contact Information") && (
        <ContactInfoCard
          key="contact-info"
          data={{
            ...contactData.data,
            ...(phone ? { phone } : {}),
          }}
        />
      ),

      // Locations card
      contactCards.some((card) => card.name === "Locations") && (
        <ContactLocationsCard key="locations" data={contactData.data} />
      ),



      // contactCards.some((card) => card.name === "Email Personalization") && (
      //   <EmailPersonalizationCard
      //     key="email-personalization"
      //     contactId={contactData?.data?.id}
      //   />
      // ),

      // Interests card
      personalityInsightsData?.data &&
      contactCards.some((card) => card.name === "Interests") && (
        <ContactInterestsCard
          key="interests"
          data={personalityInsightsData.data}
        />
      ),
    ].filter(Boolean);
  };

  // Get professional info cards
  const getProfessionalInfoCards = () => {
    if (!contactData?.data) return [];

    return [
      // Work card
      contactCards.some((card) => card.name === "Work Experience") && (
        <ContactWorkCard key="work" data={contactData.data} onCompanyClick={onCompanyClick} />
      ),

      // Deals card (SAL-624) — rendered unconditionally; no server-driven card config entry needed
      !!selectedContactId && (
        <ContactDealsCard
          key="deals"
          contactId={selectedContactId}
          onDealClick={onDealClick}
          onLoadingComplete={(data) => handleCardDataComplete('contactDeals', data)}
          onLoadingError={(error) => failCardLoading('contactDeals', error)}
        />
      ),

      // Companies card (SAL-626) — rendered unconditionally; no server-driven card config entry needed
      !!selectedContactId && (
        <ContactCompaniesCard
          key="companies"
          contactId={selectedContactId}
          onCompanyClick={onCompanyClick}
          onLoadingComplete={(data) => handleCardDataComplete('contactCompanies', data)}
          onLoadingError={(error) => failCardLoading('contactCompanies', error)}
        />
      ),

      // Education card
      contactCards.some((card) => card.name === "Education") && (
        <ContactEducationCard key="education" data={contactData.data} />
      ),

      // Languages card
      contactCards.some((card) => card.name === "Languages") && (
        <ContactLanguagesCard key="languages" data={contactData.data} />
      ),

      // Key Personnel card
      keyPersonnelData?.data?.personnel &&
      contactCards.some(
        (card) => card.name === "ELT (Executive Leadership Team)"
      ) && (
        <KeyPersonnelCard
          key="personnel"
          data={keyPersonnelData.data.personnel}
          onAddContact={onAddContact}
        />
      ),
    ].filter(Boolean);
  };

  // Get personality insights cards
  const getPersonalityInsightsCards = () => {
    // Debug personality insights loading state
    console.log("ðŸ” getPersonalityInsightsCards Debug:", {
      personalityInsightsData_exists: !!personalityInsightsData,
      personalityInsightsData_value: personalityInsightsData,
      personalityInsightsData_data_exists: !!personalityInsightsData?.data,
      contactData_exists: !!contactData?.data,
      should_show_skeleton: (!personalityInsightsData || personalityInsightsData === null || !personalityInsightsData?.data) && contactData?.data,
      activeTab
    });

    // Show skeletons when we have contact data but no personality data OR enrichment/external loading is active
    const shouldShowPersonalitySkeletons = (contactData?.data && (!personalityInsightsData?.data || isEnrichmentLoading || waitForEnrichmentApi || isWaitingForEnrichmentData)) ||
      (contactData?.data && externalLoading);

    if (shouldShowPersonalitySkeletons) {
      console.log("ðŸŽ¯ Showing personality insights skeletons (loading state)", {
        hasContactData: !!contactData?.data,
        hasPersonalityData: !!personalityInsightsData?.data,
        externalLoading
      });
      return [
        contactCards.some((card) => card.name === "Personality Traits") && (
          <ContactCardSkeleton key="personality-skeleton" variant="personality" />
        ),
        contactCards.some((card) => card.name === "Follow-up Actions") && (
          <ContactCardSkeleton key="follow-up-skeleton" variant="generic" />
        ),
        contactCards.some((card) => card.name === "Inside the 9-to-5") && (
          <ContactCardSkeleton key="inside-9-to-5-skeleton" variant="inside-9-to-5" />
        ),
      ].filter(Boolean);
    }

    // If personality insights data is not available at all, return empty array
    if (!personalityInsightsData?.data) {
      console.log("ðŸ” No personality insights data, returning empty array");
      return [];
    }

    return [
      // Personality traits card
      contactCards.some((card) => card.name === "Personality Traits") && (
        <ContactPersonalityCard
          key="personality"
          data={personalityInsightsData.data}
        />
      ),

      // Follow-up actions card
      contactCards.some((card) => card.name === "Follow-up Actions") && (
        <ContactFollowUpActionsCard
          key="follow-up-actions"
          data={personalityInsightsData.data}
        />
      ),

      // Inside the 9-to-5 (work related talks)
      personalityInsightsData?.data?.work_related_talks?.length &&
      contactCards.some((card) => card.name === "Inside the 9-to-5") && (
        <ContactInsideNineToFiveCard
          key="inside-9-to-5"
          data={personalityInsightsData.data}
        />
      ),

      // Off the Clock (non-work related talks)
      // personalityInsightsData?.data?.non_work_related_talks?.length &&
      //   contactCards.some((card) => card.name === "Off the Clock") && (
      //     <ContactOffTheClockCard
      //       key="off-the-clock"
      //       data={personalityInsightsData.data}
      //     />
      //   ),

      // Interests card
    ].filter(Boolean);
  };

  // Get communication cards
  const getCommunicationCards = () => {
    // Debug logging for ContactDMsCard and personality insights loading
    const hasDMsCard = contactCards.some((card) => card.name === "DMs");
    const effectiveContactId = selectedContactId || contactData?.data?.id || "";

    // Debug personality insights loading state
    console.log("ðŸ” Personality Insights Debug:", {
      personalityInsightsData_exists: !!personalityInsightsData,
      personalityInsightsData_value: personalityInsightsData,
      personalityInsightsData_data_exists: !!personalityInsightsData?.data,
      contactData_exists: !!contactData?.data,
      should_show_skeleton: !personalityInsightsData?.data && contactData?.data,
      activeTab
    });

    console.log("ContactDMsCard debug:", {
      hasDMsCard,
      selectedContactId,
      contactDataId: contactData?.data?.id,
      effectiveContactId,
      willRenderDMsCard:
        hasDMsCard &&
        (selectedContactId || contactData?.data?.id) &&
        !!(contactData?.data?.linkedin_url || linkedinFromList),
      contactData: contactData ? "exists" : "null/undefined",
      linkedinFromList,
      contactDataLinkedin: contactData?.data?.linkedin_url,
      personalityInsightsData: personalityInsightsData?.data
        ? "exists"
        : "null/undefined",
      hasIcebreakersCard,
    });

    // If personality insights data is loading (null, undefined, or no data but contactData exists), or enrichment APIs are still running, show skeletons for communication cards
    if (((!personalityInsightsData?.data || isEnrichmentLoading || waitForEnrichmentApi || isWaitingForEnrichmentData) && contactData?.data) || (contactData?.data && externalLoading)) {
      console.log("ðŸŽ¯ Showing communication skeletons + icebreakers card");
      return [
        // Icebreakers card - show actual card since it loads from contactData, not personalityInsightsData
        contactCards.some((card) => card.name === "Icebreakers") &&
        contactData?.data && (
          <ContactIcebreakersCard
            key="icebreakers"
            data={contactData.data}
            contactId={selectedContactId}
          />
        ),
        // Show skeletons for cards that depend on personality insights API
        contactCards.some((card) => card.name === "Communication Style") && (
          <ContactCardSkeleton key="communication-skeleton" variant="communication" />
        ),
        contactCards.some((card) => card.name === "What to Say") && (
          <ContactCardSkeleton key="what-to-say-skeleton" variant="what-to-say" />
        ),
        contactCards.some((card) => card.name === "What Not to Say") && (
          <ContactCardSkeleton key="what-not-to-say-skeleton" variant="what-to-say" />
        ),
      ].filter(Boolean);
    }

    // If personality insights are not available and no icebreakers card and no DMs card, return empty
    if (!personalityInsightsData?.data && !hasIcebreakersCard && !hasDMsCard)
      return [];

    return [
      // Icebreakers card - combines fun facts (city/college) and conversation starters
      contactCards.some((card) => card.name === "Icebreakers") &&
      contactData?.data && (
        <ContactIcebreakersCard
          key="icebreakers"
          data={contactData.data}
          contactId={selectedContactId}
        />
      ),

      // Communication style card
      personalityInsightsData?.data &&
      contactCards.some((card) => card.name === "Communication Style") && (
        <ContactCommunicationCard
          key="communication"
          data={personalityInsightsData.data}
        />
      ),

      // What to say card
      personalityInsightsData?.data &&
      contactCards.some((card) => card.name === "What to Say") && (
        <ContactWhatToSayCard
          key="what-to-say"
          data={personalityInsightsData.data}
        />
      ),

      // What not to say card
      personalityInsightsData?.data &&
      contactCards.some((card) => card.name === "What Not to Say") && (
        <ContactWhatNotToSayCard
          key="what-not-to-say"
          data={personalityInsightsData.data}
        />
      ),

    ].filter(Boolean);
  };

  // Get email-related cards
  const getEmailCards = () => {
    if (!contactData?.data) return [];

    return [
      // Email personalization card - hide if both APIs failed
      contactCards.some((card) => card.name === "Email Personalization") &&
      personalityInsightsData?.data &&
      !apisHaveFailed && (
        <EmailPersonalizationCard
          key="email-personalization"
          contactId={contactData?.data?.id}
        />
      ),

    ].filter(Boolean);
  };

  // Get outreach-related cards (DMs, emails, past meetings, email personalization)
  const getOutreachCards = () => {
    if (!contactData?.data && !selectedContactId) return [];

    const outreachCards = [] as JSX.Element[];

    // DMs card - repositioned to top of right columns; only show when LinkedIn URL is available
    if (
      contactCards.some((card) => card.name === "DMs") &&
      (selectedContactId || contactData?.data?.id) &&
      (contactData?.data?.linkedin_url || linkedinFromList)
    ) {
      const dmsCardId = 'dms';
      const dmsLoadingState = cardStates[dmsCardId];

      // Start loading if not already started
      if (!dmsLoadingState) {
        const dmsConfig = cardConfigs.find(config => config.id === dmsCardId);
        if (dmsConfig) {
          startCardLoading(dmsCardId, dmsConfig);
        }
      }

      outreachCards.push(
        <ContactDMsCard
          key="contact-dms"
          contactId={selectedContactId || contactData?.data?.id || ""}
          linkedinUrl={contactData?.data?.linkedin_url || linkedinFromList}
          loadingState={dmsLoadingState}
          apisHaveFailed={apisHaveFailed}
          onLoadingComplete={(data) => handleCardDataComplete(dmsCardId, data)}
          onLoadingError={(error) => failCardLoading(dmsCardId, error)}
        />
      );
    }

    // Unified Timeline Feed (replaces InteractionHistoryCard, ContactEmailsCard, ContactPastMeetingsCard)
    // Skip here when already shown as first card in personal info (non-enriched contacts).
    if (!showTimelineFirst && contactCards.some((card) => card.name === "Interaction History") && (selectedContactId || contactData?.data?.id)) {
      const cId = selectedContactId || contactData?.data?.id || '';
      outreachCards.push(
        <ContactTimelineFeed
          key="contact-timeline-feed"
          contactId={cId}
          contactName={contactData?.data?.display_name}
          contactAvatarUrl={contactData?.data?.profile_pic || undefined}
          contactEmail={contactData?.data?.email}
          contactEmails={contactEmailList}
          outreachCooldown={outreachCooldown}
          onMeetingClick={onMeetingClick}
        />
      );
    }

    // Dynamic Email card
    if (contactData?.data?.id) {
      outreachCards.push(
        <DynamicEmailCard
          key="dynamic-email"
          personId={contactData?.data?.id}
          contactName={contactData?.data?.display_name}
        />
      );
    }

    // Email, email personalization, and past meetings cards
    outreachCards.push(...getEmailCards());

    return outreachCards;
  };

  // Render prospecting intelligence as 3 equal columns:
  // Col1: Timeline feed | Col2: DMs + Emails + Past Meetings | Col3: Dynamic Email + Personalization + rest
  const renderProspectingColumns = () => {
    if (!contactData?.data && !selectedContactId) return null;

    const contactId = selectedContactId || contactData?.data?.id || '';
    const contactEmail = contactData?.data?.email || email || '';

    const interactionHistoryEnabled = contactCards.some((card) => card.name === "Interaction History");

    const dmsEnabled =
      contactCards.some((card) => card.name === "DMs") &&
      contactId &&
      (contactData?.data?.linkedin_url || linkedinFromList);
    const dmsCardId = 'dms';
    const dmsLoadingState = cardStates[dmsCardId];
    if (dmsEnabled && !dmsLoadingState) {
      const dmsConfig = cardConfigs.find(config => config.id === dmsCardId);
      if (dmsConfig) startCardLoading(dmsCardId, dmsConfig);
    }

    // --- Col 2: DMs + Emails + Past Meetings ---
    const col2Cards: JSX.Element[] = [];

    if (dmsEnabled) {
      col2Cards.push(
        <div key="contact-dms" className="mb-4">
          <ContactDMsCard
            contactId={contactId}
            linkedinUrl={contactData?.data?.linkedin_url || linkedinFromList}
            loadingState={dmsLoadingState}
            apisHaveFailed={apisHaveFailed}
            onLoadingComplete={(data) => handleCardDataComplete(dmsCardId, data)}
            onLoadingError={(error) => failCardLoading(dmsCardId, error)}
          />
        </div>
      );
    }
    if (contactEmail) {
      col2Cards.push(
        <div key="contact-emails" className="mb-4">
          <ContactEmailsCard contactEmail={contactEmail} contactEmails={contactEmailList} />
        </div>
      );
      col2Cards.push(
        <div key="contact-past-meetings" className="mb-4">
          <ContactPastMeetingsCard emailId={contactEmail} contactEmails={contactEmailList} onMeetingClick={onMeetingClick} />
        </div>
      );
    }

    // --- Col 3: Dynamic Email + Email Personalization + rest ---
    const col3Cards: JSX.Element[] = [];

    if (contactData?.data?.id) {
      col3Cards.push(
        <div key="dynamic-email" className="mb-4">
          <DynamicEmailCard
            personId={contactData.data.id}
            contactName={contactData.data.display_name}
          />
        </div>
      );
    }
    if (
      contactCards.some((card) => card.name === "Email Personalization") &&
      personalityInsightsData?.data &&
      !apisHaveFailed
    ) {
      col3Cards.push(
        <div key="email-personalization" className="mb-4">
          <EmailPersonalizationCard contactId={contactData?.data?.id} />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Col 1: Timeline — sticky, scrolls internally */}
        <div className="sticky top-0 h-[calc(100vh-10rem)] flex flex-col">
          {interactionHistoryEnabled && contactId && (
            <ContactTimelineFeed
              contactId={contactId}
              contactName={contactData?.data?.display_name}
              contactAvatarUrl={contactData?.data?.profile_pic || undefined}
              contactEmail={contactEmail}
              contactEmails={contactEmailList}
              outreachCooldown={outreachCooldown}
              onMeetingClick={onMeetingClick}
            />
          )}
        </div>
        {/* Col 2: DMs + Emails + Past Meetings — scrolls with page */}
        <div>{col2Cards}</div>
        {/* Col 3: Dynamic Email + Personalization + rest — scrolls with page */}
        <div>{col3Cards}</div>
      </div>
    );
  };

  // Get all cards (used for previous layouts; now only used for fallback views)
  const getAllCards = () => {
    // Check if we need to show a skeleton card for personality insights
    const showPersonalitySkeleton =
      (!personalityInsightsData?.data || isEnrichmentLoading || waitForEnrichmentApi || isWaitingForEnrichmentData) && contactData?.data;

    // Create card arrays
    const personalInfoCards = getPersonalInfoCards();
    const professionalInfoCards = getProfessionalInfoCards();
    const personalityCards = getPersonalityInsightsCards();
    const communicationCards = getCommunicationCards();
    const socialMediaCards = getSocialMediaCards();

    // Final cards array - we'll construct this carefully to control column placement
    const allCards = [];

    // Force column distribution by adding placeholder cards
    // The Masonry layout fills columns from top to bottom, not left to right

    // Add cards that should appear in the first column
    if (personalInfoCards.length > 0) {
      allCards.push(...personalInfoCards);

      // Add a placeholder card to ensure the skeleton card appears in the second column
      if (showPersonalitySkeleton) {
        allCards.push(
          <div
            key="placeholder-1"
            className="h-0 w-0"
            style={{ order: personalInfoCards.length + 1 }}
          />
        );
      }
    }

    // Add cards that should appear in the second column
    if (professionalInfoCards.length > 0) {
      allCards.push(...professionalInfoCards);

      // If we have a skeleton card, place it in the second column
      if (showPersonalitySkeleton) {
        allCards.push(
          <div
            key="personality-loading"
            className="bg-teams-hover rounded-lg shadow-sm p-3 border border-teams-divider flex flex-col animate-pulse"
            style={{ order: professionalInfoCards.length + 50 }} // Use CSS order to help control placement
          >
            <div className="flex items-center mb-2">
              <div className="h-4 w-5 bg-teams-skeleton rounded-md mr-2"></div>
              <div className="h-3 w-1/4 bg-teams-skeleton rounded"></div>
            </div>
            <div className="text-xs text-teams-foreground mb-2">
              Personality data is loading, this may take a few moments
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-4/5 bg-teams-skeleton rounded"></div>
              <div className="h-2 w-2/3 bg-teams-skeleton rounded"></div>
            </div>
          </div>
        );
      }
    }

    // Add remaining cards
    if (socialMediaCards.length > 0) allCards.push(...socialMediaCards);

    return allCards;
  };

  // Get social media cards
  const getSocialMediaCards = () => {
    return [
      // LinkedIn posts card
      linkedInPostsData &&
      contactCards.some((card) => card.name === "Recent LinkedIn Posts") && (
        <LinkedInPostsCard
          key="linkedin-posts"
          posts={Array.isArray(linkedInPostsData) ? linkedInPostsData : []}
        />
      ),
    ].filter(Boolean);
  };

  // Get Icebreakers card (used in Personal intelligence)
  const getIcebreakersCard = () => {
    return [
      contactCards.some((card) => card.name === "Icebreakers") &&
      contactData?.data && (
        <ContactIcebreakersCard
          key="icebreakers"
          data={contactData.data}
          contactId={selectedContactId}
        />
      ),
    ].filter(Boolean);
  };

  // Aggregate cards for Personal intelligence tab
  const getPersonalIntelligenceCards = () => {
    const personalInfoCards = getPersonalInfoCards();
    const professionalInfoCards = getProfessionalInfoCards();
    const socialMediaCards = getSocialMediaCards();

    return [
      ...personalInfoCards,
      ...professionalInfoCards,
      ...socialMediaCards,
    ];
  };

  // Wrong Profile card - rendered as the very last card in Personal Intelligence
  const getWrongProfileCard = () => {
    if (!contactData?.data?.linkedin_url && !linkedinFromList) return [];
    return [
      <WrongProfileCard
        key="wrong-profile"
        contactId={selectedContactId || ""}
        linkedinUrl={contactData?.data?.linkedin_url || linkedinFromList || ""}
        personId={contactData?.data?.id || ""}
        onProfileUpdated={handleRefresh}
      />,
    ];
  };

  // Aggregate cards for Behavioral intelligence tab
  const getBehavioralIntelligenceCards = () => {
    const personalityCards = getPersonalityInsightsCards();
    const communicationCards = getCommunicationCards();

    return [...personalityCards, ...communicationCards];
  };

  // Aggregate all cards for first load
  const getAllContactCards = () => {
    const personalIntelligenceCards = getPersonalIntelligenceCards();
    const behavioralIntelligenceCards = getBehavioralIntelligenceCards();
    const outreachCards = getOutreachCards();

    return [
      ...personalIntelligenceCards,
      ...behavioralIntelligenceCards,
      ...outreachCards,
      ...getWrongProfileCard(),
    ];
  };

  // Get cards/content based on active tab
  const getActiveTabCards = () => {
    // If G010 error, only show Personal Intelligence cards
    if (showOnlyPersonalIntelligence) {
      return [...getPersonalIntelligenceCards(), ...getWrongProfileCard()];
    }

    if (activeTab === "ask vivi") {
      return (
        <AskViviContact
          contactId={selectedContactId || ""}
          personId={contactData?.data?.id}
          contactName={contactData?.data?.display_name}
          contactEmail={contactData?.data?.email}
          contactEmails={contactEmailList}
        />
      );
    }

    // On first load, show all cards
    if (isFirstLoad) {
      return getAllContactCards();
    }

    switch (activeTab) {
      case "personal intelligence":
        return [...getPersonalIntelligenceCards(), ...getWrongProfileCard()];
      case "behavioral intelligence":
        return getBehavioralIntelligenceCards();
      case "prospecting intelligence":
        return getOutreachCards();
      default:
        return [...getPersonalIntelligenceCards(), ...getWrongProfileCard()];
    }
  };

  // Get skeleton cards based on active tab for loading state
  const getActiveTabSkeletons = () => {
    // For prospecting intelligence, use the new loading system instead of old skeletons
    if (activeTab === "prospecting intelligence") {
      return null; // Let getOutreachCards() handle skeletons with timeout protection
    }

    switch (activeTab) {
      case "ask vivi":
        return null; // Ask Vivi has its own loading state
      case "personal intelligence":
        return <PersonalIntelligenceSkeletons />;
      case "behavioral intelligence":
        return <BehavioralIntelligenceSkeletons />;
      default:
        return <PersonalIntelligenceSkeletons />;
    }
  };

  // Inline derived flag: covers the one-render gap between externalLoading going false
  // and waitForEnrichmentApi state updating — 74683A13 API is called by Dashboard in the
  // background after basic load, so externalLoading goes false while enrichment is still pending.
  const isWaitingForEnrichmentData =
    contactData !== undefined &&
    !externalLoading &&
    !loading &&
    !isEnrichmentLoading &&
    !personalityInsightsData?.data &&
    !apisHaveFailed;

  // Check if cards should show skeletons (loading but want to show tab structure)
  // isNewContactLoading is a data-driven flag that stays true until contactData?.data
  // actually arrives, regardless of Dashboard's shared loading state timing issues.
  // IMPORTANT: Once contactData?.data is available (74683A13 responded), do NOT show
  // full-page skeletons. Individual card functions already handle per-card skeleton
  // loading for 391ECA2F-dependent cards (personality, communication, etc.).
  const hasContactData = !!contactData?.data;
  const shouldShowSkeletons = (isNewContactLoading || loading || externalLoading) && !hasContactData && !isSubmittingEdit && !apisHaveFailed && !showOnlyPersonalIntelligence && activeTab !== "prospecting intelligence";

  // Show skeleton immediately when navigating to a new contact from any path
  // (e.g. org chart, ELT, deal contacts). isNewContactLoading stays true until
  // the 74683A13 API actually responds with data (data-driven, not timing-dependent).
  useEffect(() => {
    if (!selectedContactId) return;
    if (selectedContactId !== prevSelectedContactIdRef.current) {
      prevSelectedContactIdRef.current = selectedContactId;
      sawExternalLoadingTrueRef.current = false;
      setIsNewContactLoading(true);
      setLoading(true);
    }
  }, [selectedContactId]);

  // Clear isNewContactLoading when the 74683A13 API responds with actual data,
  // or when Dashboard's fetch cycle completes without producing data (no-email/no-LinkedIn case).
  useEffect(() => {
    if (!isNewContactLoading) return;

    // Track whether externalLoading was ever true during this loading cycle
    if (externalLoading) {
      sawExternalLoadingTrueRef.current = true;
    }

    // Primary: clear when actual contact data arrives from 74683A13
    if (contactData?.data) {
      setIsNewContactLoading(false);
      return;
    }

    // Secondary: clear when Dashboard's fetch cycle completed (externalLoading went true→false)
    // but no data arrived — e.g. contact has no email/LinkedIn, so 74683A13 was never called.
    if (sawExternalLoadingTrueRef.current && !externalLoading) {
      setIsNewContactLoading(false);
      return;
    }

    // Safety valve: if the contact has no email AND no LinkedIn, Dashboard's fetchContactData
    // returns early without calling 74683A13, so no data will ever arrive. Clear once all
    // loading indicators have settled to avoid showing skeletons indefinitely.
    if (!email && !linkedinFromList && !externalLoading && !loading) {
      setIsNewContactLoading(false);
      return;
    }

    // Tertiary: clear on terminal states
    if (showOnlyPersonalIntelligence || apisHaveFailed) {
      setIsNewContactLoading(false);
    }
  }, [isNewContactLoading, externalLoading, contactData, showOnlyPersonalIntelligence, apisHaveFailed, email, linkedinFromList, loading]);

  // Handle initial data loading with new caching system
  useEffect(() => {
    const handleInitialLoad = async () => {
      // If contactData is already provided (or null while parent is loading), use external loading state
      if (contactData !== undefined) {
        setLoading(false);
        return;
      }

      // Check if we have a contact ID to fetch data for
      if (!selectedContactId) {
        setLoading(false);
        return;
      }

      try {
        // Check for cached API data first using contact ID
        const cachedApiData = await getContactApiCache(selectedContactId);

        if (cachedApiData) {
          console.log(
            `ContactTabularView: Found cached API data for contact ID ${selectedContactId}, notifying parent to use cache`
          );

          // We have cached data - let the parent component know it can use cached data
          if (onRefreshContact) {
            // Pass false to indicate we don't need to force refresh from API
            onRefreshContact(false);
          }

          setLoading(false);
        } else {
          console.log(
            `ContactTabularView: No cached API data found for contact ID ${selectedContactId}, requesting fresh data`
          );

          // No cached data - show loading and request fresh data
          setLoading(true);

          if (onRefreshContact) {
            // Pass true to indicate we need to fetch from API
            onRefreshContact(true);
          }
        }
      } catch (error) {
        console.error(
          `ContactTabularView: Error checking API cache for contact ID ${selectedContactId}:`,
          error
        );

        // If error occurs while checking cache, show loading and fetch from API
        setLoading(true);

        if (onRefreshContact) {
          onRefreshContact(true);
        }
      }
    };

    handleInitialLoad();
  }, [contactData, selectedContactId, onRefreshContact]);

  // Show loading state when loading is true (regardless of contactData value)
  // For form submission, show centered spinner. For data loading, show skeleton cards.
  if (isSubmittingEdit) {
    return (
      <div
        className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${showContactDetailsPanel ? "w-full" : ""
          }`}
      >
        <ContactHeader
          title={selectedItemName}
          onToggleDetails={onToggleDetails}
          onRefresh={handleRefresh}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
          showRolePlayIcon={hasRolePlayCard}
          onAddToOrgChart={handleAddToOrgChart}
          isAddToOrgChartDisabled={isAddToOrgChartDisabled}
          onAddToOrgChartDisabledClick={() => {
            toast({
              title: "Company information required",
              description: "Please add an email ID for this contact to fetch company details",
              variant: "destructive",
            });
          }}
          isAddingToOrg={isAddingToOrg}
          isCheckingOrgChart={isFetchingCompanyInfo || isOrgChartStatusLoading}
          isInMyOrgChart={isInMyOrgChart}
          crmRedirectUrl={crmRedirectUrl}
          providerId={providerId}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8 max-w-md">
            <div className="mb-4">
              <SyncLoader color="#4F46E5" size={8} margin={2} />
            </div>
            <h3 className="text-xs font-semibold mb-2 text-teams-foreground">
              Updating Contact
            </h3>
            <p className="text-xs text-muted-foreground">
              Saving changes and refreshing contact data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show "not found" when no contact ID could be resolved after all loading settled
  if (!selectedContactId && !loading && !isNewContactLoading && !externalLoading) {
    return (
      <div className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${showContactDetailsPanel ? "w-full" : ""}`}>
        <ContactHeader
          title=""
          onToggleDetails={onToggleDetails}
          onRefresh={handleRefresh}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
          showRolePlayIcon={false}
          onAddToOrgChart={handleAddToOrgChart}
          isAddToOrgChartDisabled={true}
          onAddToOrgChartDisabledClick={() => {}}
          isAddingToOrg={false}
          isInMyOrgChart={false}
          crmRedirectUrl={crmRedirectUrl}
          providerId={providerId}
        />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm font-medium text-muted-foreground">Contact not found</p>
        </div>
      </div>
    );
  }

  // Show skeleton cards within tab structure when loading data
  if (shouldShowSkeletons && activeTab !== "ask vivi") {
    return (
      <div
        className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${showContactDetailsPanel ? "w-full" : ""
          }`}
      >
        <ContactHeader
          title={selectedItemName}
          onToggleDetails={onToggleDetails}
          onRefresh={handleRefresh}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
          showRolePlayIcon={hasRolePlayCard}
          onAddToOrgChart={handleAddToOrgChart}
          isAddToOrgChartDisabled={isAddToOrgChartDisabled}
          onAddToOrgChartDisabledClick={() => {
            toast({
              title: "Company information required",
              description: "Please add an email ID for this contact to fetch company details",
              variant: "destructive",
            });
          }}
          isAddingToOrg={isAddingToOrg}
          isCheckingOrgChart={isFetchingCompanyInfo || isOrgChartStatusLoading}
          isInMyOrgChart={isInMyOrgChart}
          crmRedirectUrl={crmRedirectUrl}
          providerId={providerId}
        />

        {/* Tabs with skeleton state */}
        <div className="flex-shrink-0 flex px-4 pt-2 bg-teams-background border-b border-teams-divider overflow-x-auto">
          {contactTabs
            .filter((tabCard) => {
              // If G010 error, only show Personal Intelligence tab
              if (showOnlyPersonalIntelligence) {
                return tabCard.name.toLowerCase() === "personal intelligence";
              }
              return true;
            })
            .map((tabCard) => {
              const tabName = tabCard.name.toLowerCase();
              return (
                <button
                  key={`${tabCard.id}-${tabCard.name}-${tabCard.showSequence}`}
                  className={`
                px-3 py-2 font-medium text-sm relative overflow-visible
                rounded-t-lg min-w-0
                ${activeTab === tabName
                      ? "dark:text-white text-black bg-teams-selected font-semibold"
                      : "text-teams-foreground dark:hover:text-white hover:bg-teams-hover"
                    }
                focus:outline-none focus:ring-0 mx-0 first:ml-0 last:mr-0 flex-shrink
                ${(loading || externalLoading || isSubmittingEdit) && !hasContactData ? 'opacity-50 cursor-not-allowed' : ''}
              `}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleTabChange(tabName);
                  }}
                  disabled={(loading || externalLoading || isSubmittingEdit) && !hasContactData}
                >
                  <span
                    className="relative z-10 capitalize block"
                  >
                    {tabCard.name}
                  </span>
                </button>
              );
            })}
        </div>

        {/* Enrichment Loading Banner - flush below tabs, no margin (skeleton path) */}
        {showEnrichmentBanner && (
          <div className="w-full bg-blue-50 dark:bg-blue-900/30 border-b border-blue-200 dark:border-blue-800 shadow-sm">
            <div className="max-w-full px-6 py-3">
              <div className="flex items-center justify-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-5 w-5 text-blue-500 dark:text-blue-400" role="status">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-blue-800 dark:text-blue-200">
                    {ENRICHMENT_LOADING_MESSAGES[enrichmentMessageIndex]}
                  </p>
                  {isContactLongLoading && (
                    <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-1">
                      This may take up to a few minutes. Please wait...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Skeleton cards content - shown during loading */}
        {shouldShowSkeletons && (
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="transition-opacity duration-300 ease-in-out">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
                {getActiveTabSkeletons()}
              </div>
              {/* Show Contact Information + data cards below skeletons while tabs are loading */}
              <div className="mt-4 max-w-6xl mx-auto space-y-4">
                {(contactData?.data || email) && contactCards.some((card) => card.name === "Contact Information") && (
                  <ContactInfoCard
                    data={{
                      ...contactData?.data,
                      email: contactData?.data?.email || email || '',
                      ...(phone ? { phone } : {}),
                    } as ContactData}
                  />
                )}
                {selectedContactId && contactCards.some((card) => card.name === "Interaction History") && (
                  <ContactTimelineFeed
                    contactId={selectedContactId}
                    contactName={contactData?.data?.display_name}
                    contactAvatarUrl={contactData?.data?.profile_pic || undefined}
                    contactEmail={contactData?.data?.email || email}
                    contactEmails={contactEmailList}
                    outreachCooldown={outreachCooldown}
                    onMeetingClick={onMeetingClick}
                  />
                )}
                {(contactData?.data?.email || email) && contactCards.some((card) => card.name === "Interaction History") && (
                  <ContactPastMeetingsCard emailId={contactData?.data?.email || email || ''} onMeetingClick={onMeetingClick} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show the Edit Contact button if contactData is null and not loading
  // isNewContactLoading guards against showing this fallback while 74683A13 is still in flight
  if (contactData === null && !externalLoading && !isNewContactLoading) {
    console.log("ContactTabularView: Taking DEFAULT CONTACT DATA path");
    console.log("contactCards: ", contactCards);
    console.log("selectedContactId:", selectedContactId);
    console.log("linkedinFromList:", linkedinFromList);

    // Create default contact data with all required fields
    const defaultContactData: ContactData = {
      id: "",
      first_name: selectedItemName?.split(" ")[0] || "",
      last_name: selectedItemName?.split(" ").slice(1).join(" ") || "",
      display_name: selectedItemName || "No Name",
      email: email || "",
      phone: phone || "",
      email_ids: [],
      bio: "",
      birth_date: "",
      birth_year: "",
      gender: "",
      linkedin_about: "",
      linkedin_url: linkedinFromList || "",
      profile_pic: "",
      current_work: {
        company_name: "",
        position: "No designation available",
        domain: "",
        twitter: "",
        facebook: "",
        from: "",
        id: "",
        is_current: false,
        linkedin: "",
        role: "",
        to: "",
      },
      education_list: [],
      languages: [],
      place_list: [],
      work_list: [],
    };

    // Create the data structure expected by ContactBasicInfoCard
    const contactBasicInfoData = {
      data: defaultContactData,
      status_code: 200,
      success: true,
      message: "",
    };

    return (
      <div
        className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${showContactDetailsPanel ? "w-full" : ""
          }`}
      >
        <ContactHeader
          title={selectedItemName}
          onToggleDetails={onToggleDetails}
          onRefresh={handleRefresh}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
          showRolePlayIcon={hasRolePlayCard}
          onAddToOrgChart={handleAddToOrgChart}
          isAddToOrgChartDisabled={isAddToOrgChartDisabled}
          onAddToOrgChartDisabledClick={() => {
            toast({
              title: "Company information required",
              description: "Please add an email ID for this contact to fetch company details",
              variant: "destructive",
            });
          }}
          isAddingToOrg={isAddingToOrg}
          isCheckingOrgChart={isFetchingCompanyInfo || isOrgChartStatusLoading}
          isInMyOrgChart={isInMyOrgChart}
          crmRedirectUrl={crmRedirectUrl}
          providerId={providerId}
        />

        {/* Tabs with styling similar to CompanyTabularView */}
        <div className="sticky top-0 z-10 flex px-4 pt-2 bg-teams-background border-b border-teams-divider overflow-x-auto">
          <TooltipProvider>
            {contactTabs.map((tabCard) => {
              const tabName = tabCard.name.toLowerCase();
              const isTabDisabled = ((loading || externalLoading) && !hasContactData) || isSubmittingEdit;
              return (
                <Tooltip key={`${tabCard.id}-${tabCard.name}-${tabCard.showSequence}`}>
                  <TooltipTrigger asChild>
                    <span className="inline-block">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleTabChange(tabName);
                        }}
                        className={`
                        px-3 py-2 font-medium text-sm relative overflow-visible
                        rounded-t-lg min-w-0
                        ${activeTab === tabName
                            ? "dark:text-white text-black bg-teams-selected font-semibold"
                            : "text-teams-foreground dark:hover:text-white hover:bg-teams-hover"
                          }
                        focus:outline-none focus:ring-0 mx-0 first:ml-0 last:mr-0 flex-shrink
                        ${isTabDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                        disabled={isTabDisabled}
                      >
                        <span className="relative z-10 capitalize block">
                          {tabCard.name}
                        </span>
                      </button>
                    </span>
                  </TooltipTrigger>
                  {isTabDisabled && (
                    <TooltipContent side="bottom">
                      <p>Loading your contact data, hang tight...</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Masonry
              breakpointCols={{
                default: 3,
                1536: 3,
                1280: 2,
                768: 1,
              }}
              className="flex -ml-4 w-auto"
              columnClassName="pl-4 bg-clip-padding"
            >
              {/* Not-enriched contact: Basic Info with Timeline directly below it in the first column */}
              <div className="mb-4 flex flex-col gap-4">
                <ContactBasicInfoCard
                  data={contactBasicInfoData}
                  outreachCooldown={outreachCooldown}
                  headerSlot={stageControl}
                />
                {contactCards.some((card) => card.name === "Interaction History") &&
                  selectedContactId && (
                    <ContactTimelineFeed
                      contactId={selectedContactId}
                      contactName={contactData?.data?.display_name}
                      contactAvatarUrl={contactData?.data?.profile_pic || undefined}
                      contactEmail={email}
                      contactEmails={contactEmailList}
                      outreachCooldown={outreachCooldown}
                      onMeetingClick={onMeetingClick}
                    />
                  )}
              </div>
              <div className="mb-4">
                <ContactInfoCard
                  data={defaultContactData}
                  onEdit={!contactData ? handleOpenEditContact : undefined}
                  isEditable={!contactData}
                />
              </div>

              {/* DMs card - only show when LinkedIn URL is available */}
              {activeTab === "prospecting intelligence" &&
                contactCards.some((card) => card.name === "DMs") &&
                selectedContactId &&
                (defaultContactData.linkedin_url || linkedinFromList) && (
                  <div className="mb-4">
                    <ContactDMsCard
                      contactId={selectedContactId}
                      linkedinUrl={defaultContactData.linkedin_url || linkedinFromList}
                      apisHaveFailed={apisHaveFailed}
                      onLoadingComplete={(data) => handleCardDataComplete('dms', data)}
                      onLoadingError={(error) => failCardLoading('dms', error)}
                    />
                  </div>
                )}

              {defaultContactData.email &&
                contactCards.some((card) => card.name === "Interaction History") && (
                  <div className="mb-4">
                    <ContactPastMeetingsCard emailId={defaultContactData.email} onMeetingClick={onMeetingClick} />
                  </div>
                )}

              {activeTab === "prospecting intelligence" &&
                contactCards.some(
                  (card) => card.name === "Email Personalization"
                ) &&
                personalityInsightsData?.data &&
                !apisHaveFailed && (
                  <EmailPersonalizationCard
                    key="email-personalization"
                    contactId={contactData?.data?.id}
                  />
                )}

            </Masonry>
          </div>
        </div>

        {/* Edit Contact Popup */}
        {showEditContactPopup && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-teams p-6 rounded-lg shadow-lg w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xs font-semibold">Edit Contact</h2>
                <button
                  onClick={handleCloseEditContact}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form className="space-y-4" onSubmit={handleSubmitContactEdit}>
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium"
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    defaultValue={contactBasicInfoData?.data?.first_name || ""}
                    disabled={isSubmittingEdit}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium"
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    defaultValue={contactBasicInfoData?.data?.last_name || ""}
                    disabled={isSubmittingEdit}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    defaultValue={contactBasicInfoData?.data?.email || email || ""}
                    disabled={isSubmittingEdit}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="linkedin"
                    className="block text-sm font-medium"
                  >
                    LinkedIn URL <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      id="linkedin"
                      name="linkedin"
                      className="flex-1 p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                      defaultValue={
                        contactBasicInfoData?.data?.linkedin_url || linkedinFromList || ""
                      }
                      required
                      disabled={isSubmittingEdit}
                    />
                    <button
                      type="button"
                      title="Search LinkedIn"
                      onClick={() => {
                        const fnRaw = (document.getElementById('firstName') as HTMLInputElement)?.value || '';
                        const lnRaw = (document.getElementById('lastName') as HTMLInputElement)?.value || '';
                        const em = (document.getElementById('email') as HTMLInputElement)?.value || '';
                        const fn = fnRaw.includes('@') ? fnRaw.split('@')[0] : fnRaw;
                        const ln = lnRaw.includes('@') ? lnRaw.split('@')[0] : lnRaw;
                        const domain = em.includes('@') ? em.split('@')[1] : '';
                        const keywords = [fn, ln, domain].filter(Boolean).join(' ');
                        if (keywords.trim()) {
                          window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`, '_blank');
                        }
                      }}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded border border-teams-divider bg-teams-hover hover:bg-teams-icon-hover hover:text-white text-teams-foreground teams-transition"
                    >
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="designation"
                    className="block text-sm font-medium"
                  >
                    Designation
                  </label>
                  <input
                    type="text"
                    id="designation"
                    name="designation"
                    className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    defaultValue={
                      contactBasicInfoData?.data?.current_work?.position || ""
                    }
                    disabled={isSubmittingEdit}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium"
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    defaultValue={contactBasicInfoData?.data?.phone || phone || ""}
                    placeholder="+1 (555) 123-4567"
                    maxLength={20}
                    disabled={isSubmittingEdit}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">Industry</label>
                  <Popover
                    open={industryPopoverOpen}
                    onOpenChange={(open) => {
                      setIndustryPopoverOpen(open);
                      if (open) {
                        setIndustrySearch("");
                        setFilteredIndustries(industries);
                      }
                    }}
                  >
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        disabled={isSubmittingEdit}
                        className={cn(
                          "w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between text-sm",
                          !selectedIndustry && "text-muted-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {selectedIndustry
                            ? selectedIndustry.name
                            : "Select industry..."}
                        </div>
                        <div className="flex self-center">
                          {isLoadingIndustries ? (
                            <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
                          ) : (
                            <ChevronsUpDown className="h-4 w-4 opacity-50" />
                          )}
                        </div>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command className="w-full">
                        <CommandInput
                          placeholder="Search industries..."
                          className="h-9"
                          value={industrySearch}
                          onValueChange={handleIndustrySearch}
                        />
                        <CommandList>
                          <CommandEmpty>
                            {isLoadingIndustries ? (
                              <div className="flex items-center justify-center p-4">
                                <div className="w-5 h-5 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
                              </div>
                            ) : (
                              <div className="py-2 px-4 text-sm text-muted-foreground">
                                <div>No matching industries found</div>
                                {industrySearch.trim() && (
                                  <button
                                    type="button"
                                    onClick={handleCreateCustomIndustry}
                                    className="mt-2 text-primary hover:underline text-xs"
                                  >
                                    Create "{industrySearch.trim()}"
                                  </button>
                                )}
                              </div>
                            )}
                          </CommandEmpty>
                          <CommandGroup>
                            {filteredIndustries.map((industry) => (
                              <CommandItem
                                key={industry.id}
                                value={industry.name}
                                onSelect={() => handleSelectIndustry(industry)}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedIndustry?.id === industry.id
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {industry.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                  <button
                    type="button"
                    onClick={handleCloseEditContact}
                    disabled={isSubmittingEdit}
                    className="px-4 py-2 border border-teams-divider rounded-md hover:bg-teams-hover teams-transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingEdit}
                    className="px-4 py-2 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSubmittingEdit && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {isSubmittingEdit ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  console.log("ContactTabularView: Taking MAIN RENDER path");
  console.log("contactData:", contactData ? "exists" : "null/undefined");
  console.log("selectedContactId:", selectedContactId);
  console.log("externalLoading:", externalLoading);

  return (
    <div
      className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${showContactDetailsPanel ? "w-full" : ""
        }`}
    >
      <ContactHeader
        title={selectedItemName}
        onToggleDetails={onToggleDetails}
        onRefresh={handleRefresh}
        onToggleContactList={onToggleContactList}
        isContactListCollapsed={isContactListCollapsed}
        showRolePlayIcon={hasRolePlayCard}
        onAddToOrgChart={handleAddToOrgChart}
        isAddToOrgChartDisabled={isAddToOrgChartDisabled}
        onAddToOrgChartDisabledClick={() => {
          toast({
            title: "Company information required",
            description: "Please add an email ID for this contact to fetch company details",
            variant: "destructive",
          });
        }}
        isAddingToOrg={isAddingToOrg}
        isInMyOrgChart={isInMyOrgChart}
        crmRedirectUrl={crmRedirectUrl}
        providerId={providerId}
      />

      {/* Tabs with styling similar to CompanyTabularView */}
      <div className="flex-shrink-0 flex flex-wrap min-w-0 px-4 pt-2 bg-teams-background border-b border-teams-divider">
        {contactTabs
          .filter((tabCard) => {
            // If G010 error, only show Personal Intelligence tab
            if (showOnlyPersonalIntelligence) {
              return tabCard.name.toLowerCase() === "personal intelligence";
            }
            return true;
          })
          .map((tabCard) => {
            const tabName = tabCard.name.toLowerCase();
            return (
              <button
                key={`${tabCard.id}-${tabCard.name}-${tabCard.showSequence}`}
                className={`
              px-3 py-2 font-medium text-sm relative overflow-visible
              rounded-t-lg min-w-0
              ${activeTab === tabName
                    ? "dark:text-white text-black bg-teams-selected font-semibold"
                    : "text-teams-foreground dark:hover:text-white hover:bg-teams-hover"
                  }
              focus:outline-none focus:ring-0 mx-0 first:ml-0 last:mr-0 flex-shrink
              ${(loading || externalLoading || isSubmittingEdit) && !hasContactData ? 'opacity-50 cursor-not-allowed' : ''}
            `}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleTabChange(tabName);
                }}
                disabled={(loading || externalLoading || isSubmittingEdit) && !hasContactData}
              >
                <span
                  className="relative z-10 capitalize block"
                >
                  {tabCard.name}
                </span>
              </button>
            );
          })}
      </div>

      {/* Enrichment Loading Banner - flush below tabs, no margin (main render path) */}
      {showEnrichmentBanner && (
        <div className="w-full bg-blue-50 dark:bg-blue-900/30 border-b border-blue-200 dark:border-blue-800 shadow-sm">
          <div className="max-w-full px-6 py-3">
            <div className="flex items-center justify-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-5 w-5 text-blue-500 dark:text-blue-400" role="status">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-blue-800 dark:text-blue-200">
                  {ENRICHMENT_LOADING_MESSAGES[enrichmentMessageIndex]}
                </p>
                {isContactLongLoading && (
                  <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-1">
                    This may take up to a few minutes. Please wait...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {contactTabs.length > 0 ? (
        activeTab === "ask vivi" ? (
          <div className="w-full h-[calc(100vh-180px)] flex flex-col">
            <div
              className="h-full transition-opacity duration-300 ease-in-out"
              style={{ opacity: loading ? 0.5 : 1 }}
            >
              {getActiveTabCards()}
            </div>
          </div>
        ) : activeTab === "prospecting intelligence" ? (
          <div className="flex-1 p-4 overflow-y-auto">
            <div
              className="transition-opacity duration-300 ease-in-out"
              style={{ opacity: loading ? 0.5 : 1 }}
            >
              {renderProspectingColumns()}
            </div>
          </div>
        ) : (
          <div className="flex-1 p-4 overflow-y-auto">
            <div
              className="transition-opacity duration-300 ease-in-out"
              style={{ opacity: loading ? 0.5 : 1 }}
            >
              <div>
                <Masonry
                  breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
                  className="flex w-auto -ml-4"
                  columnClassName="pl-4"
                >
                  {getActiveTabCards()}
                </Masonry>
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center text-teams-foreground">
            <p className="text-xs font-medium">No tabs available</p>
            <p className="text-xs mt-2 opacity-70">All contact tabs are currently disabled</p>
          </div>
        </div>
      )}

      {/* Edit Contact Popup */}
      {showEditContactPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-teams p-6 rounded-lg shadow-lg w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xs font-semibold">Edit Contact</h2>
              <button
                onClick={handleCloseEditContact}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmitContactEdit}>
              <div className="space-y-2">
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium"
                >
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.first_name || ""}
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-sm font-medium">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.last_name || ""}
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.email || email || ""}
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="linkedin" className="block text-sm font-medium">
                  LinkedIn URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="linkedin"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.linkedin_url || linkedinFromList || ""}
                  required
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="designation"
                  className="block text-sm font-medium"
                >
                  Designation
                </label>
                <input
                  type="text"
                  id="designation"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.current_work?.position || ""}
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium"
                >
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  defaultValue={contactData?.data?.phone || phone || ""}
                  placeholder="+1 (555) 123-4567"
                  maxLength={20}
                  disabled={isSubmittingEdit}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Industry</label>
                <Popover
                  open={industryPopoverOpen}
                  onOpenChange={(open) => {
                    setIndustryPopoverOpen(open);
                    if (open) {
                      setIndustrySearch("");
                      setFilteredIndustries(industries);
                    }
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      disabled={isSubmittingEdit}
                      className={cn(
                        "w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between text-sm",
                        !selectedIndustry && "text-muted-foreground"
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {selectedIndustry
                          ? selectedIndustry.name
                          : "Select industry..."}
                      </div>
                      <div className="flex self-center">
                        {isLoadingIndustries ? (
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
                        ) : (
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        )}
                      </div>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command className="w-full">
                      <CommandInput
                        placeholder="Search industries..."
                        className="h-9"
                        value={industrySearch}
                        onValueChange={handleIndustrySearch}
                      />
                      <CommandList>
                        <CommandEmpty>
                          {isLoadingIndustries ? (
                            <div className="flex items-center justify-center p-4">
                              <div className="w-5 h-5 border-2 border-gray-300 border-t-primary rounded-full animate-spin"></div>
                            </div>
                          ) : (
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              <div>No matching industries found</div>
                              {industrySearch.trim() && (
                                <button
                                  type="button"
                                  onClick={handleCreateCustomIndustry}
                                  className="mt-2 text-primary hover:underline text-xs"
                                >
                                  Create "{industrySearch.trim()}"
                                </button>
                              )}
                            </div>
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {filteredIndustries.map((industry) => (
                            <CommandItem
                              key={industry.id}
                              value={industry.name}
                              onSelect={() => handleSelectIndustry(industry)}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedIndustry?.id === industry.id
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {industry.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={handleCloseEditContact}
                  disabled={isSubmittingEdit}
                  className="px-4 py-2 border border-teams-divider rounded-md hover:bg-teams-hover teams-transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="px-4 py-2 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmittingEdit && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                  {isSubmittingEdit ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

