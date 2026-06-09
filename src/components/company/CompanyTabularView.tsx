import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";

// Card interfaces for the API response
interface CardFeature {
  id: string;
  name: string;
}

interface CardCustomer {
  id: string;
  name: string;
}

interface Card {
  id: string;
  name: string;
  feature: CardFeature;
  customer: CardCustomer;
}
import OrgChartPopup from "@/components/OrgChartPopup";
import Masonry from "react-masonry-css";
import CompanyHeader from "./CompanyHeader";
import CompanyOverviewCard from "../cards/CompanyOverviewCard";
import HistoryCard from "../cards/HistoryCard";
import BrandingCard from "../cards/BrandingCard";
import { HeadquartersCard } from "../cards/HeadquartersCard";
import { OtherOfficesCard } from "../cards/OtherOfficesCard";
import AllLocationsCard from "../cards/AllLocationsCard";
import IndustriesAndSpecialtiesCard from "../cards/IndustriesAndSpecialtiesCard";
import { RecentOrgChangesCard } from "../cards/RecentOrgChangesCard";
import PeopleYouKnowCard from "../cards/PeopleYouKnowCard";
import InfluencersCard from "../cards/InfluencersCard";
import AchievementsCard from "../cards/AchievementsCard";
import { NewsCard } from "../cards/NewsCard";
import IndustryNewsCard from "../cards/IndustryNewsCard";
import { XNewsCard } from "../cards/XNewsCard";
import { LinkedInNewsCard } from "../cards/LinkedInNewsCard";
import { ReputationAnalysisCard } from "../cards/ReputationAnalysisCard";
import { AnnualReportSummaryCard } from "../cards/AnnualReportSummaryCard";
import { CommunityEventsCard } from "../cards/CommunityEventsCard";
import EarningsCallCard from "../cards/EarningsCallCard";
import FinancialDataAnalysisCard from "../cards/FinancialDataAnalysisCard";
import StockPerformanceOverviewCard from "../cards/StockPerformanceOverviewCard";
import CompetitorsCard from "../cards/CompetitorsCard";
import MarketAnalysisCard from "../cards/MarketAnalysisCard";
import BusinessEcosystemCard from "../cards/BusinessEcosystemCard";
import CorporateReportsCard from "../cards/CorporateReportsCard";
import StockInfoCard from "../cards/StockInfoCard";
import StockGraphCard from "../cards/StockGraphCard";
import TickerNewsCard from "../cards/TickerNewsCard";
import FinancialOverviewCard from "../cards/FinancialOverviewCard";
import FundingEventsCard from "../cards/FundingEventsCard";
import TestimonialsCard from "../cards/TestimonialsCard";
import StrategicPrioritiesCard from "../cards/StrategicPrioritiesCard";
import MediaUpdateCard from "../cards/MediaUpdateCard";
import CorporateInfoCard from "../cards/CorporateInfoCard";
import InvestorInfoCard from "../cards/InvestorInfoCard";
// Don't import KeyPersonnelCard, as we're implementing a custom version inline
import { Building2, Users2, MoreHorizontal, User, Calendar, Network, ChevronDown, ChevronRight, X, Minimize, Maximize, Linkedin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { OrgChart } from "./orgChartComponents/OrgChart";
import { toast } from "@/hooks/use-toast";
// import CardActions from "../cards/CardActions"; // Remove if not available
import KeyPersonaIdentificationCard from "../cards/KeyPersonaIdentificationCard";
import EarningCallTranscriptsCard from "../cards/EarningCallTranscriptsCard";
import IntellectualPropertyCard from "../cards/IntellectualPropertyCard";
import DigitalPresenceCard from "../cards/DigitalPresenceCard";
import { WorkPolicyCard } from "../cards/WorkPolicyCard";
import { MAndACard } from "../cards/MAndACard";
import { RevenueSourcesCard } from "../cards/RevenueSourcesCard";
import { AskViviSimple } from "../askVivi/AskViviSimple";
import { YahooFinanceStockData, YahooFinanceNewsData, getCompany } from "@/utils/indexedDB";
import ProductsCard from "../cards/ProductsCard";
import ServicesCard from "../cards/ServicesCard";
import TechnographicsCard from "../cards/TechnographicsCard";
import YoyGrowthCard from "../cards/YOYGrowthCard";
import WorkforceCard from "../cards/WorkforceCard";
import WhyDoAnythingCard from "../cards/WhyDoAnythingCard";
import WhyNowCard from "../cards/WhyNowCard";
import WhyUsCard from "../cards/WhyUsCard";
import OrgChartCard from "../cards/OrgChartCard";
import { BoardMembersCard } from "../cards/BoardMembersCard";
import { InvestorsCard } from "../cards/InvestorsCard";
import CompanyEmailsCard from "../cards/CompanyEmailsCard";

// Define Personnel interface before using it
interface Personnel {
  id: string | number;
  name: string;
  title?: string;
  profile_pic?: string;
  email?: string;
  linked_in?: string;
  is_contact?: boolean;
  role?: string;
  persona?: string;
}

import {
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  CompanyApiResponseSetD,
  CompanyApiResponseSetE,
  CompanyApiResponseSetF,
  KeyPersonnelResponse,
  PeopleYouKnowResponse,
} from "@/types";
import PastChampionsCard from "../cards/PastChampionsCard";
import HeatMapCard from "../cards/HeatMapCard";
import LinkedInHiresCard from "../cards/LinkedInHiresCard";
import NetworkIntroCard from "../cards/NetworkIntroCard";
import InvestorIntroCard from "../cards/InvestorIntroCard";
import OrgIntroCard from "../cards/OrgIntroCard";
import PastMeetingsCard from "../cards/PastMeetingsCard";
import CompanyMeetingsTab from "./CompanyMeetingsTab";
import CompanyInsightsTab from "./CompanyInsightsTab";
import { CompanyContactsCard } from "./CompanyContactsCard";
import CompanyAssociatedContactsCard from "./CompanyAssociatedContactsCard";
import { SyncLoader } from "react-spinners";
import { API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import { getRoleColor } from "@/components/company/orgChartComponents/utils/roleUtils";
import { getPersonaColor } from "@/components/company/orgChartComponents/utils/personaUtils";
import { GoLang_Company_Url } from "@/lib/utils";
type Interval = "5m" | "15m" | "30m" | "1h" | "1d" | "1wk" | "1mo" | "3mo";

// Define tab categories
type TabCategory =
  | "all"
  | "corporate intelligence"
  | "financial intelligence"
  | "social intelligence"
  | "industry intelligence"
  | "prospecting intelligence"
  | "sales intelligence"
  | "org chart"
  | "insights"
  | "meetings"
  | "ask vivi";

// Map tab categories to URL paths
const tabToUrlMap: Record<Exclude<TabCategory, "ask vivi">, string> = {
  all: "overview",
  "corporate intelligence": "corporateIntelligence",
  "financial intelligence": "financialIntelligence",
  "social intelligence": "socialIntelligence",
  "industry intelligence": "industryIntelligence",
  "prospecting intelligence": "prospectingIntelligence",
  "sales intelligence": "salesIntelligence",
  "org chart": "orgChart",
  "insights": "insights",
  "meetings": "meetings",
};

// Map URL paths to tab categories
const urlToTabMap: Record<string, TabCategory> = {
  overview: "all",
  "ask-vivi": "ask vivi",
  corporateIntelligence: "corporate intelligence",
  financialIntelligence: "financial intelligence",
  socialIntelligence: "social intelligence",
  industryIntelligence: "industry intelligence",
  prospectingIntelligence: "prospecting intelligence",
  salesIntelligence: "sales intelligence",
  orgChart: "org chart",
  insights: "insights",
  meetings: "meetings",
  "ask vivi": "ask vivi",
};

interface CompanyTabularViewProps {
  orgChartEmbedUrl?: string;
  currentInterval: Interval;
  onIntervalChange: (interval: Interval) => void;
  onToggleDetails: () => void;
  selectedItemName: string | null;
  selectedCompanyDomain: string | null;
  selectedCompanyId: string | null;
  companyApiResponse: CompanyApiResponse | null;
  companyApiResponseB: CompanyApiResponseSetB | null;
  companyApiResponseC: CompanyApiResponseSetC | null;
  companyApiResponseD: CompanyApiResponseSetD | null;
  companyApiResponseE: CompanyApiResponseSetE | null;
  companyApiResponseF: CompanyApiResponseSetF | null;
  stockGraphApiResponse: YahooFinanceStockData | null;
  tickerNewsResponse?: YahooFinanceNewsData | null;
  companyApiResponseKeyPersonnel: KeyPersonnelResponse | null;
  companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null;
  onAddContact: (person: Personnel) => Promise<void>;
  onPersonClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  earningsCallData?: {
    earnings_call_summary: string[];
    financial_data_analysis: string[];
    stock_performance_overview: string[];
  } | null;
  id?: string;
  earnings_call_summary?: string[];
  financial_data_analysis?: string[];
  stock_performance_overview?: string[];
  onContactClick2?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onNewCompanyLoadingComplete?: () => void;
  initialOrgView?: "default" | "my" | "buying";
  onMeetingClick?: (meeting: {
    id: string;
    subject?: string;
    start?: string;
    end?: string;
    location?: string;
    description?: string;
  }) => void;
  companyApiErrors?: {
    setA: boolean;
    setB: boolean;
    setC: boolean;
    setD: boolean;
    setE: boolean;
    setF: boolean;
    keyPersonnel: boolean;
    peopleYouKnow: boolean;
  };
  crmRedirectUrl?: string;
  providerId?: string;
}

// Custom implementation of KeyPersonnelCard that directly handles tab navigation
interface CustomKeyPersonnelCardProps {
  data: Personnel[];
  onAddContact?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onPersonClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onContactClick2?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
}

const CustomKeyPersonnelCard = ({
  data,
  onAddContact,
  onPersonClick,
}: CustomKeyPersonnelCardProps) => {
  const [showAllDialog, setShowAllDialog] = useState(false);

  if (!data || data.length === 0) return null;

  const visiblePersonnel = data.slice(0, 3);
  const hasMore = data.length > 3;

  const PersonnelItem = ({ person }: { person: Personnel }) => {
    return (
      <div
        className="group p-2 rounded-md hover:bg-teams-hover transition-colors cursor-pointer"
        onClick={() => onPersonClick && onPersonClick(person.id.toString(), person.name, person.email, person.linked_in)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start flex-1 min-w-0">
            <div className="relative w-10 h-10 flex-shrink-0">
              {person.profile_pic ? (
                <>
                  <img
                    src={person.profile_pic}
                    alt={person.name}
                    className="rounded-full object-cover w-full h-full bg-teams-hover"
                    onError={(e) => {
                      // If image fails to load, replace with fallback
                      e.currentTarget.style.display = "none";
                      e.currentTarget.nextElementSibling?.classList.remove(
                        "hidden"
                      );
                    }}
                  />
                  <div className="hidden absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                    <User className="w-6 h-6 text-teams-foreground/70" />
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                  <User className="w-6 h-6 text-teams-foreground/70" />
                </div>
              )}
            </div>
            <div className="ml-3 min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-medium text-teams-foreground break-words">
                  {person?.name}
                </h3>
                {person.linked_in && (
                  <a
                    href={person.linked_in}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-[#0077b5] transition-colors"
                    onClick={(e) => e.stopPropagation()}
                    title="View LinkedIn Profile"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {person?.title}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
        <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
          <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
          ELT (Executive Leadership Team)
        </h2>
        <div className="flex flex-col space-y-2">
          {visiblePersonnel.map((person) => (
            <PersonnelItem key={person.id} person={person} />
          ))}
          {hasMore && (
            <div className="flex justify-end mt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAllDialog(true)}
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.length})
              </Button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Executive Leadership Team</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col space-y-2 mt-4">
            {data.map((person) => (
              <PersonnelItem key={person.id} person={person} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// No Data Error Card Component
const NoDataCard = ({ title, errorMessage }: { title: string; errorMessage?: string }) => {
  return (
    <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md">
      <h2 className="text-xs font-semibold text-teams-foreground flex items-center">
        {title}
      </h2>
      <p className="text-xs text-teams-foreground-muted mt-2">
        {errorMessage || "Unable to load data. Please try again later."}
      </p>
    </div>
  );
};

export default function CompanyTabularView({
  onToggleDetails,
  companyApiResponse,
  companyApiResponseB,
  companyApiResponseC,
  companyApiResponseD,
  companyApiResponseE,
  companyApiResponseF,
  stockGraphApiResponse,
  tickerNewsResponse,
  companyApiResponseKeyPersonnel,
  companyApiResponsePeopleYouKnow,
  selectedItemName,
  selectedCompanyDomain,
  selectedCompanyId,
  onAddContact,
  currentInterval,
  onIntervalChange,
  orgChartEmbedUrl,
  earningsCallData,
  onContactClick2,
  onContactClick,
  onNewCompanyLoadingComplete,
  isNewCompanyLoading = false,
  initialOrgView: propInitialOrgView,
  onMeetingClick,
  companyApiErrors,
  crmRedirectUrl,
  providerId,
}: CompanyTabularViewProps & { isNewCompanyLoading?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { companyId } = useParams<{ companyId?: string }>();
  // Determine if we're on the standalone company route (/a/:companyId/..)
  const isStandaloneCompanyRoute = useMemo(() => {
    const path = location.pathname || "";
    return !!companyId && path.startsWith("/a/");
  }, [location.pathname, companyId]);

  const viewParam = useMemo(() => {
    if (!location.search) return null;
    const params = new URLSearchParams(location.search);
    return params.get("view");
  }, [location.search]);

  const initialOrgView = useMemo<"default" | "my" | "buying" | undefined>(() => {
    // Prefer prop value over URL param
    if (propInitialOrgView) return propInitialOrgView;
    if (!viewParam) return undefined;
    if (viewParam === "my-org" || viewParam === "my") return "my";
    if (viewParam === "default-org") return "default";
    if (viewParam === "buying") return "buying";
    return undefined;
  }, [viewParam, propInitialOrgView]);

  // Extract the current tab from the URL path
  const getTabFromUrl = useCallback((): TabCategory => {
    const pathSegments = location.pathname.split("/");
    const lastSegment = pathSegments[pathSegments.length - 1];
    // Special case for 'ask-vivi' URL segment
    if (lastSegment === "ask-vivi") return "ask vivi";
    return urlToTabMap[lastSegment] || "all";
  }, [location.pathname]);

  const [activeTab, setActiveTab] = useState<TabCategory>(getTabFromUrl());

  // Auto-switch to org chart tab when initialOrgView prop is set
  useEffect(() => {
    if (propInitialOrgView && activeTab !== "org chart") {
      setActiveTab("org chart");
    }
  }, [propInitialOrgView]);
  // Track loading state for each API set individually
  const [apiLoadingState, setApiLoadingState] = useState({
    setA: true, // Initialize all to loading
    setB: true,
    setC: true,
    setD: true,
    setE: true,
    setF: true,
  });

  const [isLongLoading, setIsLongLoading] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout>();
  const [showOrgChart, setShowOrgChart] = useState(false);
  const [isOrgChartFullScreen, setIsOrgChartFullScreen] = useState(true);
  const [previousCompany, setPreviousCompany] = useState<string | null>(null);
  const [companyCards, setCompanyCards] = useState<Card[]>([]);
  const [indexedDBData, setIndexedDBData] = useState<boolean>(false);
  const [isCreatingContact, setIsCreatingContact] = useState(false);
  const [initialLoadAttempted, setInitialLoadAttempted] = useState(false);
  // Loading gates for extra OrgChart-related APIs (board members, investors)
  const [isBoardLoading, setIsBoardLoading] = useState(false);
  const [isInvestorsLoading, setIsInvestorsLoading] = useState(false);
  const [orgExtraApisInitialized, setOrgExtraApisInitialized] = useState(false);

  // Reset Org Chart full screen state when switching companies
  useEffect(() => {
    if (selectedCompanyId) {
      setIsOrgChartFullScreen(true);
    }
  }, [selectedCompanyId]);

  // Track if we've received any API responses
  const hasAnyApiResponse = useMemo(() => {
    return [
      companyApiResponse,
      companyApiResponseB,
      companyApiResponseC,
      companyApiResponseD,
      companyApiResponseE,
      companyApiResponseF
    ].some(response => response !== undefined && response !== null);
  }, [
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF
  ]);

  // Track if all API calls have completed with actual data
  const allApisLoaded = useMemo(() => {
    const responses = [
      companyApiResponse,
      companyApiResponseB,
      companyApiResponseC,
      companyApiResponseD,
      companyApiResponseE,
      companyApiResponseF
    ];

    const hasValidData = (response: unknown) => {
      if (!response || typeof response !== 'object') return false;

      const responseObj = response as Record<string, unknown>;

      // Check if response has data property with actual content
      if (responseObj.data) {
        if (Array.isArray(responseObj.data)) {
          return responseObj.data.length > 0;
        }
        if (typeof responseObj.data === 'object' && responseObj.data !== null) {
          return Object.keys(responseObj.data).length > 0;
        }
      }

      // For responses without data property, just check if they exist and aren't empty
      return Object.keys(responseObj).length > 0;
    };

    // Check if all responses exist and have data
    const allLoaded = responses.every(hasValidData);

    console.log('allApisLoaded calculation:', {
      companyApiResponse: !!companyApiResponse?.data,
      companyApiResponseB: !!companyApiResponseB?.data,
      companyApiResponseC: !!companyApiResponseC?.data,
      companyApiResponseD: !!companyApiResponseD?.data,
      companyApiResponseE: !!companyApiResponseE?.data,
      companyApiResponseF: !!companyApiResponseF?.data,
      allLoaded
    });

    return allLoaded;
  }, [
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF
  ]);

  // Update loading states when API responses are received
  useEffect(() => {
    console.log('Updating API loading states with responses:', {
      companyApiResponse: !!companyApiResponse?.data,
      companyApiResponseB: !!companyApiResponseB?.data,
      companyApiResponseC: !!companyApiResponseC?.data,
      companyApiResponseD: !!companyApiResponseD?.data,
      companyApiResponseE: !!companyApiResponseE?.data,
      companyApiResponseF: !!companyApiResponseF?.data
    });

    const hasValidData = (response: unknown) => {
      if (!response || typeof response !== 'object') return false;

      const responseObj = response as Record<string, unknown>;

      // Check if response has data property with actual content
      if (responseObj.data) {
        if (Array.isArray(responseObj.data)) {
          return responseObj.data.length > 0;
        }
        if (typeof responseObj.data === 'object' && responseObj.data !== null) {
          return Object.keys(responseObj.data).length > 0;
        }
      }

      // For responses without data property, just check if they exist and aren't empty
      return Object.keys(responseObj).length > 0;
    };

    setApiLoadingState(prev => ({
      setA: !hasValidData(companyApiResponse),
      setB: !hasValidData(companyApiResponseB),
      setC: !hasValidData(companyApiResponseC),
      setD: !hasValidData(companyApiResponseD),
      setE: !hasValidData(companyApiResponseE),
      setF: !hasValidData(companyApiResponseF),
    }));
  }, [
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF
  ]);

  // Calculate overall loading state and progress
  const isLoading = useMemo(() => {
    // Debug logs to help track loading state
    console.log('Calculating loading state:', {
      isNewCompanyLoading,
      hasAnyApiResponse,
      apiLoadingState,
      allApisLoaded,
      anyApiLoading: Object.values(apiLoadingState).some(state => state)
    });

    // If it's a new company, we want to show loading until all APIs are done
    if (isNewCompanyLoading && !allApisLoaded) {
      console.log('Showing loading banner: New company is loading, waiting for all APIs');
      return true;
    }

    // If we have no API responses yet, we're still loading
    if (!hasAnyApiResponse) {
      console.log('Showing loading banner: No API responses received yet');
      return true;
    }

    // Show loading if any API is still loading
    const anyApiLoading = Object.values(apiLoadingState).some(state => state);
    if (anyApiLoading) {
      console.log('Showing loading banner: Some APIs are still loading');
    }

    return anyApiLoading;
  }, [isNewCompanyLoading, apiLoadingState, hasAnyApiResponse, allApisLoaded]);

  const totalApis = Object.keys(apiLoadingState).length;
  const loadedApis = totalApis - Object.values(apiLoadingState).filter(state => state).length;
  const loadingProgress = totalApis > 0 ? Math.round((loadedApis / totalApis) * 100) : 0;

  // Debug logging for loading states
  console.log('isNewCompanyLoading:', isNewCompanyLoading);
  console.log('apiLoadingState:', apiLoadingState);
  console.log('isLoading:', isLoading);
  console.log('hasAnyApiResponse:', hasAnyApiResponse);

  // Effect to call completion callback when new company loading is done
  useEffect(() => {
    if (isNewCompanyLoading && allApisLoaded && onNewCompanyLoadingComplete) {
      console.log('All APIs loaded for new company, calling completion callback');
      onNewCompanyLoadingComplete();
    }
  }, [isNewCompanyLoading, allApisLoaded, onNewCompanyLoadingComplete]);

  // Generate a general loading message based on progress
  const getLoadingMessage = () => {
    const loadingCount = Object.values(apiLoadingState).filter(Boolean).length;
    const total = Object.keys(apiLoadingState).length;
    const progress = Math.round(((total - loadingCount) / total) * 100);

    if (loadingCount === 0) return "Finalizing data...";
    if (progress < 30) return "Gathering company information...";
    if (progress < 60) return "Compiling detailed insights...";
    if (progress < 90) return "Almost there, finalizing details...";
    return "Completing your request...";
  };

  const loadingMessage = getLoadingMessage();

  // Prepare data
  const setAData = companyApiResponse?.data;
  const setBData = companyApiResponseB?.data;
  const setCData = companyApiResponseC?.data;
  const setDData = companyApiResponseD?.data;
  const setEData = companyApiResponseE?.data;
  const setFData = companyApiResponseF?.data;
  const keyPersonnelData = companyApiResponseKeyPersonnel?.data;
  const peopleYouKnowData = companyApiResponsePeopleYouKnow?.data;
  const stockGraphData = stockGraphApiResponse;

  // Workforce overview override from new API (uses linkedin from SetB digital_presence)
  const [workforceOverride, setWorkforceOverride] = useState<{
    total_headcount: number | null;
    dept_headcount: { [key: string]: number } | null;
  } | null>(null);

  useEffect(() => {
    const linkedinUrl = setBData?.digital_presence?.linkedin;
    if (!linkedinUrl) {
      setWorkforceOverride(null);
      return;
    }

    const controller = new AbortController();
    const fetchWorkforceOverview = async () => {
      try {
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) return;

        const clientEnv = typeof window !== 'undefined'
          ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
            ? 'saleslife-dev'
            : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
          : 'saleslife';

        let url = `${GoLang_Company_Url}/api/v1/9D389C91?x-client=${clientEnv}&linkedin_url=${encodeURIComponent(
          linkedinUrl
        )}`;
        if (companyId) {
          url += `&company_id=${encodeURIComponent(companyId)}`;
        }
        const res = await fetch(url, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken,
          },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Workforce API failed: ${res.status}`);
        const json = await res.json();
        const totalEmployees = json?.data?.headcountInsights?.totalEmployees;
        if (typeof totalEmployees === "number") {
          setWorkforceOverride({
            total_headcount: totalEmployees,
            dept_headcount: null,
          });
        } else {
          setWorkforceOverride(null);
        }
      } catch (err: unknown) {
        if (
          err instanceof DOMException &&
          err.name === "AbortError"
        )
          return;
        console.error("Error fetching workforce overview:", err);
        setWorkforceOverride(null);
      }
    };

    fetchWorkforceOverview();
    return () => controller.abort();
  }, [setBData?.digital_presence?.linkedin, companyId]);

  // Fire additional OrgChart-related APIs in parallel (board members, investors)
  useEffect(() => {
    // Only run when we have a valid domain
    if (!selectedCompanyDomain) {
      setIsBoardLoading(false);
      setIsInvestorsLoading(false);
      setOrgExtraApisInitialized(false);
      return;
    }

    const controller = new AbortController();
    const signal = controller.signal;

    const run = async () => {
      try {
        setIsBoardLoading(true);
        setIsInvestorsLoading(true);
        setOrgExtraApisInitialized(true);

        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) {
          // If no token, still mark as completed to avoid indefinite loading
          setIsBoardLoading(false);
          setIsInvestorsLoading(false);
          return;
        }

        const clientEnv = typeof window !== 'undefined'
          ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
            ? 'saleslife-dev'
            : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
          : 'saleslife';

        const cleanedDomain = selectedCompanyDomain
          .replace(/^https?:\/\//i, '')
          .replace(/^www\./i, '')
          .replace(/\/+$/, '');

        const boardUrl = `${GoLang_Company_Url}/api/v1/A288CA8E?x-client=${clientEnv}&domain=${encodeURIComponent(cleanedDomain)}`;
        const investorsUrl = `${GoLang_Company_Url}/api/v1/21E17A57?x-client=${clientEnv}&domain=${encodeURIComponent(cleanedDomain)}`;

        await Promise.allSettled([
          fetch(boardUrl, { method: 'GET', headers: { accept: 'application/json', authToken }, signal })
            .catch(() => undefined)
            .finally(() => setIsBoardLoading(false)),
          fetch(investorsUrl, { method: 'GET', headers: { accept: 'application/json', authToken }, signal })
            .catch(() => undefined)
            .finally(() => setIsInvestorsLoading(false)),
        ]);
      } catch (e) {
        // Ensure flags are cleared on unexpected errors
        setIsBoardLoading(false);
        setIsInvestorsLoading(false);
      }
    };

    run();
    return () => controller.abort();
  }, [selectedCompanyDomain]);

  const handlePersonClick = async (personId: string, personName: string, personEmail?: string, personLinkedinUrl?: string) => {
    try {
      setIsCreatingContact(true);

      // Split name into first and last name
      const nameParts = personName.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      // Make API call to create contact
      const response = await fetch(`${API_BASE_URL}/8D1FD405?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          FirstName: firstName,
          LastName: lastName,
          Email: personEmail,
          Linkedin: personLinkedinUrl || "",
          Designation: "",
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create contact: ${response.status}`);
      }

      const data = await response.json();

      // Make sure we have a valid contactId before navigating
      if (!data.contactId) {
        throw new Error("Contact created but no contactId returned");
      }

      // Navigate to contact tab with the returned data
      if (onContactClick) {
        // Use onContactClick which is expected by TabManager to handle tabs properly
        onContactClick(
          data.contactId,
          personName,
          data.email || personEmail,
          data.linkedin || personLinkedinUrl
        );
      } else if (onContactClick2) {
        // Fallback to onContactClick2 if onContactClick is not available
        onContactClick2(
          data.contactId,
          personName,
          data.email || personEmail,
          data.linkedin || personLinkedinUrl
        );
      } else {
        console.error("Neither onContactClick nor onContactClick2 handlers are defined");
        toast({
          title: "Error",
          description: "Unable to open contact details. Please try again.",
          variant: "destructive",
        });
      }

      // toast({
      //   title: "Contact Created",
      //   description: `Successfully created contact for ${data.name || personName}`,
      // });
    } catch (error) {
      console.error("Error creating contact:", error);
      toast({
        title: "Error",
        description: "Failed to create contact. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingContact(false);
    }
  };

  // Track previous values to detect changes
  const prevPropsRef = useRef({
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF,
    isNewCompanyLoading
  });

  // Update loading states based on API responses
  useEffect(() => {
    // Mark that we've attempted to load data at least once
    setInitialLoadAttempted(true);

    // Reset long loading state when starting a new load
    setIsLongLoading(false);

    // Clear any existing timeout
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    // Set loading states based on API responses
    const newLoadingState = {
      setA: companyApiResponse === undefined || companyApiResponse === null,
      setB: companyApiResponseB === undefined || companyApiResponseB === null,
      setC: companyApiResponseC === undefined || companyApiResponseC === null,
      setD: companyApiResponseD === undefined || companyApiResponseD === null,
      setE: companyApiResponseE === undefined || companyApiResponseE === null,
      setF: companyApiResponseF === undefined || companyApiResponseF === null,
    };

    // Log changes in API responses
    const changedApis = [];
    if (prevPropsRef.current.companyApiResponse !== companyApiResponse) changedApis.push('A');
    if (prevPropsRef.current.companyApiResponseB !== companyApiResponseB) changedApis.push('B');
    if (prevPropsRef.current.companyApiResponseC !== companyApiResponseC) changedApis.push('C');
    if (prevPropsRef.current.companyApiResponseD !== companyApiResponseD) changedApis.push('D');
    if (prevPropsRef.current.companyApiResponseE !== companyApiResponseE) changedApis.push('E');
    if (prevPropsRef.current.companyApiResponseF !== companyApiResponseF) changedApis.push('F');

    if (changedApis.length > 0) {
      console.log(`API responses changed for sets: ${changedApis.join(', ')}`);
    }

    // Update previous props ref
    prevPropsRef.current = {
      companyApiResponse,
      companyApiResponseB,
      companyApiResponseC,
      companyApiResponseD,
      companyApiResponseE,
      companyApiResponseF,
      isNewCompanyLoading
    };

    // Only update state if it's different to prevent unnecessary re-renders
    setApiLoadingState(prevState => {
      const hasChanged = Object.keys(prevState).some(
        key => prevState[key as keyof typeof prevState] !== newLoadingState[key as keyof typeof newLoadingState]
      );

      if (hasChanged) {
        console.log('Updating API loading state:', newLoadingState);
        return newLoadingState;
      }
      return prevState;
    });

    // Set a timeout to show the long loading message after 3 seconds if still loading
    const isLoading = Object.values(newLoadingState).some(state => state);

    if (isLoading) {
      console.log('Setting loading timeout - APIs still loading:', newLoadingState);
      loadingTimeoutRef.current = setTimeout(() => {
        console.log('Long loading detected, showing long loading message');
        setIsLongLoading(true);
      }, 3000);
    }

    // Clean up the timeout when the component unmounts or dependencies change
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF,
    isNewCompanyLoading
  ]);

  // Listen for URL changes and update the active tab accordingly
  // Only sync with URL when on standalone company route. When embedded in TabManager
  // the URL does not carry the company sub-tab, so we must avoid resetting the tab.
  useEffect(() => {
    if (isStandaloneCompanyRoute) {
      setActiveTab(getTabFromUrl());
    }
  }, [location.pathname, getTabFromUrl, isStandaloneCompanyRoute]);

  // Load cards from localStorage and filter for Companies feature
  useEffect(() => {
    const storedCards = localStorage.getItem("askViviCards");
    if (storedCards) {
      const cards: Card[] = JSON.parse(storedCards);
      const filteredCards = cards.filter(
        (card) => card.feature && card.feature.name === "Companies"
      );
      setCompanyCards(filteredCards);
    } else {
      // If no cards are found in localStorage, initialize with empty array
      setCompanyCards([]);
    }
  }, []);

  // Function to check if a tab exists in stored cards
  const isTabAvailable = useCallback((tab: string) => {

    const storedCards = localStorage.getItem("askViviCards");
    if (!storedCards) return true; // Default to showing tab if no stored cards

    const parsedCards = JSON.parse(storedCards);
    return parsedCards.some(
      (viewType) =>
        viewType.id === "00000000-0000-0000-0000-000000000000" &&
        viewType.name?.toLowerCase() === tab.toLowerCase()
    );
  }, []);

  // This effect is no longer needed as loading state is now handled in the first effect

  // Define cards for each category

  // Helper function to render error state for cards whose APIs have failed
  const renderApiErrorCard = (cardName: string, apiErrors: typeof companyApiErrors) => {
    if (!apiErrors) return null;
    
    // Map which API errors affect which cards
    const apiErrorMap: { [key: string]: keyof typeof apiErrors } = {
      'company overview': 'setA',
      'branding': 'setA',
      'history & timeline': 'setA',
      'locations': 'setA',
      'industries & specialties': 'setA',
      'news': 'setC',
      'x (twitter) news': 'setC',
      'linkedin news': 'setC',
      'digital presence': 'setB',
      'stock price': 'setA',
      'stock news': 'setA',
      'stock information': 'setD',
      'summary of annual reports': 'setE',
      'ceo outlook/strategic plans': 'setF',
      'recent organizational changes': 'setE',
      'people you know': 'peopleYouKnow',
    };

    const errorKey = apiErrorMap[cardName.toLowerCase()];
    if (errorKey && apiErrors[errorKey]) {
      return <NoDataCard title={cardName} errorMessage="Unable to load data for this section. Please try again later." />;
    }
    return null;
  };

  const getCorporateIntelligenceCards = () => {
    const cards = [
      companyCards &&
      companyCards.some((card) => card.name === "Company Overview") &&
      setAData?.company_overview ? (
        <CompanyOverviewCard
          key="company-overview"
          data={setAData.company_overview}
        />
      ) : companyCards && companyCards.some((card) => card.name === "Company Overview") && companyApiErrors?.setA ? (
        renderApiErrorCard("Company Overview", companyApiErrors)
      ) : null,
      // History card - if it exists in the API
      companyCards &&
      companyCards.some((card) => card.name === "History & Timeline") &&
      setAData?.history_future_outlook && (
        <HistoryCard key="history" data={setAData.history_future_outlook} />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "Workforce Overview") &&
      setBData?.digital_presence?.linkedin &&
      (workforceOverride || setAData?.workforce_overview) && (
        <WorkforceCard
          key="workforce"
          data={(workforceOverride || setAData!.workforce_overview) as {
            total_headcount: number | null;
            dept_headcount: { [key: string]: number } | null;
          }}
        />
      ),

      // Add Past Meetings card to corporate intelligence section for visibility

      // <PastMeetingsCard
      //   key="past-meetings-corporate"
      //   domain={selectedCompanyDomain || ""}
      // />,

      companyCards &&
      companyCards.some((card) => card.name === "Branding and Operations") &&
      setAData?.branding_operations && (
        <BrandingCard key="branding" data={setAData.branding_operations} />
      ),
      // All Locations Card - replaces separate Headquarters and Other Offices cards
      companyCards &&
      (companyCards.some((card) => card.name === "Headquarters") ||
        companyCards.some((card) => card.name === "Other Offices") ||
        companyCards.some((card) => card.name === "All Locations")) &&
      (setAData?.branding_operations?.all_locations ||
        setAData?.branding_operations?.headquarters) && (
        <AllLocationsCard
          key="all-locations"
          allLocations={setAData.branding_operations?.all_locations}
          headquartersFallback={setAData.branding_operations?.headquarters}
        />
      ),
      // Industries and Specialties Card
      companyCards &&
      (companyCards.some((card) => card.name === "Industries & Specialties") ||
        companyCards.some((card) => card.name === "Branding and Operations")) &&
      (setAData?.branding_operations?.all_industries ||
        setAData?.branding_operations?.specialities) && (
        <IndustriesAndSpecialtiesCard
          key="industries-specialties"
          allIndustries={setAData.branding_operations?.all_industries}
          specialities={setAData.branding_operations?.specialities}
        />
      ),

      companyCards &&
      companyCards.some(
        (card) => card.name === "ELT (Executive Leadership Team)"
      ) &&
      keyPersonnelData?.personnel && (
        <CustomKeyPersonnelCard
          key="personnel"
          data={keyPersonnelData.personnel}
          onAddContact={handlePersonClick}
          onPersonClick={handlePersonClick}
        />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "People you know") && (
        <PeopleYouKnowCard
          key="my-contacts"
          title="My Contacts"
          data={(peopleYouKnowData?.contacts ?? []).filter((c) => c.is_contact)}
          isLoading={isNewCompanyLoading && !companyApiResponsePeopleYouKnow}
          error={companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null}
          onPersonClick={(person) => handlePersonClick(person.id, person.name, person.email, person.linked_in)}
        />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "People you know") && (
        <PeopleYouKnowCard
          key="people-you-know-corp"
          title="People You Know"
          data={(peopleYouKnowData?.contacts ?? []).filter((c) => !c.is_contact)}
          isLoading={isNewCompanyLoading && !companyApiResponsePeopleYouKnow}
          error={companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null}
          onPersonClick={(person) => handlePersonClick(person.id, person.name, person.email, person.linked_in)}
        />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "Company Wide Priorities") &&
      setDData &&
      setDData.corporate_info && (
        <CorporateInfoCard
          key="corporate-info"
          data={setDData.corporate_info}
        />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "Work Policy") &&
      setEData?.work_policy && (
        <WorkPolicyCard key="work-policy" policy={setEData.work_policy} />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Revenue Sources") &&
      setFData?.revenue_sources && (
        <RevenueSourcesCard
          key="revenue-sources"
          data={setFData.revenue_sources}
        />
      ),

      companyCards &&
      companyCards.some((card) => card.name === "Products") &&
      setBData?.products ? (
        <ProductsCard key="products" data={setBData.products} />
      ) : companyCards && companyCards.some((card) => card.name === "Products") && companyApiErrors?.setB ? (
        renderApiErrorCard("Products", companyApiErrors)
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Services") &&
      setBData?.services ? (
        <ServicesCard key="services" data={setBData.services} />
      ) : companyCards && companyCards.some((card) => card.name === "Services") && companyApiErrors?.setB ? (
        renderApiErrorCard("Services", companyApiErrors)
      ) : null,

      companyCards &&
      companyCards.some((card) => card.name === "Tech stack") &&
      setBData?.technographics ? (
        <TechnographicsCard
          key="technographics"
          data={setBData.technographics}
        />
      ) : companyCards && companyCards.some((card) => card.name === "Tech stack") && companyApiErrors?.setB ? (
        renderApiErrorCard("Tech stack", companyApiErrors)
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Partners") &&
      setCData?.business_ecosystem && (
        <BusinessEcosystemCard
          key="ecosystem"
          data={setCData.business_ecosystem}
        />
      ),
      // Board Members & Advisors Card
      selectedCompanyDomain && (
        <BoardMembersCard
          key="board-members"
          domain={selectedCompanyDomain}
        />
      ),
      // Investors Card
      selectedCompanyDomain && (
        <InvestorsCard
          key="investors"
          domain={selectedCompanyDomain}
        />
      ),
    ].filter(Boolean);

    return cards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`corporate-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  const getFinancialIntelligenceCards = () => {
    const cards = [
      companyCards &&
      companyCards.some((card) => card.name === "Stock Price") &&
      stockGraphData &&
      setAData?.is_public && (
        <StockGraphCard key="stock-graph" stockData={stockGraphData} />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Stock News") &&
      tickerNewsResponse &&
      setAData?.is_public && (
        <TickerNewsCard
          key="ticker-news"
          data={tickerNewsResponse as YahooFinanceNewsData}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Earnings Call Insights") &&
      setAData?.is_public && (
        <EarningsCallCard
          key="earnings-call"
          data={earningsCallData?.earnings_call_summary}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Financial Data Analysis") &&
      setAData?.is_public &&
      earningsCallData?.financial_data_analysis && (
        <FinancialDataAnalysisCard
          key="financial-data-analysis"
          data={earningsCallData.financial_data_analysis}
        />
      ),
      companyCards &&
      companyCards.some(
        (card) => card.name === "Stock Performance Overview"
      ) &&
      setAData?.is_public &&
      earningsCallData?.stock_performance_overview && (
        <StockPerformanceOverviewCard
          key="stock-performance-overview"
          data={earningsCallData.stock_performance_overview}
        />
      ),
      // setAData?.is_public && <EarningCallTranscriptsCard key="earning-calls" />,
      companyCards &&
      companyCards.some((card) => card.name === "Stock Information") &&
      setDData &&
      setDData.stock_info && (
        <StockInfoCard key="stock-info" data={setDData.stock_info} />
      ),
      companyCards &&
      companyCards.some(
        (card) => card.name === "Summary of Annual Reports"
      ) &&
      setEData?.annual_report_summary && (
        <AnnualReportSummaryCard
          key="annual-report"
          data={setEData.annual_report_summary}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "10-Ks") &&
      setCData?.corporate_reports &&
      setAData?.is_public && (
        <CorporateReportsCard
          key="reports"
          data={setCData.corporate_reports}
        />
      ),
      companyCards &&
      companyCards.some(
        (card) => card.name === "Industry awards and recognition"
      ) &&
      setAData?.achievements_recognition && (
        <AchievementsCard
          key="achievements"
          data={setAData.achievements_recognition}
        />
      ),
      companyCards &&
      companyCards.some(
        (card) => card.name === "CEO Outlook/Strategic plans"
      ) &&
      setFData &&
      setFData.priority && (
        <StrategicPrioritiesCard
          key="strategic-priorities"
          data={setFData.priority}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "YOY Growth") &&
      setAData?.company_overview && <YoyGrowthCard key="yoy-growth" />,
      companyCards &&
      companyCards.some((card) => card.name === "M&A") &&
      setEData?.m_and_a && <MAndACard key="ma" data={setEData.m_and_a} />,
    ].filter(Boolean);

    return cards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`financial-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  // Interface for the custom PeopleYouKnowCard props, matching CustomKeyPersonnelCard props structure
  interface CustomPeopleYouKnowCardProps {
    data: Personnel[];
    onAddContact?: (person: Personnel) => Promise<void>;
    onPersonClick?: (
      contactId: string,
      contactName: string,
      contactEmail?: string,
      linkedinUrl?: string
    ) => void;
    onContactClick2?: (
      contactId: string,
      contactName: string,
      contactEmail?: string,
      linkedinUrl?: string
    ) => void;
  }

  // Custom implementation of PeopleYouKnowCard with navigation handling
  const CustomPeopleYouKnowCard = ({
    data,
    onAddContact,
    onPersonClick,
  }: CustomPeopleYouKnowCardProps) => {
    const [showAllDialog, setShowAllDialog] = useState(false);

    if (!data || data.length === 0) return null;

    const visibleContacts = data.slice(0, 3);
    const hasMore = data.length > 3;

    const PersonItem = ({ person }: { person: Personnel }) => {
      return (
        <div
          className="group p-2 rounded-md hover:bg-teams-hover transition-colors cursor-pointer"
          onClick={() => onPersonClick && onPersonClick(person.id.toString(), person.name, person.email, person.linked_in)}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start flex-1 min-w-0">
              <div className="relative w-10 h-10 flex-shrink-0">
                {person.profile_pic ? (
                  <>
                    <img
                      src={person.profile_pic}
                      alt={person.name}
                      className="rounded-full object-cover w-full h-full bg-teams-hover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.nextElementSibling?.classList.remove(
                          "hidden"
                        );
                      }}
                    />
                    <div className="hidden absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                      <User className="w-6 h-6 text-teams-foreground/70" />
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
                    <User className="w-6 h-6 text-teams-foreground/70" />
                  </div>
                )}
              </div>
              <div className="ml-3 min-w-0 flex-1">
                <h3 className="text-xs font-medium text-teams-foreground break-words">
                  {person?.name}
                </h3>
                {person?.title && (
                  <p className="text-xs text-muted-foreground truncate">
                    {person.title}
                  </p>
                )}
                {person?.email && (
                  <p className="text-xs text-muted-foreground truncate">
                    {person.email}
                  </p>
                )}
                <div className="flex flex-wrap gap-1 mt-1">
                  {person?.role && (() => {
                    const { bg, text } = getRoleColor(person.role);
                    return (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ backgroundColor: bg, color: text }}>
                        {person.role}
                      </span>
                    );
                  })()}
                  {person?.persona && (() => {
                    const { bg, text } = getPersonaColor(person.persona);
                    return (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ backgroundColor: bg, color: text }}>
                        {person.persona}
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };

    return (
      <>
        <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
          <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
            <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
            People You Know
          </h2>
          <div className="flex flex-col space-y-2">
            {visibleContacts.map((person) => (
              <PersonItem key={person.id} person={person} />
            ))}
            {hasMore && (
              <div className="flex justify-end mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllDialog(true)}
                  className="text-teams-link hover:text-teams-link-hover"
                >
                  <MoreHorizontal className="w-4 h-4 mr-1" />
                  Show All ({data.length})
                </Button>
              </div>
            )}
          </div>
        </div>

        <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>People You Know</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col space-y-2 mt-4">
              {data.map((person) => (
                <PersonItem key={person.id} person={person} />
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  };

  const getPersonnelCards = (skipOrgChanges = false) => {
    const cards = [
      companyCards &&
      companyCards.some(
        (card) => card.name === "Key Persona Identification"
      ) && <KeyPersonaIdentificationCard key="key-persona" />,
      !skipOrgChanges &&
      companyCards &&
      companyCards.some(
        (card) => card.name === "Recent Organizational Changes"
      ) &&
      setEData?.recent_org_changes && (
        <RecentOrgChangesCard
          key="changes"
          changes={setEData.recent_org_changes}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "People you know") &&
      peopleYouKnowData?.contacts && (
        <CustomPeopleYouKnowCard
          key="people-you-know"
          data={peopleYouKnowData.contacts}
          onAddContact={onAddContact}
          onPersonClick={handlePersonClick}
        />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "ORGANIZATIONAL CHART") && (
        <>
          {orgExtraApisInitialized && (isBoardLoading || isInvestorsLoading) ? (
            <div key="org-chart-api-loading" className="bg-teams rounded-lg shadow-md p-6 border border-teams-divider flex items-center justify-between">
              <div>
                <h2 className="text-xs font-semibold text-teams-foreground">Organization Chart</h2>
                <p className="text-xs text-teams-foreground-muted mt-1">Loading board members and investorsâ€¦</p>
              </div>
              <SyncLoader size={8} color="#6B7280" speedMultiplier={0.75} />
            </div>
          ) : (
            <OrgChartCard key="org-chart-api" domain={selectedCompanyDomain} />
          )}
        </>
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Past Champions") && (
        <PastChampionsCard key="past-champions" />
      ),
      companyCards && companyCards.some((card) => card.name === "Heat Map") && (
        <HeatMapCard key="heat-map" />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Network Introductions") && (
        <NetworkIntroCard key="network-intro" />
      ),
      companyCards &&
      companyCards.some(
        (card) => card.name === "Current Org Introductions"
      ) && <OrgIntroCard key="org-intro" />,
      companyCards &&
      companyCards.some((card) => card.name === "Investor Introductions") && (
        <InvestorIntroCard key="investor-intro" />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "LinkedIn New Hires") && (
        <LinkedInHiresCard key="linkedin-hires" />
      ),
      companyCards &&
      companyCards.some((card) => card.name === "Organization Chart") &&
      orgChartEmbedUrl && (
        <div
          key="org-chart"
          className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold flex items-center">
              Organization Chart
            </h2>
            <div
              onClick={() => setShowOrgChart(true)}
              className="flex items-center gap-2 text-teams-link hover:text-teams-link-hover cursor-pointer transition-colors"
            >
              <span className="text-xs text-muted-foreground mb-1">
                View Chart
              </span>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </div>
          </div>
        </div>
      ),
    ].filter(Boolean);

    return cards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`personnel-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  const getSocialCards = () => {
    const cards = [
      companyCards &&
      companyCards.some((card) => card.name === "Digital Presence") ? (
        setBData?.digital_presence ? (
          <DigitalPresenceCard key="digital" data={setBData.digital_presence} />
        ) : companyApiErrors?.setB ? (
          renderApiErrorCard("Digital Presence", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "News") ? (
        (setCData?.company_news || setCData?.industry_news) ? (
          <NewsCard
            key="news"
            companyNews={setCData?.company_news || []}
            industryNews={setCData?.industry_news || []}
          />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("News", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "X (Twitter) News") ? (
        setCData?.x_news &&
        setCData.x_news.length > 0 &&
        setCData.x_news[0].news_title !== "" ? (
          <XNewsCard key="x-news" data={setCData.x_news} />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("X (Twitter) News", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Media Updates") ? (
        setBData &&
        setBData.media_update ? (
          <MediaUpdateCard key="media" data={setBData.media_update} />
        ) : companyApiErrors?.setB ? (
          renderApiErrorCard("Media Updates", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "LinkedIn News") ? (
        setCData?.linkedin_news &&
        setCData.linkedin_news.length > 0 &&
        setCData.linkedin_news[0].news_title !== "" ? (
          <LinkedInNewsCard key="linkedin-news" data={setCData.linkedin_news} />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("LinkedIn News", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Community Events") ? (
        setEData?.community_events &&
        setEData.community_events.length > 0 ? (
          <CommunityEventsCard
            key="community-events"
            events={setEData.community_events}
          />
        ) : companyApiErrors?.setE ? (
          renderApiErrorCard("Community Events", companyApiErrors)
        ) : null
      ) : null,
    ].filter(Boolean);

    return cards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`social-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  const handleViewAllMeetings = () => {
    setActiveTab("meetings");
    if (isStandaloneCompanyRoute && companyId) {
      navigate(`/a/${companyId}/meetings`);
    }
  };

  // Check which sales intelligence cards are enabled based on backend configuration
  const getSalesIntelligenceCards = () => {
    const whyDoAnything = companyCards && companyCards.some((card) => card.name === "Why Do Anything?") && (
      <WhyDoAnythingCard key="why-do-anything" />
    );

    const whyNow = companyCards && companyCards.some((card) => card.name === "Why Now?") && (
      <WhyNowCard key="why-now" />
    );

    const whyUs = companyCards && companyCards.some((card) => card.name === "Why Us?") && (
      <WhyUsCard key="why-us" />
    );

    const pastMeetings = companyCards && companyCards.some((card) => card.name === "Past Meetings") && (
      <PastMeetingsCard
        key="past-meetings"
        domain={selectedCompanyDomain || undefined}
        onViewAll={handleViewAllMeetings}
        onMeetingClick={onMeetingClick}
      />
    );

    // Count how many cards are enabled
    const enabledCards = [whyDoAnything, whyNow, whyUs, pastMeetings].filter(Boolean);

    // If only the Past Meetings card is available, create a custom layout
    if (enabledCards.length === 1 && pastMeetings) {
      return [
        <div
          key="past-meetings-custom-layout"
          className="w-full"
          style={{ maxWidth: "500px" }}
        >
          {pastMeetings}
        </div>
      ];
    }

    // Otherwise return all enabled cards to be displayed in the Masonry grid
    // Add keys to elements that don't have them
    return enabledCards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`sales-intel-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  const getIndustryLandscapeCards = () => {
    const cards = [
      companyCards &&
      companyCards.some((card) => card.name === "Industry insights") ? (
        setCData?.market_analysis &&
        (setCData.market_analysis.target_market !== "" ||
          setCData.market_analysis.industry_reports_research !== "" ||
          setCData.market_analysis.citations.length > 0 ||
          setCData.market_analysis.market_challenges !== "" ||
          setCData.market_analysis.market_opportunities !== "" ||
          setCData.market_analysis.market_share_analysis !== "") ? (
          <MarketAnalysisCard key="market" data={setCData.market_analysis} />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("Industry Insights", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Competitors") ? (
        setCData?.competitors ? (
          <CompetitorsCard key="competitors" data={setCData.competitors} />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("Competitors", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Reputation Analysis") ? (
        setCData?.reputation_analysis &&
        (setCData.reputation_analysis.google_reviews.length > 0 ||
          setCData.reputation_analysis.analyst_ratings !== "" ||
          setCData.reputation_analysis.forecasts !== "" ||
          setCData.reputation_analysis.glassdoor_reviews.length > 0 ||
          setCData.reputation_analysis.g2_reviews.length > 0) ? (
          <ReputationAnalysisCard
            key="reputation"
            data={setCData.reputation_analysis}
          />
        ) : companyApiErrors?.setC ? (
          renderApiErrorCard("Reputation Analysis", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Customer Testimonials") ? (
        setBData?.customer_insights ? (
          <TestimonialsCard
            key="testimonials"
            data={setBData.customer_insights}
          />
        ) : companyApiErrors?.setB ? (
          renderApiErrorCard("Customer Testimonials", companyApiErrors)
        ) : null
      ) : null,
      companyCards &&
      companyCards.some((card) => card.name === "Key Influencers") ? (
        setFData?.influencers &&
        setFData.influencers.length > 0 &&
        setFData.influencers[0].name !== "" ? (
          <InfluencersCard key="influencers" data={setFData.influencers} />
        ) : companyApiErrors?.setF ? (
          renderApiErrorCard("Key Influencers", companyApiErrors)
        ) : null
      ) : null,
    ].filter(Boolean);

    // Ensure all cards have keys
    return cards.map((card, index) => {
      if (card && !card.key) {
        return <React.Fragment key={`industry-${index}`}>{card}</React.Fragment>;
      }
      return card;
    });
  };

  // Get all cards
  const getAllCards = () => {
    return [
      ...getCorporateIntelligenceCards(),
      ...getFinancialIntelligenceCards(),
      ...getPersonnelCards(false),
      ...getSocialCards(),
      ...getIndustryLandscapeCards(),
      ...getSalesIntelligenceCards(),
    ];
  };

  // Get cards based on active tab
  const toggleOrgChartFullScreen = () => {
    setIsOrgChartFullScreen(!isOrgChartFullScreen);
  };

  const getActiveTabCards = () => {
    let cards;
    switch (activeTab) {
      case "corporate intelligence":
        cards = getCorporateIntelligenceCards();
        return cards;
      case "financial intelligence":
        cards = getFinancialIntelligenceCards();
        return cards;
      case "industry intelligence":
        return getIndustryLandscapeCards();
      case "prospecting intelligence":
        return [
          <div key="prospecting-layout" className="w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left column: Recent Org Changes + People You Know stacked with no gap */}
              <div className="flex flex-col">
                {companyCards &&
                  companyCards.some((card) => card.name === "Recent Organizational Changes") &&
                  setEData?.recent_org_changes && (
                    <RecentOrgChangesCard
                      key="changes"
                      changes={setEData.recent_org_changes}
                      className="mb-0"
                    />
                  )}
                {peopleYouKnowData?.contacts &&
                  peopleYouKnowData.contacts.length > 0 && (
                    <CustomPeopleYouKnowCard
                      key="people-you-know"
                      data={peopleYouKnowData.contacts.map((c: { id?: string | number; name?: string; designation?: string; profile_pic?: string; email?: string; linked_in?: string }) => ({
                        id: c.id || "",
                        name: c.name || "",
                        title: c.designation,
                        profile_pic: c.profile_pic,
                        email: c.email,
                        linked_in: c.linked_in,
                      }))}
                      onPersonClick={handlePersonClick}
                    />
                  )}
              </div>
              {/* Right column: My Contacts + Emails */}
              <div className="flex flex-col gap-0">
                {companyCards &&
                  companyCards.some((card) => card.name === "Contacts") && (
                    <CompanyContactsCard
                      key="company-contacts-card"
                      domain={selectedCompanyDomain}
                      onContactClick={(contact) =>
                        handlePersonClick(contact.contactId || '', contact.name, contact.email, contact.linkedin)
                      }
                    />
                  )}
                {companyCards &&
                  companyCards.some((card) => card.name === "Emails") && (
                    <CompanyEmailsCard key="company-emails" domain={selectedCompanyDomain} />
                  )}
                {/* Associated Contacts (SAL-628) — cross-domain stakeholders; rendered
                    unconditionally when a companyId exists. Opens the contact directly in
                    the tabular tab view via the wired TabManager handler. At runtime the
                    handler arrives as onContactClick2 (onContactClick is usually undefined),
                    so prefer onContactClick and fall back to onContactClick2. These contacts
                    already have real ids, so we open the tab directly (no create-contact POST). */}
                {!!selectedCompanyId && (
                  <CompanyAssociatedContactsCard
                    key="company-associated-contacts"
                    companyId={selectedCompanyId}
                    onContactClick={(contactId, name, email, linkedin) => {
                      const open = onContactClick || onContactClick2;
                      open?.(contactId, name, email, linkedin);
                    }}
                  />
                )}
              </div>
            </div>
            <CompanyInsightsTab
              linkedinUrl={setBData?.digital_presence?.linkedin}
            />
          </div>,
        ].filter(Boolean);
      case "social intelligence":
        return getSocialCards();
      case "sales intelligence":
        return getSalesIntelligenceCards();
      case "meetings":
        return [
          <div key="meetings-tab" className="h-full w-full bg-teams-bg">
            <CompanyMeetingsTab
              domain={selectedCompanyDomain}
              onMeetingClick={(meeting) => {
                if (onMeetingClick) {
                  onMeetingClick(meeting);
                }
              }}
            />
          </div>
        ];
      case "org chart":
        return [
          <div key="org-chart" className={`${isOrgChartFullScreen ? 'fixed inset-0 z-50 bg-teams p-4 flex flex-col' : 'w-full h-full bg-teams shadow'}`}>
            <div className="relative">
              {/* Fullscreen button moved to OrgChart component */}
              <div className={`${isOrgChartFullScreen ? 'h-[100vh] flex flex-col flex-grow min-h-0 overflow-auto' : 'h-full overflow-hidden'} p-0`}>
                <OrgChart
                  domain={selectedCompanyDomain}// Pass your organization data here
                  className={`${isOrgChartFullScreen ? 'h-full flex-grow min-h-0' : 'h-full'} w-full`}
                  onContactClick={onContactClick2}
                  isFullScreen={isOrgChartFullScreen}
                  onToggleFullScreen={toggleOrgChartFullScreen}
                  companyId={selectedCompanyId || undefined}
                  initialOrgView={initialOrgView}
                />
              </div>
            </div>
          </div>
        ];
      case "insights":
        return [
          <div key="insights-tab" className="h-full w-full bg-teams-bg">
            <CompanyInsightsTab
              linkedinUrl={setBData?.digital_presence?.linkedin}
            />
          </div>
        ];
      case "ask vivi":
        // This tab is handled separately in the render method
        return [];
      case "all":
      default:
        return getAllCards();
    }
  };

  // Show empty state if no company is selected
  if (!selectedItemName) {
    if (selectedCompanyId) {
      return (
        <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
          <CompanyHeader title="" />
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm font-medium text-muted-foreground">Company not found</p>
          </div>
        </div>
      );
    }
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <CompanyHeader title="No Company Selected" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md">
              Select a company from the list to view its details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden max-w-full w-full min-w-0">
      <CompanyHeader
        title={selectedItemName}
        onToggleDetails={onToggleDetails}
        crmRedirectUrl={crmRedirectUrl}
        providerId={providerId}
      />

      {/* Tabs with styling similar to the screenshot */}
      <div className="flex px-4 pt-2 bg-teams-background overflow-hidden border-b border-teams-divider overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent ">
        {[
          "ask vivi",
          "corporate intelligence",
          "financial intelligence",
          "social intelligence",
          "industry intelligence",
          "prospecting intelligence",
          "sales intelligence",
          "meetings",
          "org chart",
        ]
          .filter(Boolean)
          .filter((tab) => isTabAvailable(tab))
          .map((tab) => (
            <button
              key={tab}
              className={`
              px-3 py-2 font-medium text-sm relative overflow-visible
              transition-all duration-300 ease-in-out rounded-t-lg min-w-0
              ${activeTab === tab
                  ? "dark:text-white text-black bg-teams-selected font-semibold"
                  : "text-teams-foreground dark:hover:text-white hover:bg-teams-hover"
                }
              focus:outline-none focus:ring-0 mx-0 first:ml-0 last:mr-0 flex-shrink
            `}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const newTab = tab as TabCategory;
                setActiveTab(newTab);
                // Update the URL based on the selected tab
                if (isStandaloneCompanyRoute && companyId) {
                  // Special handling for 'ask vivi' tab since it's not in tabToUrlMap
                  const pathSegment =
                    tab === "ask vivi" ? "ask-vivi" : tabToUrlMap[newTab as Exclude<TabCategory, "ask vivi">];
                  navigate(`/a/${companyId}/${pathSegment}`);
                }
              }}
            >
              {/* Tab text with scale animation on active */}
              <span
                className={`
                relative z-10 capitalize transition-transform duration-200 break-words text-center
                ${activeTab === tab ? "transform scale-105" : ""}
                line-clamp-2
              `}
              >
                {tab}
              </span>

              {/* Subtle glow effect for active tab */}
              {activeTab === tab && (
                <span className="absolute inset-0 bg-black/20 opacity-50 animate-pulse-subtle" />
              )}

              {/* Ripple effect on click */}
              {/* <span
                className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                w-0 h-0 rounded-full bg-white opacity-20
                ${activeTab === tab ? "animate-ripple" : ""}
              `}
              /> */}
            </button>
          ))}
      </div>

      {/* Enhanced Loading Banner - Show when loading or when it's a new company */}
      {(isNewCompanyLoading || isLoading) && (
        <div className="w-full bg-blue-50 dark:bg-blue-900/30 border-b border-blue-200 dark:border-blue-800 shadow-sm mb-4">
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
                  {isNewCompanyLoading ? 'Setting up the company... ' : loadingMessage}
                </p>
                {(isLongLoading || isNewCompanyLoading) && (
                  <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-1">
                    This may take up to a few minutes. Please wait...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto overflow-x-auto p-4 w-full max-w-full min-w-0">
        <div
          className="transition-opacity duration-300 ease-in-out"
          style={{ opacity: 1 }}
        >
          {isLoading && loadedApis === 0 ? (
            <div className="h-full flex items-center justify-center min-h-[300px]">
              <div className="flex flex-col items-center gap-4 p-6 bg-teams-bg-secondary/50 rounded-lg">
                <SyncLoader color="#4F46E5" size={10} margin={4} />
                <div className="text-center space-y-2">
                  <p className="text-teams-foreground font-medium text-lg">
                    Loading {selectedItemName || "Company"} Data
                  </p>
                  <p className="text-teams-foreground/70 text-sm animate-pulse">
                    {
                      [
                        "Gathering insights",
                        "Analyzing data",
                        "Preparing information",
                        "Almost there",
                      ][Math.floor((Date.now() / 1000) % 4)]
                    }
                    ...
                  </p>
                </div>
              </div>
            </div>
          ) : activeTab === "ask vivi" ? (
            <div className="w-full h-[calc(100vh-180px)] flex flex-col">
              <div className="h-full">
                <AskViviSimple
                  companyName={selectedItemName || undefined}
                  companyDomain={selectedCompanyDomain || undefined}
                  companyId={selectedCompanyId || undefined}
                  onContactClick2={handlePersonClick}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-auto w-full">
              {/* Show loading overlay if data is still loading but we have some cards */}
              {isLoading && (
                <div className="fixed top-0 left-0 right-0 z-10 pointer-events-none">
                  <div className="w-full bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="max-w-[2000px] mx-auto px-6 py-2 text-center">
                      <div className="flex items-center justify-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
                        <div className="h-2 w-2 rounded-full bg-blue-500 dark:bg-blue-400 animate-ping" />
                        <span>
                          {loadingMessage} {isLongLoading && "This may take up to a few minutes."}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "org chart" || activeTab === "prospecting intelligence" ? (
                <div className="w-full h-full bg-teams">
                  {getActiveTabCards()}
                </div>
              ) : (
                <>
                <Masonry
                  breakpointCols={
                    // Use specific breakpoints for sales intelligence tab when it only has PastMeetingsCard
                    activeTab === "sales intelligence" &&
                      getSalesIntelligenceCards().length === 1 &&
                      getSalesIntelligenceCards()[0]?.props?.className?.includes("card-container") ?
                      {
                        default: 1, // Force single column for Past Meetings card
                        1100: 1,
                        800: 1,
                        500: 1,
                      } :
                      {
                        default: 3,
                        1600: 3,
                        1300: 2,
                        800: 1,
                      }
                  }
                  className="flex w-full max-w-full masonry-grid overflow-hidden"
                  columnClassName="masonry-grid_column"
                >
                  {getActiveTabCards()}
                </Masonry>
                </>
              )}
            </div>
          )}
        </div>

        <style>{`
        .masonry-grid {
          display: flex;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
          margin-left: auto;
          margin-right: auto;
          gap: 0;
        }
        .masonry-grid_column {
          background-clip: padding-box;
          max-width: 100%;
          width: 100% !important;
          box-sizing: border-box;
          padding-left: 8px;
          padding-right: 8px;
        }
        .masonry-grid_column:first-child {
          padding-left: 0;
        }
        .masonry-grid_column:last-child {
          padding-right: 0;
        }
        .masonry-grid_column > div {
          margin-bottom: 0;
          max-width: 100%;
          width: 100%;
          box-sizing: border-box;
        }
        .card-container {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }
        /* Ensure equal card widths at all breakpoints */
        @media screen and (min-width: 1600px) {
          .masonry-grid_column {
            width: calc(33.333% - 5.33px) !important;
          }
        }
        @media screen and (max-width: 1599px) and (min-width: 1000px) {
          .masonry-grid_column {
            width: calc(50% - 8px) !important;
          }
        }
        @media screen and (max-width: 999px) and (min-width: 768px) {
          .masonry-grid_column {
            width: calc(50% - 8px) !important;
          }
        }
        @media screen and (max-width: 767px) {
          .masonry-grid_column {
            width: 100% !important;
            padding-left: 0;
            padding-right: 0;
          }
        }
        .scrollbar-thin::-webkit-scrollbar {
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 3px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background-color: rgba(156, 163, 175, 0.8);
        }
      `}</style>

        {showOrgChart && orgChartEmbedUrl && (
          <OrgChartPopup
            embedUrl={orgChartEmbedUrl}
            onClose={() => setShowOrgChart(false)}
          />
        )}
      </div>
    </div>
  );
}

