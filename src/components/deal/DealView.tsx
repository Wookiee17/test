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
  Mail,
  Globe,
  MessageSquare,
  Network,
  Loader2,
} from "lucide-react";
import { API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import { useDealCache, DealActivity as DealActivityHook, KeyPersonnel as KeyPersonnelHook } from "./hooks/useDealCache";
import { Deal } from "@/types";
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

  // Card configuration state
  const [dealCards, setDealCards] = useState<DealCard[]>([]);

  // UI-only state
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<DealActivityHook | null>(null);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [visibleEventsCount, setVisibleEventsCount] = useState<number>(3);
  const eventsLoaderRef = useRef<HTMLDivElement>(null);
  const eventsContainerRef = useRef<HTMLDivElement>(null);
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [isCreatingContact, setIsCreatingContact] = useState(false);
  const [showAllSuggestedPeople, setShowAllSuggestedPeople] = useState(false);
  const [isDealIntelligenceOpen, setIsDealIntelligenceOpen] = useState(false);

  // Reset visible events count when deal events change (new deal loaded)
  useEffect(() => {
    setVisibleEventsCount(3);
  }, [dealId]);

  // IntersectionObserver for events infinite scroll
  useEffect(() => {
    const loader = eventsLoaderRef.current;
    const container = eventsContainerRef.current;
    if (!loader || !container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setVisibleEventsCount((prev) => {
            const total = dealEvents.length;
            if (prev >= total) return prev;
            return Math.min(prev + 3, total);
          });
        }
      },
      { root: container, threshold: 0.1 }
    );

    observer.observe(loader);
    return () => observer.disconnect();
  }, [dealEvents.length]);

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
      qualifiedtobuy: "bg-indigo-100 text-indigo-800",
      presentationscheduled: "bg-purple-100 text-purple-800",
      decisionmakerboughtin: "bg-pink-100 text-pink-800",
      contractsent: getStatusBadgeClasses('warning'),
      closedwon: getStatusBadgeClasses('success'),
      closedlost: getStatusBadgeClasses('error'),
    };
    return stageMap[stage.toLowerCase()] || "bg-gray-100 text-gray-800";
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

  const dealHealthCards = useFeatureCards("Deals");
  const shouldShowDealHealthCard = dealHealthCards("Deal Health Score");

  console.log("DealView org chart debug", {
    dealId: deal?.id,
    orgChartCompanyId,
    orgChartCompanyDomain,
  });

  const handleOrgChartClick = () => {
    if (!orgChartCompanyId || !orgChartCompanyDomain) {
      return;
    }

    navigate(
      `/a/${orgChartCompanyId}/orgChart?view=my-org&domain=${encodeURIComponent(
        orgChartCompanyDomain
      )}`
    );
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
      <DealHeader title={deal.name} amount={deal.amount} stage={deal.stage} crmRedirectUrl={deal.crmRedirectUrl} providerId={deal.providerid} />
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
          {/* Deal Overview */}
          <Card>
            <CardHeader className="p-2 pb-4">
              <h3 className="text-14px font-medium flex items-center">
                <FileText className="w-4 h-4 mr-2 text-teams-accent" /> Deal
                Overview
              </h3>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Deal Name
                </h3>
                <p className="text-xs text-teams-foreground">{deal.name}</p>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Deal Size
                </h3>
                <p className="text-xs text-teams-foreground">
                  {formatCurrency(deal.amount)}
                </p>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Create Date
                </h3>
                <p className="text-xs text-teams-foreground">

                  {deal.createdate
                    ? (() => {
                      // Log the actual date format for debugging
                      console.log('createdate format:', deal.createdate);

                      try {
                        // Simple approach: If it's a string with date format, show just the date part
                        if (typeof deal.createdate === 'string') {
                          // If it's in DD/MM/YYYY format (with or without time)
                          if (/\d{2}\/\d{2}\/\d{4}/.test(deal.createdate)) {
                            // Try to extract just the date part
                            const dateMatch = deal.createdate.match(/(\d{2}\/\d{2}\/\d{4})/);
                            if (dateMatch && dateMatch[1]) {
                              const datePart = dateMatch[1];
                              try {
                                const parsedDate = parse(datePart, 'dd/MM/yyyy', new Date());
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, 'MMM d, yyyy');
                                }
                              } catch (innerError) {
                                console.log('Error parsing date part:', innerError);
                                // Fall through to next approach
                              }
                            }
                          }

                          // Try parsing the full string with time
                          try {
                            // Try common formats
                            const formats = [
                              'dd/MM/yyyy hh:mm:ss a',
                              'dd/MM/yyyy',
                              'MM/dd/yyyy',
                              'yyyy-MM-dd'
                            ];

                            for (const formatStr of formats) {
                              try {
                                const parsedDate = parse(deal.createdate, formatStr, new Date());
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, 'MMM d, yyyy');
                                }
                              } catch (formatError) {
                                // Try next format
                              }
                            }
                          } catch (parseError) {
                            console.log('Error parsing with formats:', parseError);
                          }

                          // If we can't parse it but it has a date pattern, show the raw date part
                          if (/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(deal.createdate)) {
                            return deal.createdate.split(' ')[0]; // Just return the date part before any space
                          }

                          // Last resort: return the string as is if it's short (likely just a date)
                          if (deal.createdate.length < 12) {
                            return deal.createdate;
                          }
                        }

                        // If it's a timestamp or can be parsed as a date
                        if (!isNaN(Date.parse(deal.createdate))) {
                          const date = new Date(deal.createdate);
                          return format(date, 'MMM d, yyyy');
                        }

                        // If all parsing fails, return a placeholder
                        return '-';
                      } catch (e) {
                        console.error('Error parsing date:', e);
                        // Show the raw date as fallback if it's not too long
                        if (typeof deal.createdate === 'string' && deal.createdate.length < 20) {
                          return deal.createdate;
                        }
                        return '-'; // Return placeholder on error
                      }
                    })()
                    : "N/A"}
                </p>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">Stage</h3>
                <Badge className={getStageColor(deal.stage)}>
                  {formatStageName(deal.stage)}
                </Badge>
                {deal.iswon === "True" && (
                  <Badge className={`${getStatusBadgeClasses('success')} ml-2`}>
                    Won
                  </Badge>
                )}
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Description
                </h3>
                <p className="text-xs text-teams-foreground whitespace-pre-line">
                  {deal.description || "No description provided"}
                </p>
              </div>
              {deal.closeddate && (
                <div>
                  <h3 className="text-xs text-muted-foreground mb-1">
                    Estimated Close Date
                  </h3>
                  <p className="text-xs text-teams-foreground">
                    {(() => {
                      try {
                        // First check if it's already in the format we want to extract just the date part
                        if (typeof deal.closeddate === 'string') {
                          // If it's in ISO format
                          if (deal.closeddate.includes('T')) {
                            const parsedDate = parseISO(deal.closeddate);
                            if (!isNaN(parsedDate.getTime())) {
                              return format(parsedDate, "MMM d, yyyy");
                            }
                          }

                          // If it's in DD/MM/YYYY format with or without time
                          if (/^\d{2}\/\d{2}\/\d{4}/.test(deal.closeddate)) {
                            // Extract just the date part
                            const datePart = deal.closeddate.match(/^(\d{2}\/\d{2}\/\d{4})/)?.[1];
                            if (datePart) {
                              const parsedDate = parse(datePart, 'dd/MM/yyyy', new Date());
                              if (!isNaN(parsedDate.getTime())) {
                                return format(parsedDate, "MMM d, yyyy");
                              }
                            }
                          }
                        }

                        // If all specific format handling fails, try generic ISO parsing
                        const parsedDate = parseISO(deal.closeddate);
                        if (!isNaN(parsedDate.getTime())) {
                          return format(parsedDate, "MMM d, yyyy");
                        }

                        // If all parsing fails, return a placeholder
                        return '-';
                      } catch (e) {
                        console.error('Error parsing closed date:', e);
                        return '-'; // Return placeholder on error
                      }
                    })()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {shouldShowDealHealthCard && (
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
          )}

          {!onDealHealthClick && (
            <DealIntelligencePanel
              dealId={dealId}
              isOpen={isDealIntelligenceOpen}
              onClose={() => setIsDealIntelligenceOpen(false)}
            />
          )}

          <Card className="relative">
            {!isDealEventsLoading && !dealEventsError && dealEventsCount > 0 && (
              <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                {dealEventsCount}
              </span>
            )}
            <CardHeader className="p-2 pb-4">
              <h3 className="text-14px font-medium flex items-center">
                <CalendarIcon className="w-4 h-4 mr-2 text-teams-accent" />
                Events
              </h3>
            </CardHeader>
            <CardContent>
              {isDealEventsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : dealEventsError ? (
                <div className="p-3 text-sm text-muted-foreground bg-muted/30 rounded-md flex items-center">
                  <XCircle className="w-4 h-4 mr-2 text-destructive" />
                  Unable to load meetings. Please try again later.
                </div>
              ) : dealEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    No meetings found
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    We couldn't find any meetings for the primary contact on this deal
                  </p>
                </div>
              ) : (
                <div
                  ref={eventsContainerRef}
                  className="space-y-3 max-h-[400px] overflow-y-auto"
                >
                  {dealEvents
                    .slice(0, visibleEventsCount)
                    .map((event, index) => {
                      const rawDate = event.start || event.timestamp || event.date;
                      let subtitle = "";
                      if (rawDate) {
                        const d = new Date(String(rawDate));
                        if (!isNaN(d.getTime())) {
                          const datePart = d.toLocaleDateString();
                          const timePart = d.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          });
                          subtitle = `${datePart} • ${timePart}`;
                        }
                      }

                      const rawLocation = event.location || event.description || "";
                      let location = "";
                      if (rawLocation) {
                        const text = String(rawLocation)
                          .replace(/<[^>]+>/g, " ")
                          .replace(/\s+/g, " ")
                          .trim();
                        location =
                          text.length > 120 ? `${text.slice(0, 117)}...` : text;
                      }
                      const url = (event.link as string | undefined) || (event.htmlbody as string | undefined);

                      const handleClick = () => {
                        const meetingId = event.id;

                        // Preferred: open in-tab meeting view if handler is provided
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

                        // Fallback: use existing meeting route
                        if (meetingId) {
                          navigate(`/m/${meetingId}`);
                          return;
                        }

                        // Last resort: open raw URL/htmlbody in a new tab as before
                        if (!url || typeof window === "undefined") return;
                        try {
                          window.open(url, "_blank", "noopener,noreferrer");
                        } catch (err) {
                          console.error("Failed to open meeting link:", err);
                        }
                      };

                      return (
                        <div
                          key={event.id || index}
                          className="p-3 bg-muted/40 hover:bg-muted/70 transition-colors rounded-md border border-teams-border cursor-pointer"
                          onClick={handleClick}
                        >
                          <p className="text-xs font-medium text-teams-foreground line-clamp-1">
                            {event.subject || "Meeting"}
                          </p>
                          {subtitle && (
                            <div className="mt-1 flex items-center text-xs text-muted-foreground">
                              <Clock className="w-3 h-3 mr-1" />
                              <span className="truncate">{subtitle}</span>
                            </div>
                          )}
                          {location && (
                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                              {location}
                            </p>
                          )}
                        </div>
                      );
                    })}

                  <div ref={eventsLoaderRef} className="flex justify-center py-2">
                    {visibleEventsCount < dealEvents.length && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>


          {/* Company Information */}
          <Card className="relative">
            {(deal.companies?.length > 0 || deal.Companies?.length > 0) && (
              <span className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30">
                {(deal.companies?.length || 0) +
                  (deal.Companies?.length || 0)}
              </span>
            )}
            <CardHeader className="p-2 pb-4">
              <h3 className="text-sm font-medium flex items-center">
                <Building className="w-4 h-4 mr-2 text-teams-accent" /> Company
                Information
              </h3>
            </CardHeader>
            <CardContent className="space-y-2">
              {dealDetailsState.loading && !(deal.companies?.length > 0 || deal.Companies?.length > 0) ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : deal.companies?.length > 0 || deal.Companies?.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {deal.companies?.map(
                    (
                      company: {
                        companyName: string;
                        companyDomain: string;
                        companyId: string;
                      },
                      index: number
                    ) => (
                      <div
                        key={company.companyId || `new-company-${index}`}
                        className="flex items-start p-3 border-b border-teams-border last:border-0 hover:bg-muted/30 transition-colors duration-200 rounded-md"
                        style={{ cursor: "pointer" }}
                        onClick={() =>
                          onCompanyClick &&
                          company.companyId &&
                          onCompanyClick(
                            company.companyId,
                            company.companyName || "Company",
                            company.companyDomain
                          )
                        }
                      >
                        <div className="flex items-start w-full">
                          <div className="flex-shrink-0 w-10 h-10 rounded-md overflow-hidden bg-white shadow-sm border border-teams-divider flex items-center justify-center">
                            {company.companyDomain ? (
                              <img
                                src={`https://logo.clearbit.com/${company.companyDomain}?size=80`}
                                alt={`${company.companyName || 'Company'} logo`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement as HTMLElement;
                                  parent.classList.add(
                                    'bg-teams-accent/10',
                                    'flex',
                                    'items-center',
                                    'justify-center'
                                  );
                                  const initial = company.companyName?.charAt(0)?.toUpperCase() || 'C';
                                  parent.innerHTML = `<span class='text-teams-accent text-sm font-semibold'>${initial}</span>`;
                                }}
                              />
                            ) : (
                              <Building className="w-5 h-5 text-teams-accent" />
                            )}
                          </div>
                          <div className="ml-3 flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-ellipsis overflow-hidden whitespace-nowrap">
                              {company.companyName || 'Unnamed Company'}
                            </h4>
                            {company.companyDomain && (
                              <div className="mt-1">
                                <a
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-teams-link hover:underline flex items-center"
                                >
                                  <Globe className="w-3 h-3 mr-1 text-muted-foreground" />
                                  <span className="truncate">{company.companyDomain}</span>
                                </a>
                              </div>
                            )}
                          </div>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  className="ml-2 p-1.5 rounded-md hover:bg-teams-accent/10 transition-colors flex-shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (company.companyId && company.companyDomain && onOrgChartClick) {
                                      onOrgChartClick(
                                        company.companyId,
                                        company.companyName || 'Company',
                                        company.companyDomain
                                      );
                                    }
                                  }}
                                >
                                  <Network className="w-4 h-4 text-teams-accent" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>View My Org Chart</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    )
                  )}

                  {deal.Companies &&
                    deal.Companies.map((company, index) => (
                      <div
                        key={company.CompanyId}
                        className="p-4 border border-gray-200 rounded-lg flex items-center space-x-2 cursor-pointer hover:bg-gray-50"
                        onClick={() =>
                          onCompanyClick &&
                          onCompanyClick(
                            company.CompanyId,
                            company.CompanyName || "Company",
                            company.CompanyDomain
                          )
                        }
                      >
                        <div className="flex items-start">
                          <div className="relative w-10 h-10 rounded-md overflow-hidden bg-white shadow-sm border border-teams-divider flex-shrink-0">
                            {company.CompanyDomain || company.CompanyDomain ? (
                              <img
                                src={`https://logo.clearbit.com/${company.CompanyDomain || company.CompanyDomain
                                  }`}
                                alt={`${company.CompanyName || company.CompanyName
                                  } logo`}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  const target =
                                    e.currentTarget as HTMLImageElement;
                                  target.style.display = "none";
                                  const parent =
                                    target.parentElement as HTMLElement;
                                  parent.classList.add(
                                    "bg-teams-accent/20",
                                    "flex",
                                    "items-center",
                                    "justify-center"
                                  );
                                  parent.innerHTML = `<span class='text-teams-accent text-sm font-semibold'>${(
                                    company.CompanyName || company.CompanyName
                                  )?.charAt(0) || ""
                                    }</span>`;
                                }}
                              />
                            ) : (
                              <Building className="w-5 h-5 text-teams-accent m-auto" />
                            )}
                          </div>
                          <div className="ml-3 flex-1">
                            <h4 className="font-medium text-sm">
                              {company.CompanyName}
                            </h4>
                            {company.CompanyDomain && (
                              <a
                                href={`https://${company.CompanyDomain}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-teams-link hover:underline"
                              >
                                {company.CompanyDomain}
                              </a>
                            )}
                          </div>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  className="ml-auto p-1.5 rounded-md hover:bg-teams-accent/10 transition-colors flex-shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (company.CompanyId && company.CompanyDomain && onOrgChartClick) {
                                      onOrgChartClick(
                                        company.CompanyId,
                                        company.CompanyName || 'Company',
                                        company.CompanyDomain
                                      );
                                    }
                                  }}
                                >
                                  <Network className="w-4 h-4 text-teams-accent" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>View My Org Chart</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Building className="w-12 h-12 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No companies associated with this deal
                  </p>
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
                        {peopleYouKnow.map((person, index) => (
                          <div
                            key={person.id || person.email || `person-${index}`}
                            className="flex items-center p-3 border-b border-teams-border last:border-0 hover:bg-muted/30"
                            style={{ cursor: onContactClick && person.id ? "pointer" : "default" }}
                            onClick={() =>
                              onContactClick &&
                              person.id &&
                              onContactClick(
                                person.id,
                                person.name || person.email || "Contact",
                                person.email,
                                person.linkedin
                              )
                            }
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
                              <p className="text-xs font-medium">
                                {person.name}
                              </p>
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
                              {person.role && (
                                <Badge className={`mt-1 text-[10px] px-1.5 py-0 font-normal ${getRoleColor(person.role as any)}`}>
                                  {person.role}
                                </Badge>
                              )}
                              {person.persona && (
                                <Badge className={`mt-1 text-[10px] px-1.5 py-0 font-normal ${getPersonaColor(person.persona as any)}`}>
                                  {person.persona}
                                </Badge>
                              )}

                              {/* Conversation Stats */}
                              {(() => {
                                if (!person.id) {
                                  return null;
                                }

                                const stats = contactActivities[person.id] || {};
                                const hasStats =
                                  "email_count" in stats ||
                                  "incoming_email_count" in stats ||
                                  "dm_sent" in stats ||
                                  "event_count" in stats;

                                if (!hasStats) {
                                  return null;
                                }

                                const emailCount = stats.email_count ?? 0;
                                const incomingEmailCount = stats.incoming_email_count ?? 0;
                                const dmSent = stats.dm_sent ?? 0;
                                const eventCount = stats.event_count ?? 0;

                                return (
                                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-1" title="Emails sent">
                                      <span className="font-medium">{emailCount}</span>
                                      <Mail className="w-3 h-3 text-blue-500" />
                                    </div>
                                    <div className="flex items-center gap-1" title="Emails received">
                                      <span className="font-medium">{incomingEmailCount}</span>
                                      <Mail className="w-3 h-3 text-emerald-500" />
                                    </div>
                                    <div className="flex items-center gap-1" title="DMs sent">
                                      <span className="font-medium">{dmSent}</span>
                                      <MessageSquare className="w-3 h-3 text-purple-500" />
                                    </div>
                                    <div className="flex items-center gap-1" title="Events">
                                      <span className="font-medium">{eventCount}</span>
                                      <CalendarIcon className="w-3 h-3" style={{ color: COLORS.STATUS.WARNING }} />
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        ))}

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
                      .slice(0, showAllPeople ? peopleYouShouldKnow.length : 3)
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
                            <p className="text-xs font-medium">
                              {person.name || "Unknown"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {person.title || "No title"}
                            </p>
                            {person.email && (
                              <p className="text-xs text-teams-link mt-1">
                                {person.email}
                              </p>
                            )}
                            <div className="mt-2 flex flex-wrap gap-1">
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
                    {peopleYouShouldKnow.length > 3 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs text-teams-link hover:text-teams-link-hover"
                        onClick={() => setShowAllPeople(!showAllPeople)}
                      >
                        {showAllPeople
                          ? "Show less"
                          : `View ${peopleYouShouldKnow.length - 3} more people`}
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
                      .slice(
                        0,
                        showAllSuggestedPeople
                          ? suggestedPeopleFromOrg.length
                          : 5
                      )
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
                            <p className="text-xs font-medium">
                              {person.name || "Unknown"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {person.title || "No title"}
                            </p>
                            {person.email && (
                              <p className="text-xs text-teams-link mt-1">
                                {person.email}
                              </p>
                            )}
                            <div className="mt-2 flex flex-wrap gap-1">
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
                              {/* {person.isAlumni ? (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-2 py-0 bg-green-50 text-green-700 border-green-100"
                              >
                                Alumni: Yes
                              </Badge>
                            ) : (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-2 py-0 bg-red-50 text-red-700 border-red-100"
                              >
                                Alumni: No
                              </Badge>
                            )} */}
                            </div>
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
                    {suggestedPeopleFromOrg.length > 5 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs text-teams-link hover:text-teams-link-hover"
                        onClick={() =>
                          setShowAllSuggestedPeople(!showAllSuggestedPeople)
                        }
                      >
                        {showAllSuggestedPeople
                          ? "Show less"
                          : `View ${suggestedPeopleFromOrg.length - 5
                          } more people`}
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      No suggested people
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      We couldn't find any additional people for this organisation
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Deal Activities Timeline */}
          {dealCards.some((card) => card.name === "Deal Activities") && (
            <Card className="deal-activity-card w-full">
              <CardHeader className="p-2 pb-4">
                <h3 className="text-14px font-medium flex items-center">
                  <BarChart2 className="w-4 h-4 mr-2 text-teams-accent" /> Past Activities
                </h3>
              </CardHeader>
              <CardContent className="p-2 overflow-hidden">
                {isActivitiesLoading ? (
                  <div className="space-y-2 w-full">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : activitiesError ? (
                  <p className="text-xs text-destructive">{activitiesError}</p>
                ) : activities.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <p className="text-xs text-muted-foreground">
                      No activities found for this deal
                    </p>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="relative w-full max-h-[240px] overflow-y-auto overflow-x-hidden pr-1">
                      {/* Timeline connecting line */}
                      <div className="absolute left-[19px] top-6 bottom-2 w-[2px] bg-teams-border-light z-0"></div>

                      {/* Timeline Items */}
                      <div className="space-y-2 w-full">
                        {activities.slice(0, 3).map((activity) => (
                          <div key={activity.engagement.id} className="relative pl-8 w-full">
                            {/* Timeline dot with connecting elements */}
                            <div className="absolute left-0 w-10 flex items-center justify-center z-10">
                              <div className="absolute w-3 h-[2px] bg-teams-border-light right-0"></div>
                              <div
                                className={`w-5 h-5 rounded-full border-2 border-teams-border flex items-center justify-center relative
                                ${activity.engagement.type === "NOTE"
                                    ? "bg-blue-100"
                                    : activity.engagement.type === "TASK"
                                      ? "bg-amber-100"
                                      : "bg-green-100"
                                  }`}
                                style={{
                                  backgroundColor: activity.engagement.type === "TASK" ? COLORS.STATUS.WARNING : activity.engagement.type === "EMAIL" ? COLORS.STATUS.SUCCESS : undefined
                                }}
                              >
                                <div
                                  className={`w-2 h-2 rounded-full 
                                ${activity.engagement.type === "NOTE"
                                      ? "bg-blue-500"
                                      : activity.engagement.type === "TASK"
                                        ? "bg-amber-500"
                                        : "bg-green-500"
                                    }`}
                                style={{
                                  backgroundColor: activity.engagement.type === "TASK" ? COLORS.STATUS.WARNING : activity.engagement.type === "EMAIL" ? COLORS.STATUS.SUCCESS : undefined
                                }}
                                />
                              </div>
                            </div>

                            {/* Content */}
                            <div
                              onClick={() => setSelectedActivity(activity)}
                              className={`bg-muted/30 p-1.5 rounded border-l-4 hover:shadow-sm transition-all overflow-hidden w-full cursor-pointer text-xs
                            ${activity.engagement.type === "NOTE"
                                  ? "border-l-blue-400"
                                  : activity.engagement.type === "TASK"
                                    ? "border-l-amber-400"
                                    : "border-l-green-400"
                                }`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-0.5">
                                <Badge
                                  variant="default"
                                  className={`text-[9px] h-4 px-1.5 ${getActivityBadgeClass(
                                    activity.engagement.type
                                  )}`}
                                >
                                  {activity.engagement.type}
                                </Badge>
                                <span className="text-[9px] text-muted-foreground whitespace-nowrap">
                                  {format(
                                    new Date(activity.engagement.timestamp),
                                    "MM/dd"
                                  )}
                                </span>
                              </div>
                              <h4 className="text-xs font-medium line-clamp-1">
                                {activity.metadata.subject ||
                                  (activity.engagement.type === "NOTE"
                                    ? "Note"
                                    : "Task")}
                              </h4>
                              <div
                                className="text-xs text-muted-foreground break-words overflow-hidden"
                                style={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  textOverflow: 'ellipsis',
                                  maxHeight: '2.2em',
                                  lineClamp: 2,
                                  fontSize: '0.7rem',
                                  lineHeight: '1.1'
                                }}
                                dangerouslySetInnerHTML={{
                                  __html: activity.engagement.bodyPreviewHtml,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {activities.length > 3 && (
                      <div className="relative pl-6 mt-1">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-6 flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full border border-teams-border bg-muted flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-teams-accent" />
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          className="w-full text-[10px] h-6 px-1"
                          size="sm"
                          onClick={() => setShowAllActivities(true)}
                        >
                          View All ({activities.length})
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Activities Timeline Modal */}
          <Dialog open={showAllActivities} onOpenChange={setShowAllActivities}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Deal Activities Timeline</DialogTitle>
              </DialogHeader>

              {/* Timeline View */}
              <div className="relative mt-6">
                {/* Vertical timeline line */}
                <div className="absolute left-[19px] top-2 bottom-6 w-[2px] bg-teams-border-light z-0"></div>

                {/* Timeline Items */}
                <div className="space-y-6">
                  {activities.map((activity, index) => (
                    <div
                      key={activity.engagement.id}
                      className="relative pl-10"
                    >
                      {/* Timeline dot with connecting elements */}
                      <div className="absolute left-0 w-10 flex items-center justify-center z-10">
                        {/* Connection line from dot */}
                        <div className="absolute w-3 h-[2px] bg-teams-border-light right-0"></div>

                        {/* Main dot */}
                        <div
                          className={`w-5 h-5 rounded-full border-2 border-teams-border flex items-center justify-center
                          ${activity.engagement.type === "NOTE"
                              ? "bg-blue-100"
                              : activity.engagement.type === "TASK"
                                ? "bg-amber-100"
                                : "bg-green-100"
                            }`}
                          style={{
                            backgroundColor: activity.engagement.type === "TASK" ? COLORS.STATUS.WARNING : activity.engagement.type === "EMAIL" ? COLORS.STATUS.SUCCESS : undefined
                          }}
                        >
                          <div
                            className={`w-2 h-2 rounded-full 
                              ${activity.engagement.type === "NOTE"
                                ? "bg-blue-500"
                                : activity.engagement.type === "TASK"
                                  ? "bg-amber-500"
                                  : "bg-green-500"
                              }`}
                              style={{
                                backgroundColor: activity.engagement.type === "TASK" ? COLORS.STATUS.WARNING : activity.engagement.type === "EMAIL" ? COLORS.STATUS.SUCCESS : undefined
                              }}
                          />
                        </div>
                      </div>

                      {/* Content */}
                      <div
                        className={`bg-muted/30 p-4 rounded-md border-l-4 shadow-sm
                        ${activity.engagement.type === "NOTE"
                            ? "border-l-blue-400"
                            : activity.engagement.type === "TASK"
                              ? "border-l-amber-400"
                              : "border-l-green-400"
                          }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <Badge
                            variant="default"
                            className={`mb-2 ${getActivityBadgeClass(
                              activity.engagement.type
                            )}`}
                          >
                            {activity.engagement.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(
                              new Date(activity.engagement.timestamp),
                              "MMM d, yyyy h:mm a"
                            )}
                          </span>
                        </div>
                        <h4 className="text-xs font-medium mb-2">
                          {activity.metadata.subject ||
                            (activity.engagement.type === "NOTE"
                              ? "Note"
                              : "Task")}
                        </h4>
                        <div
                          className="text-xs text-muted-foreground overflow-hidden break-words"
                          dangerouslySetInnerHTML={{
                            __html: activity.engagement.bodyPreviewHtml,
                          }}
                        />
                        {activity.metadata.status && (
                          <div className="mt-2 flex items-center">
                            <span className="text-xs font-medium mr-2">
                              Status:
                            </span>
                            <Badge variant="outline">
                              {activity.metadata.status}
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Date label on the line */}
                      {(index === 0 ||
                        format(
                          new Date(activity.engagement.timestamp),
                          "yyyy-MM-dd"
                        ) !==
                        format(
                          new Date(
                            activities[index - 1].engagement.timestamp
                          ),
                          "yyyy-MM-dd"
                        )) && (
                          <div className="absolute -left-2 top-0 -mt-3 bg-white dark:bg-background px-1 text-xs text-muted-foreground z-10">
                            {format(
                              new Date(activity.engagement.timestamp),
                              "MMM d, yyyy"
                            )}
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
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


      {/* Activity Details Dialog */}
      <Dialog open={!!selectedActivity} onOpenChange={(open) => !open && setSelectedActivity(null)}>
        <DialogContent className="flex flex-col max-w-2xl h-[80vh] max-h-[90vh] p-0 overflow-hidden">
          {selectedActivity && (
            <>
              <DialogHeader className="px-6 pt-6 pb-4 border-b">
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="text-xs font-semibold text-foreground">
                      {selectedActivity.metadata.subject ||
                        (selectedActivity.engagement.type === "NOTE" ? "Note" : "Task")}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <Badge variant="outline" className={getActivityBadgeClass(selectedActivity.engagement.type)}>
                        {selectedActivity.engagement.type}
                      </Badge>
                      <span className="text-xs">
                        {format(
                          new Date(selectedActivity.engagement.timestamp),
                          "MMM d, yyyy 'at' h:mm a"
                        )}
                      </span>
                    </div>
                  </div>
                  {selectedActivity.metadata.status && (
                    <Badge variant="outline" className="bg-muted/50">
                      {selectedActivity.metadata.status}
                    </Badge>
                  )}
                </div>
              </DialogHeader>


              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div
                  className="prose prose-sm max-w-none dark:prose-invert prose-p:my-2 prose-p:leading-relaxed
                    prose-ul:my-1 prose-li:my-0 prose-headings:font-medium prose-a:text-primary
                    prose-strong:font-medium prose-code:bg-muted/50 prose-code:px-1 prose-code:rounded
                    break-words"
                  dangerouslySetInnerHTML={{
                    __html: selectedActivity.engagement.bodyPreviewHtml || "<p>No content available</p>"
                  }}
                />
              </div>


              <div className="p-4 border-t flex justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedActivity(null)}
                >
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DealView;

