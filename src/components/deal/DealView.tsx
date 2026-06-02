import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { setEntityTag, clearEntityTag } from "@/utils/errorTracking";
import { useParams, useNavigate } from "react-router-dom";
import { format, parse, parseISO, isValid } from "date-fns";
import {
  CalendarIcon,
  DollarSign,
  Building,
  User,
  Tag,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  BarChart2,
  Globe,
  Network,
  TrendingUp,
  TrendingDown,
  Minus,
  Shield,
  AlertTriangle,
  Activity,
  Target,
  Users,
  Mail,
  Phone,
  Video,
  Ghost,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import { useDealCache, KeyPersonnel as KeyPersonnelHook } from "./hooks/useDealCache";
import { Deal, ActivityDrawerSelection, ActivityType, PastActivitiesFilter, PastActivitiesContact, ContactTimelineItem } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import DealHeader from "./DealHeader";
import DealCoachingTab from "./DealCoachingTab";
import PerformanceDebriefTab from "./coaching-v2/PerformanceDebriefTab";
import ActionItemsTab from "./action-items/ActionItemsTab";
import AmitDealInfoTab from "./AmitDealInfoTab";
import DealHealthV2Tab from "./DealHealthV2Tab";
import WinProbabilityTab from "./WinProbabilityTab";
import { StakeholderMapTab } from "./stakeholders/StakeholderMapTab";
import DealJourneyTab from "./DealJourneyTab";
import DealSummaryTab from "./DealSummaryTab";
import ForecastTab from "./ForecastTab";
import { ActivityModal, ItemDetailModal, ACTIVITY_LABELS } from "./ActivityDrawer";
import { PastActivitiesCard } from "./cards/PastActivitiesCard";
import { PastActivitiesFullModal } from "./cards/PastActivitiesFullModal";
import DealHealthCardComponent from "@/components/deal-health/DealHealthCard";
import DealIntelligencePanel from "@/components/deal-health/DealIntelligencePanel";
import DealNarrative from "@/components/deal-health/DealNarrative";
import { useDiDealData } from "@/components/deal-health/hooks/useDiDealData";
import { useFeatureCards } from "@/hooks/useFeatureCards";
import { COLORS, getStatusBadgeClasses } from "@/lib/colors";
import { ContactCard, NormalizedContact } from "./cards/ContactCard";
import MeetingPreparationCard from "@/components/meetings/MeetingPreparationCard";
import { useDealMeetingSynthesis } from "./hooks/useDealMeetingSynthesis";
import { trackEvent } from "@/utils/analytics";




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

interface DealCard {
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

interface PeopleYouKnowPerson {
  id?: string;
  name: string;
  email: string;
  title?: string;
  designation?: string;
  company?: string;
  linkedin?: string;
  twitter?: string;
  phone?: string;
  location?: string;
  avatar?: string;
  role?: string;
  persona?: string;
}

interface DealActivity {
  engagement: {
    id: number;
    type: string;
    timestamp: number;
    bodyPreview: string;
    bodyPreviewHtml: string;
    createdAt: number;
  };
  associations: {
    dealIds: number[];
  };
  metadata: {
    body: string;
    status: string | null;
    subject: string | null;
    taskType: string | null;
  };
}

interface DealEvent {
  id?: string;
  subject?: string;
  start?: string;
  end?: string;
  timestamp?: number | string;
  date?: string;
  location?: string;
  description?: string;
  link?: string | null;
  htmlbody?: string | null;
}

interface DealViewProps {
  deal?: Deal | null;
  dealId?: string;
  onCompanyClick?: (
    companyId: string,
    companyName: string,
    companyWebsite?: string
  ) => void;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
  onMeetingClick?: (meeting: {
    id: string;
    subject?: string;
    start?: string;
    end?: string;
    location?: string;
    description?: string;
  }) => void;
  onOrgChartClick?: (
    companyId: string,
    companyName: string,
    companyWebsite?: string
  ) => void;
  onDealHealthClick?: (dealId: string) => void;
  onShowSampleDealHealth?: (dealId: string) => void;
}

const DealView = ({
  deal: initialDeal,
  dealId: propDealId,
  onCompanyClick,
  onContactClick,

  onMeetingClick,
  onOrgChartClick,
  onDealHealthClick,
  onShowSampleDealHealth,
}: DealViewProps) => {
  const { dealId: paramDealId } = useParams<{ dealId: string }>();
  const navigate = useNavigate();
  const dealId = propDealId || paramDealId;

  useEffect(() => {
    if (dealId) setEntityTag('dealId', dealId);
    return () => clearEntityTag('dealId');
  }, [dealId]);

  // ===== Deal Cache Hook =====
  const {
    dealDetails: dealDetailsState,
    activities: activitiesState,
    dealEvents: dealEventsState,
    dealEventsCount,
    eventsHasMore,
    isLoadingMoreEvents,
    loadMoreEvents,
    upcomingEvents: upcomingEventsState,
    upcomingEventsCount,
    upcomingHasMore,
    isLoadingMoreUpcoming,
    loadMoreUpcomingEvents,
    peopleYouKnow: peopleYouKnowState,
    peopleYouShouldKnow: peopleYouShouldKnowState,
    suggestedPeopleFromOrg: suggestedPeopleFromOrgState,
    suggestedPeopleFromOrgHasContacts,
    contactActivities: contactActivitiesState,
    isCachedVisit,
    refreshDealSection,
  } = useDealCache(dealId, initialDeal);

  // Map hook return values to existing variable names used by JSX
  const deal = dealDetailsState.data;
  // Show loading if hook is loading, or if deal data belongs to a different deal (stale data)
  const isDealStale = deal && dealId && deal.id !== dealId && deal.crmdealid !== dealId;
  const isLoading = (dealDetailsState.loading && !dealDetailsState.data) || !!isDealStale;
  const error = dealDetailsState.error && !dealDetailsState.data ? dealDetailsState.error : null;
  const activities = activitiesState.data || [];
  const isActivitiesLoading = activitiesState.loading && !activitiesState.data;
  const activitiesError = activitiesState.error;
  const dealEvents = dealEventsState.data || [];
  const isDealEventsLoading = dealEventsState.loading && !dealEventsState.data;
  const dealEventsError = dealEventsState.error;

  // Always fetch DI deal data (0942556A) on page load
  const { data: diData, isLoading: isDiLoading } = useDiDealData(dealId);

  const synthVm = useDealMeetingSynthesis(dealId);

  // Fire deal_meeting_intelligence_viewed once per page session when synthesis first populates
  const synthViewedRef = useRef(false);
  const synthHasPrep = !!(
    synthVm.data &&
    (
      (synthVm.data.overview?.length ?? 0) > 0 ||
      (synthVm.data.open_action_items?.length ?? 0) > 0 ||
      (synthVm.data.unanswered_questions?.length ?? 0) > 0 ||
      (synthVm.data.talking_points?.length ?? 0) > 0 ||
      (synthVm.data.watch_outs?.length ?? 0) > 0
    )
  );
  useEffect(() => {
    if (synthHasPrep && !synthViewedRef.current) {
      synthViewedRef.current = true;
      trackEvent("deal_meeting_intelligence_viewed", {
        dealId: dealId ?? "",
        meetingCount: synthVm.meetingCount ?? undefined,
      });
    }
  }, [synthHasPrep, dealId, synthVm.meetingCount]);

  // Reset the viewed flag when the dealId changes (user navigates to a different deal)
  useEffect(() => {
    synthViewedRef.current = false;
  }, [dealId]);

  const upcomingEvents = upcomingEventsState.data || [];
  const isUpcomingEventsLoading = upcomingEventsState.loading && !upcomingEventsState.data;
  const upcomingEventsError = upcomingEventsState.error;
  const peopleYouKnow = peopleYouKnowState.data || [];
  const isPeopleYouKnowLoading = peopleYouKnowState.loading && !peopleYouKnowState.data;
  const peopleError = peopleYouKnowState.error;
  const peopleYouShouldKnow = peopleYouShouldKnowState.data || [];
  const isPeopleYouShouldKnowLoading = peopleYouShouldKnowState.loading && !peopleYouShouldKnowState.data;
  const peopleYouShouldKnowError = peopleYouShouldKnowState.error;
  const suggestedPeopleFromOrg = suggestedPeopleFromOrgState.data || [];
  const isSuggestedPeopleFromOrgLoading = suggestedPeopleFromOrgState.loading && !suggestedPeopleFromOrgState.data;
  const suggestedPeopleFromOrgError = suggestedPeopleFromOrgState.error;
  const contactActivities = contactActivitiesState.data || {};
  const isContactActivitiesLoading = contactActivitiesState.loading && !contactActivitiesState.data;

  // Card configuration state
  const [activeTab, setActiveTab] = useState("overview");
  const [simulationConfig, setSimulationConfig] = useState<any>(null);
  const [dealCards, setDealCards] = useState<DealCard[]>([]);

  // UI-only state
  const [visiblePastCount, setVisiblePastCount] = useState(2);
  const [visibleUpcomingCount, setVisibleUpcomingCount] = useState(2);
  const [showFutureEventsModal, setShowFutureEventsModal] = useState(false);
  const [showPastEventsModal, setShowPastEventsModal] = useState(false);
  const [showPeopleYouKnowModal, setShowPeopleYouKnowModal] = useState(false);
  const [showEltModal, setShowEltModal] = useState(false);
  const [isCreatingContact, setIsCreatingContact] = useState(false);
  const [showSuggestedPeopleModal, setShowSuggestedPeopleModal] = useState(false);
  const [isDealIntelligenceOpen, setIsDealIntelligenceOpen] = useState(false);
  const [activityModalSelection, setActivityModalSelection] = useState<ActivityDrawerSelection | null>(null);
  const [pastActivitiesFilter, setPastActivitiesFilter] = useState<PastActivitiesFilter>({ contactIds: [], activityTypes: [] });
  const [showPastActivitiesModal, setShowPastActivitiesModal] = useState(false);
  const [pastActivitySelectedItem, setPastActivitySelectedItem] = useState<ContactTimelineItem | null>(null);
  const [showNudge, setShowNudge] = useState(true); // Default to true for demo purposes
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  useEffect(() => {
    setPastActivitiesFilter({ contactIds: [], activityTypes: [] });
  }, [dealId]);

  // Derive PastActivitiesContact[] from peopleYouKnow for the Past Activities card and filter
  const pastActivitiesContacts: PastActivitiesContact[] = (peopleYouKnow || [])
    .filter((p) => !!p.id)
    .map((p) => ({
      id: p.id!,
      name: p.name || p.email || "Unknown",
      email: p.email,
      profile_pic: p.avatar,
    }));

  const filteredDealEvents = dealEvents;

  // Reset visible counts when deal changes
  useEffect(() => {
    setVisiblePastCount(2);
    setVisibleUpcomingCount(2);
  }, [dealId]);

  // Load cards from localStorage when component mounts
  useEffect(() => {
    try {
      const storedCards = localStorage.getItem("askViviCards");
      if (storedCards) {
        const cards: DealCard[] = JSON.parse(storedCards);
        // Filter cards that belong to Deals feature and are active, then sort by showSequence
        const filteredCards = cards
          .filter(
            (card) =>
              card.isActive &&
              (card.feature?.name === "Deals" || card.featureId === "b8bb3e97-a30d-4c15-bee1-91796b404550")
          )
          .sort((a, b) => a.showSequence - b.showSequence);
        setDealCards(filteredCards);
        console.log("Deal cards loaded:", filteredCards.length, filteredCards.map(c => c.name));
      }
    } catch (error) {
      console.error("Error loading deal card configurations:", error);
      setDealCards([]);
    }
  }, []);




  // Function to handle click on a person in People You Should Know card
  const handlePersonClick = async (person: KeyPersonnelHook) => {
    try {
      console.log("person", person);
      setIsCreatingContact(true);
      console.log("isCreatingContact", isCreatingContact);


      // Split name into first and last name
      const nameParts = person.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      console.log("firstName", firstName);
      console.log("lastName", lastName);


      // Make API call to create contact
      const response = await fetch(`${API_BASE_URL}/8D1FD405?${getAppVersionParam()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          FirstName: firstName,
          LastName: lastName,
          Email: person.email,
          Linkedin: person.linked_in || '',
          Designation: person.title || ''
        })
      });


      if (!response.ok) {
        throw new Error(`Failed to create contact: ${response.status}`);
      }


      const data = await response.json();


      // Navigate to contact tab with the returned data
      onContactClick(
        data.contactId,
        person.name,
        data.email || person.email,
        data.linkedin || person.linked_in
      );

      // Update people_you_know cache with the new contact
      try {
        const newContact = {
          id: data.contactId,
          name: person.name,
          email: data.email || person.email || "",
          title: person.title,
          linkedin: data.linkedin || person.linked_in,
        };
        const updatedPeopleYouKnow = [...peopleYouKnow, newContact];
        await refreshDealSection("people_you_know", updatedPeopleYouKnow);
      } catch {
        // Cache write failure is non-critical
      }
    } catch (error) {
      console.error('Error creating contact:', error);
      toast({
        title: 'Error',
        description: 'Failed to create contact. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCreatingContact(false);
    }
  };




























  // Format currency
  const formatCurrency = (amount: string | number) => {
    const numericAmount =
      typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(numericAmount)) return "$0";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericAmount);
  };

  // Get stage color
  const getStageColor = (stage: string) => {
    const stageMap: { [key: string]: string } = {
      closedwon: getStatusBadgeClasses('success'),
      closedlost: getStatusBadgeClasses('error'),
      contractsent: getStatusBadgeClasses('warning'),
    };
    return stageMap[stage.toLowerCase()] || "bg-[#444791] text-white hover:bg-[#444791]/80 border-[#444791]";
  };

  // Format stage name
  const formatStageName = (stage: string) => {
    if (!stage) return "";
    // Handles camelCase, PascalCase, snake_case, and sentences
    const spaced = stage
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2");

    return spaced
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Helper to get activity badge colors with more subtle tones
  const getActivityBadgeClass = (type: string) => {
    switch (type) {
      case "NOTE":
        return "bg-blue-100 text-blue-700 hover:bg-blue-200/80 border border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800/50";
      case "TASK":
        return getStatusBadgeClasses('warning') + " hover:bg-amber-200/80 border border-amber-200 dark:border-amber-800/50";
      default: // For EMAIL etc.
        return getStatusBadgeClasses('success') + " hover:bg-green-200/80 border border-green-200 dark:border-green-800/50";
    }
  };

  const orgChartCompanyId =
    deal?.companyId ||
    deal?.Companies?.[0]?.CompanyId ||
    deal?.companies?.[0]?.companyId ||
    deal?.id ||
    null;

  const orgChartCompanyDomain =
    deal?.companyDomain ||
    deal?.Companies?.[0]?.CompanyDomain ||
    deal?.companies?.[0]?.companyDomain ||
    (deal?.name ? `${deal.name.split(' ')[0].toLowerCase()}.com` : null);

  const orgChartCompanyName =
    deal?.companies?.[0]?.companyName ||
    deal?.Companies?.[0]?.CompanyName ||
    deal?.name?.split(' ')[0] ||
    null;

  const dealHealthCards = useFeatureCards("Deals");
  const shouldShowDealHealthCard = dealHealthCards("Deal Health Score");

  const handleOrgChartClick = () => {
    if (!orgChartCompanyId || !orgChartCompanyName) {
      return;
    }
    if (onOrgChartClick) {
      onOrgChartClick(orgChartCompanyId, orgChartCompanyName, orgChartCompanyDomain ?? undefined);
    }
  };

  // Early return for loading state
  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-12 w-3/4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  // Early return for error state
  if (error) {
    return (
      <div className="p-4 text-center">
        <div className={`p-4 rounded-md ${getStatusBadgeClasses('error')}`}>
          <h3 className="text-lg font-medium">Error Loading Deal</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Early return for no deal found
  if (!deal) {
    return (
      <div className="p-4 text-center">
        <div className={`p-4 rounded-md ${getStatusBadgeClasses('warning')}`}>
          <h3 className="text-lg font-medium">Deal Not Found</h3>
          <p>The requested deal could not be found.</p>
        </div>
      </div>
    );
  }

  // Main component return
  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-1 overflow-hidden min-h-0">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <DealHeader
          title={deal.name}
          amount={deal.amount}
          stage={deal.stage}
          crmRedirectUrl={deal.crmRedirectUrl}
          providerId={deal.providerid}
          companyName={orgChartCompanyName}
          companyDomain={orgChartCompanyDomain}
          companyId={orgChartCompanyId}
          onOrgChartClick={handleOrgChartClick}
          onCompanyClick={onCompanyClick}
          createDate={deal.createdate || (deal as any).createDate || (deal as any).createddate || (deal as any).CreatedDate || null}
          closeDate={deal.closeddate || (deal as any).closedDate || (deal as any).closeDate || (deal as any).CloseDate || (deal as any).closedate || null}
          // New fields
          ownerName={deal.ownerName || "Amit Aggarwal"}
          healthScore={72} // Mocking for now, could be derived from diData.summary.score
          daysOpen={Math.floor((new Date().getTime() - new Date(deal.createdate || Date.now()).getTime()) / (1000 * 60 * 60 * 24))}
          lastActivityDate={activities[0]?.engagement?.createdAt ? new Date(activities[0].engagement.createdAt).toISOString() : new Date(Date.now() - 86400000 * 3).toISOString()}
          riskLevel="Low"
        />
        <div className="border-b px-4 bg-background">
          <TabsList className="h-10 bg-transparent p-0 gap-6 overflow-x-auto">
            <TabsTrigger value="overview" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Overview</TabsTrigger>
            <TabsTrigger value="amit-info" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Amit's Deal Info</TabsTrigger>
            <TabsTrigger value="deal-health-v2" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Amit's Deal Health v2</TabsTrigger>
            <TabsTrigger value="win-probability" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Win Probability</TabsTrigger>
            <TabsTrigger value="coaching" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Live Simulation</TabsTrigger>
            <TabsTrigger value="coaching-debrief" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Performance Debrief</TabsTrigger>
            <TabsTrigger value="action-items" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Action Items</TabsTrigger>
            <TabsTrigger value="summary" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Deal Summary</TabsTrigger>
            <TabsTrigger value="journey" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Deal Journey</TabsTrigger>
            <TabsTrigger value="stakeholders" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Stakeholders</TabsTrigger>
            <TabsTrigger value="forecast" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-xs font-medium whitespace-nowrap">Forecast</TabsTrigger>
          </TabsList>
        </div>

        {showNudge && !nudgeDismissed && (
          <div className="mx-4 mt-4 p-3 bg-teams-accent/10 border border-teams-accent/30 rounded-xl flex items-center justify-between animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-teams-accent flex items-center justify-center">
                <Zap className="w-4 h-4 text-white fill-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-teams-accent">Your win score updated after Q2 Strategy Alignment on May 9, 2026.</p>
                <p className="text-[10px] text-muted-foreground">Score moved from 52% to 61% — competitor mention detected, executive attended. <a href="#" className="text-teams-link hover:underline ml-1">View battle card</a></p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-teams-accent/20" onClick={() => setNudgeDismissed(true)}>
              <XCircle className="w-4 h-4 text-teams-accent" />
            </Button>
          </div>
        )}

        <TabsContent value="overview" className="flex-1 overflow-auto p-4 mt-0 border-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">

            {/* ── Left section (cols 1+2): Meeting Intelligence on top, then top row, then bottom row ── */}
            <div className="md:col-span-2 flex flex-col gap-4">

            {/* Meeting Intelligence — wide, top of the page across cols 1+2 */}
            <MeetingPreparationCard
              title="Meeting Intelligence"
              data={synthVm.data}
              loading={synthVm.isLoading}
              error={synthVm.error}
              meetingCount={synthVm.meetingCount}
              processing={synthVm.processing}
              context="deal"
              onModalOpen={() =>
                trackEvent("deal_meeting_intelligence_expanded", {
                  dealId: dealId ?? "",
                  meetingCount: synthVm.meetingCount ?? undefined,
                })
              }
              emptyAction={{
                label: "Schedule a meeting",
                onClick: () => navigate("/m/"),
              }}
            />

            {/* Inner sub-grid: two independent flex-col columns for masonry behaviour */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">

            {/* Inner col 1: Deal Health + Deal Summary (stacks independently) */}
            <div className="flex flex-col gap-4">
              <DealHealthCardComponent dealId={dealId} />
              <DealIntelligencePanel
                dealId={dealId}
                isOpen={isDealIntelligenceOpen}
                onClose={() => setIsDealIntelligenceOpen(false)}
              />
              <DealNarrative dealId={dealId} />
            </div>

            {/* Inner col 2: People You Know + People You Should Know (stacks independently) */}
            <div className="flex flex-col gap-4">

            {/* People You Know */}
            <Card className="relative">
                  {peopleYouKnow.length > 0 && (
                    <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                      {peopleYouKnow.length}
                    </span>
                  )}
                  <CardHeader className="p-2 pb-4">
                    <h3 className="text-sm font-medium flex items-center">
                      <User className="w-4 h-4 mr-2 text-teams-accent" /> People You Know
                    </h3>
                  </CardHeader>
                  <CardContent>
                    {isPeopleYouKnowLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    ) : peopleError ? (
                      <div className="p-3 text-sm text-muted-foreground bg-muted/30 rounded-md flex items-center">
                        <XCircle className="w-4 h-4 mr-2 text-destructive" />
                        Unable to load people you know. Please try again later.
                      </div>
                    ) :
                      peopleYouKnow.length > 0 ? (
                        <div className="space-y-3">
                          {peopleYouKnow.slice(0, 2).map((person, index) => {
                            const actStats = person.id ? contactActivities[person.id] : undefined;
                            const normalizedContact: NormalizedContact = {
                              id: person.id,
                              name: person.name,
                              email: person.email,
                              title: person.title,
                              designation: person.designation,
                              avatar: person.avatar,
                              linkedin: person.linkedin,
                              role: person.role,
                              persona: person.persona,
                              stats: person.id
                                ? {
                                    emailSent: actStats?.emailSent ?? 0,
                                    emailReceived: actStats?.emailReceived ?? 0,
                                    dmsSent: (actStats?.dm ?? 0) + (actStats?.voiceNote ?? 0) + (actStats?.videoNote ?? 0),
                                    callsDone: actStats?.call ?? 0,
                                    eventsScheduled: actStats?.meeting ?? 0,
                                    tasksDone: actStats?.task ?? 0,
                                    notesDone: actStats?.note ?? 0,
                                  }
                                : undefined,
                            };
                            return (
                              <ContactCard
                                key={person.id || person.email || `person-${index}`}
                                contact={normalizedContact}
                                variant="pyk"
                                statsLoading={isContactActivitiesLoading}
                                onClick={() => {
                                  if (onContactClick && person.id) {
                                    onContactClick(person.id, person.name || person.email || "Contact", person.email, person.linkedin);
                                  }
                                  if (person.id) {
                                    setActivityModalSelection(null);
                                    setPastActivitiesFilter({ contactIds: [person.id], activityTypes: [] });
                                  }
                                }}
                                onStatClick={person.id ? (activityType) => {
                                  setPastActivitiesFilter({ contactIds: [person.id!], activityTypes: [activityType] });
                                } : undefined}
                              />
                            );
                          })}
                          {peopleYouKnow.length > 2 && (
                            <Button variant="ghost" size="sm" className="w-full text-xs text-teams-link hover:text-teams-link-hover" onClick={() => setShowPeopleYouKnowModal(true)}>
                              View {peopleYouKnow.length - 2} more
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <User className="w-12 h-12 text-muted-foreground/30 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">
                            No contacts associated with this deal
                          </p>
                        </div>
                      )}
                  </CardContent>
                </Card>

            {/* People You Should Know - Suggested from Org */}
            <Card className="relative">
                {suggestedPeopleFromOrg.length > 0 && (
                  <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                    {suggestedPeopleFromOrg.length}
                  </span>
                )}
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-14px font-medium flex items-center">
                    <User className="w-4 h-4 mr-2 text-teams-accent" /> People You Should Know
                  </h3>
                </CardHeader>
                <CardContent>
                  {isSuggestedPeopleFromOrgLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ) : suggestedPeopleFromOrgError ? (
                    <div className="p-3 text-sm text-muted-foreground bg-muted/30 rounded-md flex items-center">
                      <XCircle className="w-4 h-4 mr-2 text-destructive" />
                      Unable to load suggested people. Please try again later.
                    </div>
                  ) : suggestedPeopleFromOrg.length > 0 ? (
                    <div className="space-y-3">
                      {suggestedPeopleFromOrg.slice(0, 2).map((person, index) => (
                        <ContactCard
                          key={person.id || index}
                          contact={{
                            id: person.id,
                            name: person.name,
                            email: person.email,
                            title: person.title,
                            profile_pic: person.profile_pic,
                            linked_in: person.linked_in,
                            role: person.role,
                            persona: person.persona,
                          }}
                          variant="pysk"
                          onClick={() => handlePersonClick(person)}
                        />
                      ))}
                      {suggestedPeopleFromOrg.length > 2 && (
                        <Button variant="ghost" size="sm" className="w-full text-xs text-teams-link hover:text-teams-link-hover" onClick={() => setShowSuggestedPeopleModal(true)}>
                          View {suggestedPeopleFromOrg.length - 2} more
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-xs font-medium text-muted-foreground">
                        {suggestedPeopleFromOrgHasContacts
                          ? "All identified contacts have been engaged"
                          : "No buying committee members identified yet"}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>{/* end inner col 2 */}

            </div>{/* end inner sub-grid */}

            </div>{/* end left section */}

            {/* ── Column 3: Future Events + ELT + People You Should Know ── */}
            <div className="flex flex-col gap-4">

            {/* Future Events */}
            <Card className="relative">
              {!isUpcomingEventsLoading && !upcomingEventsError && upcomingEventsCount > 0 && (
                <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                  {upcomingEventsCount}
                </span>
              )}
              <CardHeader className="p-2 pb-4">
                <h3 className="text-14px font-medium flex items-center">
                  <CalendarIcon className="w-4 h-4 mr-2 text-green-500" />
                  Future Events
                </h3>
              </CardHeader>
              <CardContent>
                {isUpcomingEventsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : upcomingEvents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-xs font-medium text-muted-foreground">No meetings scheduled.</p>
                    <p className="text-xs text-muted-foreground mt-1">Schedule your next step.</p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {upcomingEvents.slice(0, visibleUpcomingCount).map((event, index) => {
                      const rawDate = event.start || event.timestamp;
                      let dateLabel = "";
                      let timeLabel = "";
                      if (rawDate) {
                        const d = new Date(String(rawDate));
                        if (!isNaN(d.getTime())) {
                          dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                          timeLabel = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                        }
                      }
                      const handleUpcomingClick = () => {
                        const meetingId = event.id;
                        if (meetingId?.startsWith("CRM:")) return;
                        if (meetingId && onMeetingClick) {
                          onMeetingClick({ id: meetingId, subject: event.subject, start: event.start, end: event.end, location: event.location, description: event.description });
                          return;
                        }
                        if (meetingId) { navigate(`/m/${meetingId}`); return; }
                        const url = event.link as string | undefined;
                        if (url && typeof window !== "undefined") {
                          try { window.open(url, "_blank", "noopener,noreferrer"); } catch { /* ignore */ }
                        }
                      };
                      const visibleCount = Math.min(visibleUpcomingCount, upcomingEvents.length);
                      return (
                        <div key={event.id || index} className="flex gap-3 cursor-pointer group" onClick={handleUpcomingClick}>
                          <div className="flex flex-col items-center">
                            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
                              <CalendarIcon className="w-3.5 h-3.5 text-green-500" />
                            </div>
                            {index < visibleCount - 1 && <div className="w-px flex-1 bg-border mt-1 mb-1" />}
                          </div>
                          <div className="pb-4 flex-1 min-w-0">
                            {dateLabel && (
                              <p className="text-[11px] text-muted-foreground">
                                {dateLabel}{timeLabel && <><span className="mx-1 text-muted-foreground/40">•</span>{timeLabel}</>}
                              </p>
                            )}
                            <p className="text-xs font-medium mt-0.5 line-clamp-1 group-hover:text-teams-accent transition-colors">
                              {event.subject || "Event"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {upcomingEvents.length > 2 && (
                      <button className="w-full mt-2 text-[11px] text-teams-accent hover:underline text-center py-1" onClick={() => setShowFutureEventsModal(true)}>
                        Show more
                      </button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ELT */}
            <Card className="relative">
                {peopleYouShouldKnow.length > 0 && (
                  <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                    {peopleYouShouldKnow.length}
                  </span>
                )}
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-14px font-medium flex items-center">
                    <User className="w-4 h-4 mr-2 text-teams-accent" /> ELT
                  </h3>
                </CardHeader>
                <CardContent>
                  {isPeopleYouShouldKnowLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ) : peopleYouShouldKnowError ? (
                    <div className="p-3 text-sm text-muted-foreground bg-muted/30 rounded-md flex items-center">
                      <XCircle className="w-4 h-4 mr-2 text-destructive" />
                      Unable to load people data. Please try again later.
                    </div>
                  ) : peopleYouShouldKnow.length > 0 ? (
                    <div className="space-y-3">
                      {peopleYouShouldKnow.slice(0, 2).map((person, index) => (
                        <ContactCard
                          key={person.id || index}
                          contact={{
                            id: person.id,
                            name: person.name,
                            email: person.email,
                            title: person.title,
                            profile_pic: person.profile_pic,
                            linked_in: person.linked_in,
                            role: person.role,
                            persona: person.persona,
                            isAlumni: person.isAlumni,
                          }}
                          variant="elt"
                          onClick={() => handlePersonClick(person)}
                        />
                      ))}
                      {peopleYouShouldKnow.length > 2 && (
                        <Button variant="ghost" size="sm" className="w-full text-xs text-teams-link hover:text-teams-link-hover" onClick={() => setShowEltModal(true)}>
                          View {peopleYouShouldKnow.length - 2} more
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      {/* <User className="w-10 h-10 text-muted-foreground/50 mb-2" /> */}
                      <p className="text-xs font-medium text-muted-foreground mb-1">No people to show</p>
                      <p className="text-xs text-muted-foreground/70">We couldn't find any people for this deal</p>
                    </div>
                  )}
                </CardContent>
              </Card>

            {/* Past Activities */}
            {dealCards.some((card) => card.name === "Deal Activities") && (
              <div className="deal-activity-card w-full">
                <PastActivitiesCard
                  dealId={dealId}
                  contacts={pastActivitiesContacts}
                  filter={pastActivitiesFilter}
                  onFilterChange={setPastActivitiesFilter}
                  onShowMore={() => setShowPastActivitiesModal(true)}
                  onItemClick={(item) => {
                    if (item.type === "meetings") {
                      if (item.id?.startsWith("CRM:")) return;
                      if (onMeetingClick) {
                        onMeetingClick({ id: item.id, subject: item.subject });
                      } else {
                        navigate(`/m/${item.id}`);
                      }
                    } else {
                      setPastActivitySelectedItem(item);
                    }
                  }}
                  enabled={!showPastActivitiesModal}
                />
              </div>
            )}

            </div>{/* end col 3 */}

          </div>{/* end grid */}
        </TabsContent>


        <TabsContent value="amit-info" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <AmitDealInfoTab deal={deal} diData={diData} isDiLoading={isDiLoading} availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]} />
        </TabsContent>
        <TabsContent value="coaching" className="flex-1 overflow-hidden p-4 mt-0 border-none h-full">
          <DealCoachingTab 
            dealId={dealId} 
            availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]} 
            simulationConfig={simulationConfig}
          />
        </TabsContent>
        <TabsContent value="coaching-debrief" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <PerformanceDebriefTab 
            onTryAgain={() => setActiveTab("coaching")} 
            onBackToHub={() => setActiveTab("overview")}
            availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]}
          />
        </TabsContent>
        <TabsContent value="action-items" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <ActionItemsTab 
            deal={deal} 
            availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]}
          />
        </TabsContent>
        <TabsContent value="deal-health-v2" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <DealHealthV2Tab deal={deal} diData={diData} />
        </TabsContent>
        <TabsContent value="win-probability" className="flex-1 overflow-hidden p-0 mt-0 border-none h-full">
          <WinProbabilityTab 
            deal={deal} 
            diData={diData} 
            activities={activities} 
            people={peopleYouKnow} 
            upcomingEvents={upcomingEvents} 
          />
        </TabsContent>
        <TabsContent value="stakeholders" className="flex-1 overflow-auto p-0 mt-0 border-none">
          <StakeholderMapTab
            orgPeople={[...(suggestedPeopleFromOrg || []), ...(peopleYouShouldKnow || [])]}
            companyName={(deal as any)?.companyName || (deal as any)?.company || deal?.name || ""}
            dealId={dealId}
          />
        </TabsContent>
        <TabsContent value="forecast" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <ForecastTab deal={deal} />
        </TabsContent>
         <TabsContent value="summary" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <DealSummaryTab deal={deal} availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]} />
        </TabsContent>
        <TabsContent value="journey" className="flex-1 overflow-auto p-0 mt-0 border-none h-full">
          <DealJourneyTab deal={deal} availablePeople={[...(peopleYouKnow || []), ...(peopleYouShouldKnow || []), ...(suggestedPeopleFromOrg || [])]} />
        </TabsContent>
      </Tabs>
      <ActivityModal
        selection={activityModalSelection}
        onClose={() => setActivityModalSelection(null)}
        dealId={dealId}
      />

      {/* Past Activities Full Modal */}
      <PastActivitiesFullModal
        open={showPastActivitiesModal}
        onClose={() => setShowPastActivitiesModal(false)}
        dealId={dealId}
        contacts={pastActivitiesContacts}
        initialFilter={pastActivitiesFilter}
        onMeetingClick={onMeetingClick}
      />

      <ItemDetailModal
        item={pastActivitySelectedItem}
        label={pastActivitySelectedItem ? (ACTIVITY_LABELS[pastActivitySelectedItem.type] ?? pastActivitySelectedItem.type) : ""}
        onClose={() => setPastActivitySelectedItem(null)}
      />

      {/* People You Know Modal */}
      <Dialog open={showPeopleYouKnowModal} onOpenChange={(open) => !open && setShowPeopleYouKnowModal(false)}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-teams-accent" /> People You Know ({peopleYouKnow.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-4 py-2">
            {peopleYouKnow.map((person, index) => {
              const actStats = person.id ? contactActivities[person.id] : undefined;
              return (
                <ContactCard
                  key={person.id || person.email || `pyk-modal-${index}`}
                  contact={{
                    id: person.id,
                    name: person.name,
                    email: person.email,
                    title: person.title,
                    designation: person.designation,
                    avatar: person.avatar,
                    linkedin: person.linkedin,
                    role: person.role,
                    persona: person.persona,
                    stats: person.id
                      ? {
                          emailSent: actStats?.emailSent ?? 0,
                          emailReceived: actStats?.emailReceived ?? 0,
                          dmsSent: (actStats?.dm ?? 0) + (actStats?.voiceNote ?? 0) + (actStats?.videoNote ?? 0),
                          eventsScheduled: actStats?.meeting ?? 0,
                          tasksDone: actStats?.task ?? 0,
                          notesDone: actStats?.note ?? 0,
                        }
                      : undefined,
                  }}
                  variant="pyk"
                  onClick={() => {
                    setShowPeopleYouKnowModal(false);
                    if (onContactClick && person.id) onContactClick(person.id, person.name || person.email || "Contact", person.email, person.linkedin);
                    if (person.id) { setActivityModalSelection(null); setPastActivitiesFilter({ contactIds: [person.id], activityTypes: [] }); }
                  }}
                  onStatClick={person.id ? (activityType) => {
                    setShowPeopleYouKnowModal(false);
                    setPastActivitiesFilter({ contactIds: [person.id!], activityTypes: [activityType] });
                  } : undefined}
                />
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* ELT Modal */}
      <Dialog open={showEltModal} onOpenChange={(open) => !open && setShowEltModal(false)}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-teams-accent" /> ELT ({peopleYouShouldKnow.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-4 py-2">
            {peopleYouShouldKnow.map((person, index) => (
              <ContactCard
                key={person.id || index}
                contact={{
                  id: person.id,
                  name: person.name,
                  email: person.email,
                  title: person.title,
                  profile_pic: person.profile_pic,
                  linked_in: person.linked_in,
                  role: person.role,
                  persona: person.persona,
                  isAlumni: person.isAlumni,
                }}
                variant="elt"
                onClick={() => { setShowEltModal(false); handlePersonClick(person); }}
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* People You Should Know Modal */}
      <Dialog open={showSuggestedPeopleModal} onOpenChange={(open) => !open && setShowSuggestedPeopleModal(false)}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-teams-accent" /> People You Should Know ({suggestedPeopleFromOrg.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-4 py-2">
            {suggestedPeopleFromOrg.map((person, index) => (
              <ContactCard
                key={person.id || index}
                contact={{
                  id: person.id,
                  name: person.name,
                  email: person.email,
                  title: person.title,
                  profile_pic: person.profile_pic,
                  linked_in: person.linked_in,
                  role: person.role,
                  persona: person.persona,
                }}
                variant="pysk"
                onClick={() => { setShowSuggestedPeopleModal(false); handlePersonClick(person); }}
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Future Events Modal */}
      <Dialog open={showFutureEventsModal} onOpenChange={(open) => !open && setShowFutureEventsModal(false)}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-green-500" /> Future Events ({upcomingEvents.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="space-y-0">
              {upcomingEvents.map((event, index) => {
                const rawDate = event.start || event.timestamp;
                let dateLabel = "";
                let timeLabel = "";
                if (rawDate) {
                  const d = new Date(String(rawDate));
                  if (!isNaN(d.getTime())) {
                    dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                    timeLabel = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                  }
                }
                return (
                  <div key={event.id || index} className="flex gap-3 cursor-pointer group" onClick={() => {
                    setShowFutureEventsModal(false);
                    const meetingId = event.id;
                    if (meetingId?.startsWith("CRM:")) return;
                    if (meetingId && onMeetingClick) { onMeetingClick({ id: meetingId, subject: event.subject, start: event.start, end: event.end, location: event.location, description: event.description }); return; }
                    if (meetingId) { navigate(`/m/${meetingId}`); return; }
                    const url = event.link as string | undefined;
                    if (url) window.open(url, "_blank", "noopener,noreferrer");
                  }}>
                    <div className="flex flex-col items-center">
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
                        <CalendarIcon className="w-3.5 h-3.5 text-green-500" />
                      </div>
                      {index < upcomingEvents.length - 1 && (
                        <div className="w-px flex-1 bg-border mt-1 mb-1" />
                      )}
                    </div>
                    <div className="pb-4 flex-1 min-w-0">
                      {dateLabel && (
                        <p className="text-[11px] text-muted-foreground">
                          {dateLabel}{timeLabel && <><span className="mx-1 text-muted-foreground/40">•</span>{timeLabel}</>}
                        </p>
                      )}
                      <p className="text-xs font-medium mt-0.5 line-clamp-2 group-hover:text-teams-accent transition-colors">
                        {event.subject || "Event"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Past Events Modal */}
      <Dialog open={showPastEventsModal} onOpenChange={(open) => !open && setShowPastEventsModal(false)}>
        <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-teams-accent" /> Past Events ({filteredDealEvents.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="space-y-0">
              {filteredDealEvents.map((event, index) => {
                const rawDate = event.start || event.timestamp || event.date;
                let dateLabel = "";
                let timeLabel = "";
                if (rawDate) {
                  const d = new Date(String(rawDate));
                  if (!isNaN(d.getTime())) {
                    dateLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                    timeLabel = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                  }
                }
                const rawLocation = event.location || event.description || "";
                const url = (event.link as string | undefined) || (event.htmlbody as string | undefined);
                return (
                  <div key={event.id || index} className="flex gap-3 cursor-pointer group" onClick={() => {
                    setShowPastEventsModal(false);
                    const meetingId = event.id;
                    if (meetingId?.startsWith("CRM:")) return;
                    if (meetingId && onMeetingClick) { onMeetingClick({ id: meetingId, subject: event.subject, start: event.start, end: event.end, location: event.location, description: event.description || (typeof rawLocation === "string" ? rawLocation : undefined) }); return; }
                    if (meetingId) { navigate(`/m/${meetingId}`); return; }
                    if (url) { try { window.open(url, "_blank", "noopener,noreferrer"); } catch { /* ignore */ } }
                  }}>
                    <div className="flex flex-col items-center">
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
                        <CalendarIcon className="w-3.5 h-3.5 text-orange-400" />
                      </div>
                      {index < filteredDealEvents.length - 1 && (
                        <div className="w-px flex-1 bg-border mt-1 mb-1" />
                      )}
                    </div>
                    <div className="pb-4 flex-1 min-w-0">
                      {dateLabel && (
                        <p className="text-[11px] text-muted-foreground">
                          {dateLabel}{timeLabel && <><span className="mx-1 text-muted-foreground/40">•</span>{timeLabel}</>}
                        </p>
                      )}
                      <p className="text-xs font-medium mt-0.5 line-clamp-2 group-hover:text-teams-accent transition-colors">
                        {event.subject || "Event"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      </div>
    </div>
  );
};

const DealViewWithBoundary: React.FC<DealViewProps> = (props) => (
  <ErrorBoundary componentName="DealView" entityType="deal" entityId={props.dealId}>
    <DealView {...props} />
  </ErrorBoundary>
);

export default DealViewWithBoundary;

