import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Masonry from "react-masonry-css";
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
  Linkedin,
  Globe,
  MessageSquare,
  Network,
  Send,
  Inbox,
} from "lucide-react";
import { API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import { useDealCache, KeyPersonnel as KeyPersonnelHook } from "./hooks/useDealCache";
import { Deal, ActivityDrawerSelection, PastActivitiesFilter, PastActivitiesContact } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import DealHeader from "./DealHeader";
import { ActivityModal } from "./ActivityDrawer";
import { PastActivitiesCard } from "./cards/PastActivitiesCard";
import { PastActivitiesFullModal } from "./cards/PastActivitiesFullModal";
import DealHealthCardComponent from "@/components/deal-health/DealHealthCard";
import DealIntelligencePanel from "@/components/deal-health/DealIntelligencePanel";
import { useFeatureCards } from "@/hooks/useFeatureCards";
import { COLORS, getStatusBadgeClasses } from "@/lib/colors";
import { getRoleColor } from "@/components/company/orgChartComponents/utils/roleUtils";
import { getPersonaColor } from "@/components/company/orgChartComponents/utils/personaUtils";



// Helper function to get initials from a name or email
const getInitials = (name: string): string => {
  if (!name) return "?";

  if (name.includes("@")) {
    name = name.split("@")[0];
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Helper function to generate a consistent avatar color based on name
const getAvatarColor = (name: string): string => {
  const colors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-red-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-teal-500",
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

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
    null;

  const orgChartCompanyDomain =
    deal?.companyDomain ||
    deal?.Companies?.[0]?.CompanyDomain ||
    deal?.companies?.[0]?.companyDomain ||
    null;

  const orgChartCompanyName =
    deal?.companies?.[0]?.companyName ||
    deal?.Companies?.[0]?.CompanyName ||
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
      <div className="flex flex-col flex-1 min-w-0">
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
      />
      <div className="p-4 overflow-auto flex-1">
        <Masonry
          breakpointCols={{
            default: 3,
            1800: 3,
            1400: 2,
            1100: 2,
            900: 1
          }}
          className="masonry-grid"
          columnClassName="masonry-grid_column"
        >
          {shouldShowDealHealthCard && (
            <div className="relative">
              <DealHealthCardComponent
                dealId={dealId}
                onDealHealthClick={
                  onDealHealthClick && dealId
                    ? () => onDealHealthClick(dealId)
                    : () => setIsDealIntelligenceOpen(true)
                }
                onShowSampleDealHealth={
                  onShowSampleDealHealth && dealId
                    ? () => onShowSampleDealHealth(dealId)
                    : undefined
                }
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <span className="text-2xl font-bold text-muted-foreground/20 rotate-[-15deg] select-none whitespace-nowrap">Work in Progress</span>
              </div>
            </div>
          )}

          {!onDealHealthClick && (
            <div className="relative">
              <DealIntelligencePanel
                dealId={dealId}
                isOpen={isDealIntelligenceOpen}
                onClose={() => setIsDealIntelligenceOpen(false)}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <span className="text-2xl font-bold text-muted-foreground/20 rotate-[-15deg] select-none whitespace-nowrap">Work in Progress</span>
              </div>
            </div>
          )}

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
                  <p className="text-xs font-medium text-muted-foreground">No future events</p>
                  <p className="text-xs text-muted-foreground/70 hidden">
                    No scheduled events found for this deal
                  </p>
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
                      if (meetingId && onMeetingClick) {
                        onMeetingClick({
                          id: meetingId,
                          subject: event.subject,
                          start: event.start,
                          end: event.end,
                          location: event.location,
                          description: event.description,
                        });
                        return;
                      }
                      if (meetingId) {
                        navigate(`/m/${meetingId}`);
                        return;
                      }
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
                          {index < visibleCount - 1 && (
                            <div className="w-px flex-1 bg-border mt-1 mb-1" />
                          )}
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
                    <button
                      className="w-full mt-2 text-[11px] text-teams-accent hover:underline text-center py-1"
                      onClick={() => setShowFutureEventsModal(true)}
                    >
                      Show more
                    </button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Past Events */}
          <Card className="relative">
            {!isDealEventsLoading && !dealEventsError && dealEventsCount > 0 && (
              <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                {dealEventsCount}
              </span>
            )}
            <CardHeader className="p-2 pb-4">
              <h3 className="text-14px font-medium flex items-center">
                <CalendarIcon className="w-4 h-4 mr-2 text-teams-accent" />
                Past Events
              </h3>
            </CardHeader>
            <CardContent>
              {isDealEventsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : filteredDealEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <p className="text-xs font-medium text-muted-foreground">No past events found</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredDealEvents.slice(0, visiblePastCount).map((event, index) => {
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

                      const handleClick = () => {
                        const meetingId = event.id;

                        if (meetingId && onMeetingClick) {
                          onMeetingClick({
                            id: meetingId,
                            subject: event.subject,
                            start: event.start,
                            end: event.end,
                            location: event.location,
                            description: event.description || (typeof rawLocation === 'string' ? rawLocation : undefined),
                          });
                          return;
                        }

                        if (meetingId) {
                          navigate(`/m/${meetingId}`);
                          return;
                        }

                        if (!url || typeof window === "undefined") return;
                        try {
                          window.open(url, "_blank", "noopener,noreferrer");
                        } catch (err) {
                          console.error("Failed to open event link:", err);
                        }
                      };

                      const visibleCount = Math.min(visiblePastCount, filteredDealEvents.length);
                      return (
                        <div key={event.id || index} className="flex gap-3 cursor-pointer group" onClick={handleClick}>
                          <div className="flex flex-col items-center">
                            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
                              <CalendarIcon className="w-3.5 h-3.5 text-orange-400" />
                            </div>
                            {index < visibleCount - 1 && (
                              <div className="w-px flex-1 bg-border mt-1 mb-1" />
                            )}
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

                  {filteredDealEvents.length > 2 && (
                    <button
                      className="w-full mt-2 text-[11px] text-teams-accent hover:underline text-center py-1"
                      onClick={() => setShowPastEventsModal(true)}
                    >
                      Show more
                    </button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* People You Know */}
          {dealCards.some(
            (card) => card.name && card.name.toLowerCase() === "people you know"
          ) && (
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
                        {peopleYouKnow.slice(0, 2).map((person, index) => (
                          <div
                            key={person.id || person.email || `person-${index}`}
                            className="flex items-center p-3 border-0 hover:bg-muted/30"
                            style={{ cursor: person.id ? "pointer" : "default" }}
                            onClick={() => {
                              if (onContactClick && person.id) {
                                onContactClick(
                                  person.id,
                                  person.name || person.email || "Contact",
                                  person.email,
                                  person.linkedin
                                );
                              }
                              if (person.id) {
                                setActivityModalSelection(null);
                                setPastActivitiesFilter({ contactIds: [person.id], activityTypes: [] });
                              }
                            }}
                          >
                            {(() => {
                              const displayName =
                                person.name || person.email || "Unknown";
                              const initials = getInitials(displayName);
                              const colorClass = getAvatarColor(displayName);

                              if (person.avatar) {
                                return (
                                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                                    <img
                                      src={person.avatar}
                                      alt={displayName}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                );
                              }

                              return (
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-medium text-white ${colorClass}`}
                                >
                                  {initials}
                                </div>
                              );
                            })()}
                            <div className="flex-1 ml-3">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="text-xs font-medium">
                                  {person.name}
                                </p>
                                {person.role && (
                                  <Badge className={`text-[10px] px-1.5 py-0 font-normal ${getRoleColor(person.role as any)}`}>
                                    {person.role}
                                  </Badge>
                                )}
                                {person.persona && (
                                  <Badge className={`text-[10px] px-1.5 py-0 font-normal ${getPersonaColor(person.persona as any)}`}>
                                    {person.persona}
                                  </Badge>
                                )}
                                {person.owner_name && person.owner_user_id !== localStorage.getItem("userId") && (
                                  <Badge className="text-[10px] px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800/50">
                                    {person.owner_name}
                                  </Badge>
                                )}
                              </div>
                              {(person.designation || person.title) && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {person.designation || person.title}
                                </p>
                              )}
                              {person.email && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {person.email}
                                </p>
                              )}

                              {/* Conversation Stats */}
                              {(() => {
                                if (!person.id) {
                                  return null;
                                }

                                if (isContactActivitiesLoading) {
                                  return <div className="mt-2 flex gap-4"><Skeleton className="h-3 w-32" /></div>;
                                }

                                const stats = contactActivities[person.id] || {};
                                const hasStats =
                                  "emailSent" in stats ||
                                  "emailReceived" in stats ||
                                  "dmsSent" in stats ||
                                  "eventsScheduled" in stats;

                                if (!hasStats) {
                                  return null;
                                }

                                const emailSent = stats.emailSent ?? 0;
                                const emailReceived = stats.emailReceived ?? 0;
                                const dmsSent = stats.dmsSent ?? 0;
                                const eventsScheduled = stats.eventsScheduled ?? 0;

                                return (
                                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                                    <div
                                      className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                                      title="Emails sent"
                                      onClick={(e) => { e.stopPropagation(); setActivityModalSelection({ contactId: person.id!, contactName: person.name || person.email || "Contact", contactEmail: person.email, activityType: "email-sent" }); }}
                                    >
                                      <span className="font-medium">{emailSent}</span>
                                      <Send className="w-3 h-3 text-blue-500" />
                                    </div>
                                    <div
                                      className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                                      title="Emails received"
                                      onClick={(e) => { e.stopPropagation(); setActivityModalSelection({ contactId: person.id!, contactName: person.name || person.email || "Contact", contactEmail: person.email, activityType: "email-received" }); }}
                                    >
                                      <span className="font-medium">{emailReceived}</span>
                                      <Inbox className="w-3 h-3 text-amber-500" />
                                    </div>
                                    <div
                                      className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                                      title="DMs sent"
                                      onClick={(e) => { e.stopPropagation(); setActivityModalSelection({ contactId: person.id!, contactName: person.name || person.email || "Contact", contactEmail: person.email, activityType: "dm" }); }}
                                    >
                                      <span className="font-medium">{dmsSent}</span>
                                      <MessageSquare className="w-3 h-3 text-purple-500" />
                                    </div>
                                    <div
                                      className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                                      title="Meetings"
                                      onClick={(e) => { e.stopPropagation(); setActivityModalSelection({ contactId: person.id!, contactName: person.name || person.email || "Contact", contactEmail: person.email, activityType: "meetings" }); }}
                                    >
                                      <span className="font-medium">{eventsScheduled}</span>
                                      <CalendarIcon className="w-3 h-3" style={{ color: COLORS.STATUS.WARNING }} />
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        ))}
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
            )}

          {/* People You Should Know */}
          {dealCards.some((card) => card.name === "ELT" || card.name === "People You Should Know") && (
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
                    {peopleYouShouldKnow
                      // Only show people with both email and LinkedIn
                      .slice(0, 2)
                      .map((person, index) => (
                        <div
                          key={person.id || index}
                          className="flex items-start space-x-3 group hover:bg-muted/50 p-1 rounded-md transition-colors cursor-pointer"
                          onClick={() => handlePersonClick(person)}
                        >
                          {person.profile_pic ? (
                            <img
                              src={person.profile_pic}
                              alt={person.name || "Profile"}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            (() => {
                              const displayName =
                                person.name || person.email || "Unknown";
                              const initials = getInitials(displayName);
                              const colorClass = getAvatarColor(displayName);

                              return (
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white ${colorClass}`}
                                >
                                  {initials}
                                </div>
                              );
                            })()
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-medium">
                                {person.name || "Unknown"}
                              </p>
                              {person.role &&
                                person.role.toLowerCase() !== "none" && (
                                  <Badge
                                    className={`text-[10px] px-1.5 py-0 font-normal ${getRoleColor(person.role as any)}`}
                                  >
                                    {person.role}
                                  </Badge>
                                )}
                              {person.persona &&
                                person.persona.toLowerCase() !== "none" && (
                                  <Badge
                                    className={`text-[10px] px-1.5 py-0 font-normal ${getPersonaColor(person.persona as any)}`}
                                  >
                                    {person.persona}
                                  </Badge>
                                )}
                              {(person.isAlumni === true || person.isAlumni === "Yes" || person.isAlumni === "yes") && (
                                <span className="text-[10px]" style={{ color: COLORS.STATUS.WARNING }}>
                                  Alumni
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {person.title || "No title"}
                            </p>
                            {person.email && (
                              <p className="text-xs text-teams-link mt-1">
                                {person.email}
                              </p>
                            )}
                          </div>
                          {person.linked_in && (
                            <a
                              href={person.linked_in}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Linkedin className="w-4 h-4 text-teams-link" />
                            </a>
                          )}
                        </div>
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
          )}

          {/* People You Should Know - Suggested from Org */}
          {dealCards.some((card) => card.name === "People You Should Know") && (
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
                    {suggestedPeopleFromOrg
                      .slice(0, 2)
                      .map((person, index) => (
                        <div
                          key={person.id || index}
                          className="flex items-start space-x-3 group hover:bg-muted/50 p-1 rounded-md transition-colors cursor-pointer"
                          onClick={() => handlePersonClick(person)}
                        >
                          {person.profile_pic ? (
                            <img
                              src={person.profile_pic}
                              alt={person.name || "Profile"}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            (() => {
                              const displayName =
                                person.name || person.email || "Unknown";
                              const initials = getInitials(displayName);
                              const colorClass = getAvatarColor(displayName);

                              return (
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white ${colorClass}`}
                                >
                                  {initials}
                                </div>
                              );
                            })()
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-medium">
                                {person.name || "Unknown"}
                              </p>
                              {person.role &&
                                person.role.toLowerCase() !== "none" && (
                                  <Badge
                                    className={`text-[10px] px-1.5 py-0 font-normal ${getRoleColor(person.role as any)}`}
                                  >
                                    {person.role}
                                  </Badge>
                                )}
                              {person.persona &&
                                person.persona.toLowerCase() !== "none" && (
                                  <Badge
                                    className={`text-[10px] px-1.5 py-0 font-normal ${getPersonaColor(person.persona as any)}`}
                                  >
                                    {person.persona}
                                  </Badge>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {person.title || "No title"}
                            </p>
                            {person.email && (
                              <p className="text-xs text-teams-link mt-1">
                                {person.email}
                              </p>
                            )}
                          </div>
                          {person.linked_in && (
                            <a
                              href={person.linked_in}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Linkedin className="w-4 h-4 text-teams-link" />
                            </a>
                          )}
                        </div>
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
                      No suggested people
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Past Activities */}
          {dealCards.some((card) => card.name === "Deal Activities") && (
            <div className="deal-activity-card w-full">
              <PastActivitiesCard
                dealId={dealId}
                contacts={pastActivitiesContacts}
                filter={pastActivitiesFilter}
                onFilterChange={setPastActivitiesFilter}
                onShowMore={() => setShowPastActivitiesModal(true)}
                onItemClick={undefined}
              />
            </div>
          )}

        </Masonry>

        <style>{`
          .masonry-grid {
            display: flex;
            width: auto;
            margin-left: -16px; /* Adjust for column padding */
          }
          .masonry-grid_column {
            flex: 1;
            min-width: 0; /* Prevent content from breaking flexbox */
            padding-left: 16px; /* Gutter size */
            background-clip: padding-box;
          }
          .masonry-grid_column > div {
            margin-bottom: 16px;
          }
          .deal-activity-card .body-preview {
            overflow-wrap: break-word;
            word-break: break-word;
            min-width: 0;
          }
        `}</style>
      </div>
      </div>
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
            {peopleYouKnow.map((person, index) => (
              <div
                key={person.id || person.email || `pyk-modal-${index}`}
                className="flex items-center p-3 border-0 hover:bg-muted/30 cursor-pointer"
                onClick={() => {
                  setShowPeopleYouKnowModal(false);
                  if (onContactClick && person.id) onContactClick(person.id, person.name || person.email || "Contact", person.email, person.linkedin);
                  if (person.id) { setActivityModalSelection(null); setPastActivitiesFilter({ contactIds: [person.id], activityTypes: [] }); }
                }}
              >
                {(() => {
                  const displayName = person.name || person.email || "Unknown";
                  if (person.avatar) return <img src={person.avatar} alt={displayName} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />;
                  return <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0 ${getAvatarColor(displayName)}`}>{getInitials(displayName)}</div>;
                })()}
                <div className="flex-1 ml-3 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-medium">{person.name}</p>
                    {person.owner_name && person.owner_user_id !== localStorage.getItem("userId") && (
                      <Badge className="text-[10px] px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800/50">
                        {person.owner_name}
                      </Badge>
                    )}
                  </div>
                  {(person.designation || person.title) && <p className="text-xs text-muted-foreground truncate">{person.designation || person.title}</p>}
                  {person.email && <p className="text-xs text-muted-foreground truncate">{person.email}</p>}
                </div>
                {person.linkedin && (
                  <a href={person.linkedin} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ml-2 flex-shrink-0">
                    <Linkedin className="w-4 h-4 text-teams-link" />
                  </a>
                )}
              </div>
            ))}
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
              <div
                key={person.id || index}
                className="flex items-center p-3 border-0 hover:bg-muted/30 cursor-pointer"
                onClick={() => { setShowEltModal(false); handlePersonClick(person); }}
              >
                {person.profile_pic ? (
                  <img src={person.profile_pic} alt={person.name || "Profile"} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0 ${getAvatarColor(person.name || person.email || "Unknown")}`}>
                    {getInitials(person.name || person.email || "Unknown")}
                  </div>
                )}
                <div className="flex-1 ml-3 min-w-0">
                  <p className="text-xs font-medium">{person.name}</p>
                  {person.title && <p className="text-xs text-muted-foreground truncate">{person.title}</p>}
                  {person.email && <p className="text-xs text-muted-foreground truncate">{person.email}</p>}
                </div>
                {person.linked_in && (
                  <a href={person.linked_in} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ml-2 flex-shrink-0">
                    <Linkedin className="w-4 h-4 text-teams-link" />
                  </a>
                )}
              </div>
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
              <div
                key={person.id || index}
                className="flex items-center p-3 border-0 hover:bg-muted/30 cursor-pointer"
                onClick={() => { setShowSuggestedPeopleModal(false); handlePersonClick(person); }}
              >
                {person.profile_pic ? (
                  <img src={person.profile_pic} alt={person.name || "Profile"} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0 ${getAvatarColor(person.name || person.email || "Unknown")}`}>
                    {getInitials(person.name || person.email || "Unknown")}
                  </div>
                )}
                <div className="flex-1 ml-3 min-w-0">
                  <p className="text-xs font-medium">{person.name}</p>
                  {person.title && <p className="text-xs text-muted-foreground truncate">{person.title}</p>}
                  {person.email && <p className="text-xs text-muted-foreground truncate">{person.email}</p>}
                </div>
                {person.linked_in && (
                  <a href={person.linked_in} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="ml-2 flex-shrink-0">
                    <Linkedin className="w-4 h-4 text-teams-link" />
                  </a>
                )}
              </div>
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

export default DealView;

