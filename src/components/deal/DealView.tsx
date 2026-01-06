import React, { useState, useEffect, useCallback, useRef } from "react";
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
} from "lucide-react";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";
import { trackEvent } from "@/utils/tracking";
import { getFromLocalStorage, saveToLocalStorage } from "@/lib/storage";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import DealHeader from "./DealHeader";
import DealHealthCard from "@/components/deal-health/DealHealthCard";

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
  company?: string;
  linkedin?: string;
  twitter?: string;
  phone?: string;
  location?: string;
  avatar?: string;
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
  onDealHealthClick?: () => void;
}

const DealView = ({
  deal: initialDeal,
  dealId: propDealId,
  onCompanyClick,
  onContactClick,
  onMeetingClick,
  onOrgChartClick,
  onDealHealthClick,
}: DealViewProps) => {
  const { dealId: paramDealId } = useParams<{ dealId: string }>();
  const navigate = useNavigate();
  const dealId = propDealId || paramDealId;

  // Track the latest dealId to avoid applying stale API responses
  const latestDealIdRef = useRef<string | null>(dealId || null);

  const [deal, setDeal] = useState<Deal | null>(initialDeal || null);
  const [isLoading, setIsLoading] = useState(!initialDeal);
  const [error, setError] = useState<string | null>(null);

  // Card configuration state
  const [dealCards, setDealCards] = useState<DealCard[]>([]);

  // State for People You Know
  const [peopleYouKnow, setPeopleYouKnow] = useState<PeopleYouKnowPerson[]>([]);
  const [isPeopleYouKnowLoading, setIsPeopleYouKnowLoading] = useState(true);
  const [peopleError, setPeopleError] = useState<string | null>(null);

  // Deal Activities API state
  const [activities, setActivities] = useState<DealActivity[]>([]);
  const [isActivitiesLoading, setIsActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState<string | null>(null);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<DealActivity | null>(
    null
  );
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);

  const [dealEvents, setDealEvents] = useState<DealEvent[]>([]);
  const [isDealEventsLoading, setIsDealEventsLoading] = useState(false);
  const [dealEventsError, setDealEventsError] = useState<string | null>(null);
  const [dealEventsCount, setDealEventsCount] = useState<number>(0);
  const [dealEventsPageIndex, setDealEventsPageIndex] = useState<number>(0);

  const [contactActivities, setContactActivities] = useState<
    Record<
      string,
      {
        email_count?: number;
        incoming_email_count?: number;
        dm_sent?: number;
        event_count?: number;
      }
    >
  >({});

  // State for People You Should Know
  interface KeyPersonnel {
    id: string;
    name: string;
    title?: string;
    email?: string;
    linked_in?: string; // API returns linked_in instead of linkedin
    profile_pic?: string;
    is_contact?: boolean;
    role?: string;
    persona?: string;
    isAlumni?: boolean;
  }

  type SuggestedPerson = KeyPersonnel;

  const [peopleYouShouldKnow, setPeopleYouShouldKnow] = useState<
    KeyPersonnel[]
  >([]);
  const [isPeopleYouShouldKnowLoading, setIsPeopleYouShouldKnowLoading] =
    useState(true);
  const [peopleYouShouldKnowError, setPeopleYouShouldKnowError] = useState<
    string | null
  >(null);
  const [showAllPeople, setShowAllPeople] = useState(false);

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
              (card.feature?.name === "Deals" ||
                card.featureId === "b8bb3e97-a30d-4c15-bee1-91796b404550")
          )
          .sort((a, b) => a.showSequence - b.showSequence);
        setDealCards(filteredCards);
        console.log(
          "Deal cards loaded:",
          filteredCards.length,
          filteredCards.map((c) => c.name)
        );
      }
    } catch (error) {
      console.error("Error loading deal card configurations:", error);
      setDealCards([]);
    }
  }, []);

  // Keep local deal state in sync when the parent passes a new deal
  useEffect(() => {
    if (initialDeal) {
      setDeal(initialDeal);
      setIsLoading(false);
    } else {
      setDeal(null);
    }
  }, [initialDeal]);

  // Keep track of the most recent dealId
  useEffect(() => {
    latestDealIdRef.current = dealId || null;
  }, [dealId]);
  const [isCreatingContact, setIsCreatingContact] = useState(false);

  const [suggestedPeopleFromOrg, setSuggestedPeopleFromOrg] = useState<
    SuggestedPerson[]
  >([]);
  const [isSuggestedPeopleFromOrgLoading, setIsSuggestedPeopleFromOrgLoading] =
    useState(false);
  const [suggestedPeopleFromOrgError, setSuggestedPeopleFromOrgError] =
    useState<string | null>(null);
  const [showAllSuggestedPeople, setShowAllSuggestedPeople] = useState(false);

  // Function to handle click on a person in People You Should Know card
  const handlePersonClick = async (person: KeyPersonnel) => {
    try {
      console.log("person", person);
      setIsCreatingContact(true);
      console.log("isCreatingContact", isCreatingContact);

      // Split name into first and last name
      const nameParts = person.name.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";
      console.log("firstName", firstName);
      console.log("lastName", lastName);

      // Make API call to create contact
      const response = await fetch(`${API_BASE_URL}/8D1FD405`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          FirstName: firstName,
          LastName: lastName,
          Email: person.email,
          Linkedin: person.linked_in || "",
          Designation: person.title || "",
        }),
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

      // Track event
      // trackEvent('contact_created_from_people_you_should_know', {
      //   contactId: data.contactId,
      //   contactName: data.name || person.name
      // });

      // toast({
      //   title: 'Contact Created',
      //   description: `Successfully created contact for ${data.name || person.name}`,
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

  // Function to fetch deal details
  const fetchDealDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/59FB2AB1?id=${dealId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authToken: authToken,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch deal: ${response.status}`);
      }

      const data = await response.json();

      // Merge new data with any existing deal so we:
      // - Use detailed fields from the 59FB2AB1 response for rendering
      // - Preserve companyId and companyDomain from the initial deal
      //   when the detail response does not include them

      // If this response is for an older dealId than the one currently
      // selected, ignore it to avoid overwriting state with stale data.
      if (!dealId || latestDealIdRef.current !== dealId) {
        console.log("Ignoring stale deal details response", {
          requestedId: dealId,
          latestId: latestDealIdRef.current,
        });
        return;
      }

      setDeal((prev) => {
        const detail = data as Deal;
        if (!prev) {
          return detail;
        }

        return {
          ...prev,
          ...detail,
          companyId: detail.companyId ?? prev.companyId,
          companyDomain: detail.companyDomain ?? prev.companyDomain,
        };
      });

      // Track the event
      await trackEvent({
        page: "DealView",
        element: "DealDetails",
        pageAction: "Loaded",
        dealId,
        dealName: data.name,
      });
    } catch (err) {
      console.error("Error fetching deal details:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load deal details"
      );
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load deal details. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [dealId]);

  // Function to fetch deal activities
  const fetchDealActivities = useCallback(
    async (id: string) => {
      setIsActivitiesLoading(true);
      setActivitiesError(null);

      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new Error("No authentication token found");
        }

        const response = await fetch(`${API_BASE_URL}/8BDAE210?id=${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
        });

        if (!response.ok) {
          if (response.status === 404) {
            console.log("Deal activities not found (404), setting to empty");
            setActivities([]);
            return;
          }
          throw new Error(
            `Failed to fetch deal activities: ${response.status}`
          );
        }

        const data = await response.json();
        const flattenedActivities = data
          .flat()
          .map((item: Partial<DealActivity>) => item as DealActivity);
        setActivities(flattenedActivities);

        // Track the event
        await trackEvent({
          page: "DealView",
          element: "DealActivities",
          pageAction: "Loaded",
          dealId,
        });
      } catch (err) {
        console.error("Error fetching deal activities:", err);
        setActivitiesError(
          err instanceof Error ? err.message : "Failed to load deal activities"
        );
      } finally {
        setIsActivitiesLoading(false);
      }
    },
    [dealId]
  );

  const fetchDealEvents = useCallback(async () => {
    if (!deal) {
      return;
    }
    // Resolve domain from deal companies (new and legacy shapes)
    let domains: string[] = [];
    if (
      Array.isArray((deal as any).companies) &&
      (deal as any).companies.length > 0
    ) {
      domains = (deal as any).companies
        .map((company: any) => company.companyDomain || company.domain || "")
        .filter((d: string) => d && d.trim() !== "");
    } else if (
      Array.isArray((deal as any).Companies) &&
      (deal as any).Companies.length > 0
    ) {
      domains = (deal as any).Companies.map(
        (company: any) => company.companyDomain || company.CompanyDomain || ""
      ).filter((d: string) => d && d.trim() !== "");
    }

    const primaryDomain = domains[0];

    console.log("DealView: fetchDealEvents called", {
      dealId: deal.id,
      primaryDomain,
      domains,
    });

    // Always clear state but only call API if we have a domain
    setIsDealEventsLoading(true);
    setDealEventsError(null);

    if (!primaryDomain) {
      setDealEvents([]);
      setDealEventsCount(0);
      setIsDealEventsLoading(false);
      console.log("DealView: No domain found for deal events", {
        dealId: deal.id,
      });
      return;
    }

    try {
      const authToken = localStorage.getItem("authToken") || "";
      const url = `${GoLang_API_BASE_URL}/9680E076?x-client=saleslife&domain=${encodeURIComponent(
        primaryDomain
      )}`;

      console.log("DealView: calling 9680E076 for events", {
        url,
        primaryDomain,
      });

      const response = await fetch(url, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken,
        },
      });

      console.log("DealView: 9680E076 response status", response.status);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "<no body>");
        console.error("DealView: 9680E076 error response", {
          status: response.status,
          body: errorText,
        });
        throw new Error(`Failed to fetch events: ${response.status}`);
      }

      const data = await response.json();
      const events: DealEvent[] = data?.data?.events || [];
      const count: number =
        typeof data?.data?.count === "number" ? data.data.count : events.length;

      setDealEvents(events);
      setDealEventsCount(count);
      setDealEventsPageIndex(0);

      console.log("DealView: Deal events fetched from 9680E076", {
        dealId: deal.id,
        primaryDomain,
        count,
        eventsLength: events.length,
      });
    } catch (err) {
      console.error("Error fetching deal events:", err);
      setDealEventsError(
        err instanceof Error ? err.message : "Failed to load meetings"
      );
    } finally {
      setIsDealEventsLoading(false);
    }
  }, [deal]);

  const fetchDealContactActivities = useCallback(async () => {
    if (!deal) {
      return;
    }

    // Build a unified list of contacts for activity tracking
    const baseContacts: { id: string; email: string | null }[] = [
      // Deal contacts (new shape)
      ...(deal.contacts?.map((c) => ({
        id: c.contactId,
        email: c.contactEmail || null,
      })) || []),
      // Deal contacts (legacy shape)
      ...(deal.Contacts?.map((c) => ({
        id: c.ContactId,
        email: c.ContactEmail || null,
      })) || []),
      // People You Know (from 43EDAF7F) - only include entries that have a real id
      ...(peopleYouKnow
        .filter((p) => !!p.id)
        .map((p) => ({
          id: p.id as string,
          email: p.email || null,
        })) || []),
    ].filter((c) => !!c.id);

    // Deduplicate by id
    const uniqueByIdMap = new Map<
      string,
      { id: string; email: string | null }
    >();
    for (const c of baseContacts) {
      if (!uniqueByIdMap.has(c.id)) {
        uniqueByIdMap.set(c.id, c);
      }
    }

    const uniqueContacts = Array.from(uniqueByIdMap.values());

    const contactIds: string[] = uniqueContacts.map((c) => c.id);

    if (contactIds.length === 0) {
      setContactActivities({});
      return;
    }

    try {
      const authToken = localStorage.getItem("authToken") || "";
      const url = `${GoLang_API_BASE_URL}/E15F0749?x-client=saleslife`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          authToken,
        },
        body: JSON.stringify({
          contact_ids: contactIds,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch contact activities: ${response.status}`
        );
      }

      const data = await response.json();
      const activities = (data?.data?.activities || {}) as Record<
        string,
        {
          email_count?: number;
          incoming_email_count?: number;
          dm_sent?: number;
          event_count?: number;
        }
      >;

      setContactActivities(activities || {});
    } catch (err) {
      console.error("Error fetching contact activities:", err);
    }
  }, [deal, peopleYouKnow]);

  // Function to fetch people you know
  const fetchPeopleYouKnow = useCallback(async () => {
    if (!deal) {
      return;
    }

    console.log(
      "fetchPeopleYouKnow: deal loaded, attempting to resolve domains",
      deal
    );

    setIsPeopleYouKnowLoading(true);
    setPeopleError(null);

    // Get domains from companies (support both legacy `Companies` and new `companies` shapes)
    let domains: string[] = [];

    if (
      Array.isArray((deal as any).Companies) &&
      (deal as any).Companies.length > 0
    ) {
      domains = (deal as any).Companies.map(
        (company: any) => company.CompanyDomain || ""
      ).filter((domain: string) => domain && domain.trim() !== "");
    } else if (
      Array.isArray((deal as any).companies) &&
      (deal as any).companies.length > 0
    ) {
      domains = (deal as any).companies
        .map((company: any) => company.companyDomain || company.domain || "")
        .filter((domain: string) => domain && domain.trim() !== "");
    }

    console.log("fetchPeopleYouKnow: resolved domains for 43EDAF7F", domains);

    if (domains.length === 0) {
      console.warn(
        "fetchPeopleYouKnow: no valid domains found, skipping 43EDAF7F call"
      );
      setPeopleYouKnow([]);
      setIsPeopleYouKnowLoading(false);
      return;
    }

    // Always fetch from API (no caching)
    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No authentication token found");
      }

      const url = `${GoLang_API_BASE_URL}/43EDAF7F?domain=${encodeURIComponent(
        domains[0]
      )}&x-client=saleslife`;
      console.log("fetchPeopleYouKnow: calling 43EDAF7F", { url, domains });

      const response = await fetch(url, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: authToken,
        },
      });

      console.log(
        "fetchPeopleYouKnow: 43EDAF7F response status",
        response.status
      );

      if (!response.ok) {
        throw new Error(
          `People You Know HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();

      // Support both legacy array response and typed PeopleYouKnowResponse shape
      const contactsArray: any[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data?.contacts)
          ? data.data.contacts
          : [];
          ? data.data.contacts
          : [];

      const people: PeopleYouKnowPerson[] = contactsArray.map(
        (person: {
          id?: string;
          name?: string;
          email?: string;
          title?: string;
          company?: string;
          linkedin?: string;
          linked_in?: string;
          twitter?: string;
          phone?: string;
          location?: string;
          profile_pic?: string;
          avatar?: string;
        }) => ({
          id: person.id,
          name: person.name || "Unknown",
          email: person.email || "",
          title: person.title,
          company: person.company,
          linkedin: person.linkedin || person.linked_in,
          twitter: person.twitter,
          phone: person.phone,
          location: person.location,
          avatar: person.avatar || person.profile_pic,
        })
      );

      setPeopleYouKnow(people);
    } catch (err) {
      console.error("Error fetching people you know:", err);
      setPeopleError(
        err instanceof Error ? err.message : "Failed to load people you know"
      );
    } finally {
      setIsPeopleYouKnowLoading(false);
    }
  }, [deal]);

  // Function to fetch people you should know
  const fetchPeopleYouShouldKnow = useCallback(async (domains: string[]) => {
    setIsPeopleYouShouldKnowLoading(true);
    setPeopleYouShouldKnowError(null);

    // Filter out empty domains and sort for consistent cache key
    const validDomains = domains
      .filter((domain) => domain && domain.trim() !== "")
      .sort();

    if (validDomains.length === 0) {
      console.warn("No valid domains provided to fetchPeopleYouShouldKnow");
      setPeopleYouShouldKnow([]);
      setIsPeopleYouShouldKnowLoading(false);
      return;
    }

    // Generate a unique cache key based on domains
    const cacheKey = `people_you_should_know_${validDomains.join("_")}`;

    // Try to get data from local storage first
    const cachedData = getFromLocalStorage<KeyPersonnel[]>(cacheKey);
    if (cachedData) {
      console.log("Using cached people you should know data");
      setPeopleYouShouldKnow(cachedData);
      setIsPeopleYouShouldKnowLoading(false);
      return;
    }

    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No authentication token found");
      }

      console.log(`Fetching people you should know for domains:`, validDomains);

      const response = await fetch(
        `${GoLang_API_BASE_URL}/87D072DB?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domains: validDomains,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Key Personnel HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (
        data &&
        data.data &&
        data.data.personnel &&
        Array.isArray(data.data.personnel)
      ) {
        console.log(
          `Found ${data.data.personnel.length} people you should know`
        );
        // Save to local storage for future use
        saveToLocalStorage(cacheKey, data.data.personnel);
        setPeopleYouShouldKnow(data.data.personnel);
      } else {
        console.log("No people you should know data found in response");
        setPeopleYouShouldKnow([]);
      }
    } catch (err) {
      console.error("Error fetching people you should know:", err);
      setPeopleYouShouldKnowError(
        err instanceof Error ? err.message : "Failed to load people data"
      );
    } finally {
      setIsPeopleYouShouldKnowLoading(false);
    }
  }, []);

  // Fetch deal details when dealId changes
  useEffect(() => {
    if (dealId) {
      fetchDealDetails();
    }
  }, [dealId, fetchDealDetails]);

  // Fetch deal activities when deal is loaded
  useEffect(() => {
    if (dealId) {
      fetchDealActivities(dealId);
    }
  }, [dealId, fetchDealActivities]);

  useEffect(() => {
    if (deal) {
      fetchDealEvents();
    }
  }, [deal, fetchDealEvents]);

  // Fetch contact activities ONLY after peopleYouKnow has finished loading
  // This ensures E15F0749 API is called once with the complete set of contact IDs
  useEffect(() => {
    if (deal && !isPeopleYouKnowLoading) {
      fetchDealContactActivities();
    }
  }, [deal, isPeopleYouKnowLoading, fetchDealContactActivities]);

  // Fetch people you know when deal is loaded
  useEffect(() => {
    if (deal?.id) {
      fetchPeopleYouKnow();
    }
  }, [deal, fetchPeopleYouKnow]);

  // Direct function to force API call for debugging
  const forceFetchPeopleYouShouldKnow = useCallback(async () => {
    console.log("FORCE FETCHING PEOPLE YOU SHOULD KNOW");
    console.log("Deal structure:", deal);

    // Show we're loading
    setIsPeopleYouShouldKnowLoading(true);
    setPeopleYouShouldKnowError(null);

    try {
      // Get auth token
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No authentication token found");
      }

      // Extract domains from companies if available
      let domains: string[] = [];

      console.log(
        "Full deal object for debugging:",
        JSON.stringify(deal, null, 2)
      );

      if (deal?.companies && deal.companies.length > 0) {
        console.log("Companies found in deal:", deal.companies.length);

        // Debug each company in the deal
        deal.companies.forEach((company, idx) => {
          console.log(`Company ${idx + 1} details:`, {
            id: company.companyId,
            name: company.companyName,
            domain: company.companyDomain || "MISSING DOMAIN",
          });
        });

        domains = deal.companies
          .map((company) => {
            // Get domain from CompanyDomain property
            const domain = company.companyDomain || "";
            console.log(
              `Mapped domain for company ${company.companyName || "Unknown"}: ${domain || "MISSING"
              `Mapped domain for company ${company.companyName || "Unknown"}: ${domain || "MISSING"
              }`
            );
            return domain;
          })
          .filter((domain) => {
            const isValid = domain && domain.trim() !== "";
            if (!isValid) {
              console.warn("Filtered out empty domain");
            }
            return isValid;
          });

        console.log("Final extracted domains from deal companies:", domains);
      } else {
        console.warn("No companies found in deal object:", deal);
      }

      // Only proceed if we have domains
      if (domains.length === 0) {
        console.error(
          "No valid domains available, cannot fetch people you should know"
        );
        setIsPeopleYouShouldKnowLoading(false);
        setPeopleYouShouldKnow([]);
        return;
      }

      // Log the API call
      console.log(`Making direct API call to /87D072DB with domains:`, domains);

      // Make the API call
      const response = await fetch(
        `${GoLang_API_BASE_URL}/87D072DB?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domains: domains,
          }),
        }
      );

      // Check response
      console.log("API response status:", response.status);

      if (!response.ok) {
        throw new Error(`Key Personnel HTTP error! status: ${response.status}`);
      }

      // Parse response
      const data = await response.json();
      console.log("API response data:", data);

      // Update state with data
      if (
        data &&
        data.data &&
        data.data.personnel &&
        Array.isArray(data.data.personnel)
      ) {
        setPeopleYouShouldKnow(data.data.personnel);
      } else {
        console.log("No people data found in response");
        setPeopleYouShouldKnow([]);
      }
    } catch (err) {
      console.error("Error in forceFetchPeopleYouShouldKnow:", err);
      setPeopleYouShouldKnowError(
        err instanceof Error ? err.message : "Failed to load people data"
      );
    } finally {
      setIsPeopleYouShouldKnowLoading(false);
    }
  }, [
    deal,
    setPeopleYouShouldKnow,
    setIsPeopleYouShouldKnowLoading,
    setPeopleYouShouldKnowError,
  ]);

  const fetchSuggestedPeopleFromOrg = useCallback(async () => {
    if (!deal) {
      return;
    }

    console.log("Fetching Suggested People From Org for deal:", deal);

    setIsSuggestedPeopleFromOrgLoading(true);
    setSuggestedPeopleFromOrgError(null);

    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        throw new Error("No authentication token found");
      }

      let domains: string[] = [];

      if (deal.companies && deal.companies.length > 0) {
        domains = deal.companies
          .map((company) => company.companyDomain || "")
          .filter((domain) => domain && domain.trim() !== "");
      } else if (deal.Companies && deal.Companies.length > 0) {
        domains = deal.Companies.map(
          (company) => company.CompanyDomain || ""
        ).filter((domain) => domain && domain.trim() !== "");
      }

      console.log("Suggested People From Org domains:", domains);

      if (domains.length === 0) {
        setSuggestedPeopleFromOrg([]);
        setIsSuggestedPeopleFromOrgLoading(false);
        return;
      }

      const primaryDomain = domains[0];

      const response = await fetch(
        `${GoLang_API_BASE_URL}/746D8EEF?x-client=saleslife&domain=${encodeURIComponent(
          primaryDomain
        )}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
            "Content-Type": "application/json",
          },
          body: "",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Suggested people HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();

      let personnel = data?.data?.personnel;
      if (!Array.isArray(personnel)) {
        personnel = data?.personnel;
      }

      if (Array.isArray(personnel)) {
        const mappedPersonnel: SuggestedPerson[] = (personnel as any[]).map(
          (p) => ({
            id: p.id || p.personId || "",
            name: p.fullName || p.name || "",
            title: p.title || "",
            email: p.email || "",
            linked_in: p.linkedInUrl || p.linked_in || "",
            profile_pic: p.profile_pic || p.profilePic || "",
            is_contact:
              typeof p.is_contact === "boolean"
                ? p.is_contact
                : typeof p.isContact === "boolean"
                  ? p.isContact
                  : undefined,
                  ? p.isContact
                  : undefined,
            role: p.role || "",
            persona: p.persona || "",
            isAlumni:
              typeof p.isAlumni === "boolean"
                ? p.isAlumni
                : typeof p.is_alumni === "boolean"
                  ? p.is_alumni
                  : false,
                  ? p.is_alumni
                  : false,
          })
        );

        setSuggestedPeopleFromOrg(mappedPersonnel);
      } else {
        setSuggestedPeopleFromOrg([]);
      }
    } catch (err) {
      console.error("Error fetching Suggested People From Org:", err);
      setSuggestedPeopleFromOrgError(
        err instanceof Error ? err.message : "Failed to load suggested people"
      );
    } finally {
      setIsSuggestedPeopleFromOrgLoading(false);
    }
  }, [deal]);

  // Fetch people you should know when deal is loaded
  useEffect(() => {
    if (deal) {
      console.log("Deal data loaded, calling forceFetchPeopleYouShouldKnow");
      forceFetchPeopleYouShouldKnow();
    }
  }, [deal, forceFetchPeopleYouShouldKnow]); // Include forceFetchPeopleYouShouldKnow to fix dependency warning

  useEffect(() => {
    if (deal) {
      fetchSuggestedPeopleFromOrg();
    }
  }, [deal, fetchSuggestedPeopleFromOrg]);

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
    const stageMap: Record<string, string> = {
      appointmentscheduled: "bg-blue-100 text-blue-800",
      qualifiedtobuy: "bg-indigo-100 text-indigo-800",
      presentationscheduled: "bg-purple-100 text-purple-800",
      decisionmakerboughtin: "bg-pink-100 text-pink-800",
      contractsent: "bg-yellow-100 text-yellow-800",
      closedwon: "bg-green-100 text-green-800",
      closedlost: "bg-red-100 text-red-800",
    };
    return stageMap[stage.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  // Format stage name
  const formatStageName = (stage: string) => {
    if (!stage) return "";
    // Handles camelCase, PascalCase, snake_case, and sentences
    const spaced = stage.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");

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
        return "bg-amber-100 text-amber-700 hover:bg-amber-200/80 border border-amber-200 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-800/50";
      default: // For EMAIL etc.
        return "bg-green-100 text-green-700 hover:bg-green-200/80 border border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800/50";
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
        <div className="bg-red-50 text-red-800 p-4 rounded-md">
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
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-md">
          <h3 className="text-lg font-medium">Deal Not Found</h3>
          <p>The requested deal could not be found.</p>
        </div>
      </div>
    );
  }

  // Main component return
  return (
    <div className="flex flex-col h-full">
      <DealHeader title={deal.name} amount={deal.amount} stage={deal.stage} />
      <div className="p-4 overflow-auto flex-1">
        <Masonry
          breakpointCols={{
            default: 3,
            1800: 3,
            1800: 3,
            1400: 2,
            1100: 2,
            900: 1,
          }}
          className="masonry-grid"
          columnClassName="masonry-grid_column"
        >
          {/* Deal Overview */}
          <Card>
            <CardHeader className="p-2 pb-4">
              <h3 className="text-sm font-medium flex items-center">
                <FileText className="w-4 h-4 mr-2 text-teams-accent" /> Deal
                Overview
              </h3>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Deal Name
                </h3>
                <p className="text-sm text-teams-foreground">{deal.name}</p>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Deal Size
                </h3>
                <p className="text-sm text-teams-foreground">
                  {formatCurrency(deal.amount)}
                </p>
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Created Date
                </h3>
                <p className="text-sm text-teams-foreground">
                  {deal.createdate
                    ? (() => {
                      // Log the actual date format for debugging
                      console.log("createdate format:", deal.createdate);
                      // Log the actual date format for debugging
                      console.log("createdate format:", deal.createdate);

                      try {
                        // Simple approach: If it's a string with date format, show just the date part
                        if (typeof deal.createdate === "string") {
                          // If it's in DD/MM/YYYY format (with or without time)
                          if (/\d{2}\/\d{2}\/\d{4}/.test(deal.createdate)) {
                            // Try to extract just the date part
                            const dateMatch = deal.createdate.match(
                              /(\d{2}\/\d{2}\/\d{4})/
                            );
                            if (dateMatch && dateMatch[1]) {
                              const datePart = dateMatch[1];
                              try {
                                const parsedDate = parse(
                                  datePart,
                                  "dd/MM/yyyy",
                                  new Date()
                                );
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, "MMM d, yyyy");
                                }
                              } catch (innerError) {
                                console.log(
                                  "Error parsing date part:",
                                  innerError
                                );
                                // Fall through to next approach
                              }
                            }
                          }
                      try {
                        // Simple approach: If it's a string with date format, show just the date part
                        if (typeof deal.createdate === "string") {
                          // If it's in DD/MM/YYYY format (with or without time)
                          if (/\d{2}\/\d{2}\/\d{4}/.test(deal.createdate)) {
                            // Try to extract just the date part
                            const dateMatch = deal.createdate.match(
                              /(\d{2}\/\d{2}\/\d{4})/
                            );
                            if (dateMatch && dateMatch[1]) {
                              const datePart = dateMatch[1];
                              try {
                                const parsedDate = parse(
                                  datePart,
                                  "dd/MM/yyyy",
                                  new Date()
                                );
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, "MMM d, yyyy");
                                }
                              } catch (innerError) {
                                console.log(
                                  "Error parsing date part:",
                                  innerError
                                );
                                // Fall through to next approach
                              }
                            }
                          }

                          // Try parsing the full string with time
                          try {
                            // Try common formats
                            const formats = [
                              "dd/MM/yyyy hh:mm:ss a",
                              "dd/MM/yyyy",
                              "MM/dd/yyyy",
                              "yyyy-MM-dd",
                            ];
                          // Try parsing the full string with time
                          try {
                            // Try common formats
                            const formats = [
                              "dd/MM/yyyy hh:mm:ss a",
                              "dd/MM/yyyy",
                              "MM/dd/yyyy",
                              "yyyy-MM-dd",
                            ];

                            for (const formatStr of formats) {
                              try {
                                const parsedDate = parse(
                                  deal.createdate,
                                  formatStr,
                                  new Date()
                                );
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, "MMM d, yyyy");
                                }
                              } catch (formatError) {
                                // Try next format
                              }
                            }
                          } catch (parseError) {
                            console.log(
                              "Error parsing with formats:",
                              parseError
                            );
                          }
                            for (const formatStr of formats) {
                              try {
                                const parsedDate = parse(
                                  deal.createdate,
                                  formatStr,
                                  new Date()
                                );
                                if (!isNaN(parsedDate.getTime())) {
                                  return format(parsedDate, "MMM d, yyyy");
                                }
                              } catch (formatError) {
                                // Try next format
                              }
                            }
                          } catch (parseError) {
                            console.log(
                              "Error parsing with formats:",
                              parseError
                            );
                          }

                            // If it's an ISO string (e.g. 2025-12-15T10:51:30.9282844Z), always format it
                            if (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(deal.createdate)) {
                              const date = new Date(deal.createdate);
                              if (!isNaN(date.getTime())) {
                                return format(date, "MMM d, yyyy");
                              }
                              return "-";
                            }
                            // If we can't parse it but it has a date pattern, show the raw date part (only if not ISO)
                            if (/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(deal.createdate)) {
                              return deal.createdate.split(" ")[0]; // Just return the date part before any space
                            }
                          }

                        // If it's a timestamp or can be parsed as a date
                        if (!isNaN(Date.parse(deal.createdate))) {
                          const date = new Date(deal.createdate);
                          return format(date, "MMM d, yyyy");
                        }
                        // If it's a timestamp or can be parsed as a date
                        if (!isNaN(Date.parse(deal.createdate))) {
                          const date = new Date(deal.createdate);
                          return format(date, "MMM d, yyyy");
                        }

                        // If all parsing fails, return a placeholder
                        return "-";
                      } catch (e) {
                        console.error("Error parsing date:", e);
                        // Show the raw date as fallback if it's not too long
                        if (
                          typeof deal.createdate === "string" &&
                          deal.createdate.length < 20
                        ) {
                          return deal.createdate;
                        }
                        return "-"; // Return placeholder on error
                      }
                    })()
                        // If all parsing fails, return a placeholder
                        return "-";
                      } catch (e) {
                        console.error("Error parsing date:", e);
                        // Show the raw date as fallback if it's not too long
                        if (
                          typeof deal.createdate === "string" &&
                          deal.createdate.length < 20
                        ) {
                          return deal.createdate;
                        }
                        return "-"; // Return placeholder on error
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
                  <Badge className="bg-green-100 text-green-800 ml-2">
                    Won
                  </Badge>
                )}
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground mb-1">
                  Description
                </h3>
                <p className="text-sm text-teams-foreground whitespace-pre-line">
                  {deal.description || "No description provided"}
                </p>
              </div>
              {deal.closeddate && (
                <div>
                  <h3 className="text-xs text-muted-foreground mb-1">
                    Estimated Close Date
                  </h3>
                  <p className="text-sm text-teams-foreground">
                    {(() => {
                      try {
                        if (typeof deal.closeddate === "string") {
                          if (deal.closeddate.includes("T")) {
                            const parsedDate = parseISO(deal.closeddate);
                            if (!isNaN(parsedDate.getTime())) {
                              return format(parsedDate, "MMM d, yyyy");
                            }
                          }

                          if (/^\d{2}\/\d{2}\/\d{4}/.test(deal.closeddate)) {
                            const datePart = deal.closeddate.match(
                              /^(\d{2}\/\d{2}\/\d{4})/
                            )?.[1];
                            if (datePart) {
                              const parsedDate = parse(
                                datePart,
                                "dd/MM/yyyy",
                                new Date()
                              );
                              if (!isNaN(parsedDate.getTime())) {
                                return format(parsedDate, "MMM d, yyyy");
                              }
                            }
                          }
                        }

                        const parsedDate = parseISO(String(deal.closeddate));
                        if (!isNaN(parsedDate.getTime())) {
                          return format(parsedDate, "MMM d, yyyy");
                        }

                        return "-";
                      } catch (e) {
                        console.error("Error parsing closed date:", e);
                        return "-";
                      }
                    })()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          <DealHealthCard
            dealId={dealId || null}
            onDealHealthClick={onDealHealthClick}
          />

          <Card>
            <CardHeader className="p-2 pb-4">
              <h3 className="text-sm font-medium flex items-center">
                <CalendarIcon className="w-4 h-4 mr-2 text-teams-accent" />
                Events
                {!isDealEventsLoading &&
                  !dealEventsError &&
                  dealEventsCount > 0 && (
                    <span className="ml-2 text-xs bg-teams-accent/20 text-teams-accent px-2 py-0.5 rounded-full">
                      {dealEventsCount}{" "}
                      {dealEventsCount === 1 ? "meeting" : "meetings"}
                    </span>
                  )}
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
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    No meetings found
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    We couldn't find any meetings for the primary contact on
                    this deal
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dealEvents
                    .slice(dealEventsPageIndex * 3, dealEventsPageIndex * 3 + 3)
                    .map((event, index) => {
                      const rawDate =
                        event.start || event.timestamp || event.date;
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

                      const rawLocation =
                        event.location || event.description || "";
                      let location = "";
                      if (rawLocation) {
                        const text = String(rawLocation)
                          .replace(/<[^>]+>/g, " ")
                          .replace(/\s+/g, " ")
                          .trim();
                        location =
                          text.length > 120 ? `${text.slice(0, 117)}...` : text;
                      }
                      const url =
                        (event.link as string | undefined) ||
                        (event.htmlbody as string | undefined);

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
                            description:
                              event.description ||
                              (typeof rawLocation === "string"
                                ? rawLocation
                                : undefined),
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
                          <p className="text-sm font-medium text-teams-foreground line-clamp-1">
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

                  {dealEvents.length > 3 && (
                    <div className="mt-2 flex justify-between text-xs text-teams-link">
                      {dealEventsPageIndex > 0 ? (
                        <button
                          type="button"
                          className="hover:text-teams-link-hover"
                          onClick={() =>
                            setDealEventsPageIndex((prev) =>
                              prev > 0 ? prev - 1 : prev
                            )
                          }
                        >
                          Previous 3
                        </button>
                      ) : (
                        <span />
                      )}

                      {(dealEventsPageIndex + 1) * 3 < dealEvents.length && (
                        <button
                          type="button"
                          className="ml-auto hover:text-teams-link-hover"
                          onClick={() =>
                            setDealEventsPageIndex((prev) =>
                              (prev + 1) * 3 < dealEvents.length
                                ? prev + 1
                                : prev
                            )
                          }
                        >
                          Next 3
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader className="p-2 pb-4">
              <h3 className="text-sm font-medium flex items-center">
                <Building className="w-4 h-4 mr-2 text-teams-accent" /> Company
                Information
                {(deal.companies?.length > 0 || deal.Companies?.length > 0) && (
                  <span className="ml-2 text-xs bg-teams-accent/20 text-teams-accent px-2 py-0.5 rounded-full">
                    {(deal.companies?.length || 0) +
                      (deal.Companies?.length || 0)}
                  </span>
                )}
              </h3>
            </CardHeader>
            <CardContent className="space-y-2">
              {deal.companies?.length > 0 || deal.Companies?.length > 0 ? (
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
                                alt={`${company.companyName || "Company"} logo`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target =
                                    e.currentTarget as HTMLImageElement;
                                  target.style.display = "none";
                                  const parent =
                                    target.parentElement as HTMLElement;
                                  parent.classList.add(
                                    "bg-teams-accent/10",
                                    "flex",
                                    "items-center",
                                    "justify-center"
                                  );
                                  const initial =
                                    company.companyName
                                      ?.charAt(0)
                                      ?.toUpperCase() || "C";
                                  parent.innerHTML = `<span class='text-teams-accent text-sm font-semibold'>${initial}</span>`;
                                }}
                              />
                            ) : (
                              <Building className="w-5 h-5 text-teams-accent" />
                            )}
                          </div>
                          <div className="ml-3 flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-ellipsis overflow-hidden whitespace-nowrap">
                              {company.companyName || "Unnamed Company"}
                            </h4>
                            {company.companyDomain && (
                              <div className="mt-1">
                                <a
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-teams-link hover:underline flex items-center"
                                >
                                  <Globe className="w-3 h-3 mr-1 text-muted-foreground" />
                                  <span className="truncate">
                                    {company.companyDomain}
                                  </span>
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
                                    if (
                                      company.companyId &&
                                      company.companyDomain &&
                                      onOrgChartClick
                                    ) {
                                      onOrgChartClick(
                                        company.companyId,
                                        company.companyName || "Company",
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
                                  parent.innerHTML = `<span class='text-teams-accent text-sm font-semibold'>${(
                                      company.CompanyName || company.CompanyName
                                    )?.charAt(0) || ""
                                    }</span>`;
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
                                    if (
                                      company.CompanyId &&
                                      company.CompanyDomain &&
                                      onOrgChartClick
                                    ) {
                                      onOrgChartClick(
                                        company.CompanyId,
                                        company.CompanyName || "Company",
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
                  <p className="text-sm text-muted-foreground">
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
              <Card>
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-sm font-medium flex items-center">
                    <User className="w-4 h-4 mr-2 text-teams-accent" /> People You
                    Know
                    {peopleYouKnow.length > 0 && (
                      <span className="ml-2 text-xs bg-teams-accent/20 text-teams-accent px-2 py-0.5 rounded-full">
                        {peopleYouKnow.length}
                      </span>
                    )}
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
                  ) : peopleYouKnow.length > 0 ? (
                    <div className="space-y-3">
                      {peopleYouKnow.map((person, index) => (
                        <div
                          key={person.id || person.email || `person-${index}`}
                          className="flex items-center p-3 border-b border-teams-border last:border-0 hover:bg-muted/30"
                          style={{
                            cursor:
                              onContactClick && person.id ? "pointer" : "default",
                          }}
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
              <Card>
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-sm font-medium flex items-center">
                    <User className="w-4 h-4 mr-2 text-teams-accent" /> People You
                    Know
                    {peopleYouKnow.length > 0 && (
                      <span className="ml-2 text-xs bg-teams-accent/20 text-teams-accent px-2 py-0.5 rounded-full">
                        {peopleYouKnow.length}
                      </span>
                    )}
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
                  ) : peopleYouKnow.length > 0 ? (
                    <div className="space-y-3">
                      {peopleYouKnow.map((person, index) => (
                        <div
                          key={person.id || person.email || `person-${index}`}
                          className="flex items-center p-3 border-b border-teams-border last:border-0 hover:bg-muted/30"
                          style={{
                            cursor:
                              onContactClick && person.id ? "pointer" : "default",
                          }}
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
                            <p className="text-sm font-medium">{person.name}</p>
                            {person.email && (
                              <p className="text-xs text-muted-foreground">
                                {person.email}
                              </p>
                            )}
                            return (
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-medium text-white ${colorClass}`}
                              >
                                {initials}
                              </div>
                            );
                          })()}
                          <div className="flex-1 ml-3">
                            <p className="text-sm font-medium">{person.name}</p>
                            {person.email && (
                              <p className="text-xs text-muted-foreground">
                                {person.email}
                              </p>
                            )}

                            {/* Conversation Stats */}
                            {(() => {
                              if (!person.id) {
                                return null;
                              }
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
                              const stats = contactActivities[person.id] || {};
                              const hasStats =
                                "email_count" in stats ||
                                "incoming_email_count" in stats ||
                                "dm_sent" in stats ||
                                "event_count" in stats;

                              if (!hasStats) {
                                return null;
                              }
                              if (!hasStats) {
                                return null;
                              }

                              const emailCount = stats.email_count ?? 0;
                              const incomingEmailCount =
                                stats.incoming_email_count ?? 0;
                              const dmSent = stats.dm_sent ?? 0;
                              const eventCount = stats.event_count ?? 0;
                              const emailCount = stats.email_count ?? 0;
                              const incomingEmailCount =
                                stats.incoming_email_count ?? 0;
                              const dmSent = stats.dm_sent ?? 0;
                              const eventCount = stats.event_count ?? 0;

                              return (
                                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                                  <div
                                    className="flex items-center gap-1"
                                    title="Emails sent"
                                  >
                                    <span className="font-medium">
                                      {emailCount}
                                    </span>
                                    <Mail className="w-3 h-3 text-blue-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="Emails received"
                                  >
                                    <span className="font-medium">
                                      {incomingEmailCount}
                                    </span>
                                    <Mail className="w-3 h-3 text-emerald-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="DMs sent"
                                  >
                                    <span className="font-medium">{dmSent}</span>
                                    <MessageSquare className="w-3 h-3 text-purple-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="Events"
                                  >
                                    <span className="font-medium">
                                      {eventCount}
                                    </span>
                                    <CalendarIcon className="w-3 h-3 text-amber-500" />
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
                      <p className="text-sm text-muted-foreground">
                        No contacts associated with this deal
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
                              return (
                                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                                  <div
                                    className="flex items-center gap-1"
                                    title="Emails sent"
                                  >
                                    <span className="font-medium">
                                      {emailCount}
                                    </span>
                                    <Mail className="w-3 h-3 text-blue-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="Emails received"
                                  >
                                    <span className="font-medium">
                                      {incomingEmailCount}
                                    </span>
                                    <Mail className="w-3 h-3 text-emerald-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="DMs sent"
                                  >
                                    <span className="font-medium">{dmSent}</span>
                                    <MessageSquare className="w-3 h-3 text-purple-500" />
                                  </div>
                                  <div
                                    className="flex items-center gap-1"
                                    title="Events"
                                  >
                                    <span className="font-medium">
                                      {eventCount}
                                    </span>
                                    <CalendarIcon className="w-3 h-3 text-amber-500" />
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
                      <p className="text-sm text-muted-foreground">
                        No contacts associated with this deal
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

          {/* People You Should Know */}
          {dealCards.some(
            (card) =>
              card.name === "ELT" || card.name === "People You Should Know"
          ) && (
              <Card>
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-sm font-medium flex items-center">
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
              <Card>
                <CardHeader className="p-2 pb-4">
                  <h3 className="text-sm font-medium flex items-center">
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
                              <p className="text-sm font-medium">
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
                                      variant="secondary"
                                      className="text-[10px] px-2 py-0 bg-blue-50 text-blue-700 border-blue-100"
                                    >
                                      {person.role}
                                    </Badge>
                                  )}
                                {person.persona &&
                                  person.persona.toLowerCase() !== "none" && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] px-2 py-0 bg-purple-50 text-purple-700 border-purple-100"
                                    >
                                      {person.persona}
                                    </Badge>
                                  )}
                                {(person.isAlumni === true ||
                                  person.isAlumni === "Yes" ||
                                  person.isAlumni === "yes") && (
                                    <span className="text-[10px] text-amber-700">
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
                            : `View ${peopleYouShouldKnow.length - 3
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
                              <p className="text-sm font-medium">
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
                                      variant="secondary"
                                      className="text-[10px] px-2 py-0 bg-blue-50 text-blue-700 border-blue-100"
                                    >
                                      {person.role}
                                    </Badge>
                                  )}
                                {person.persona &&
                                  person.persona.toLowerCase() !== "none" && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] px-2 py-0 bg-purple-50 text-purple-700 border-purple-100"
                                    >
                                      {person.persona}
                                    </Badge>
                                  )}
                                {(person.isAlumni === true ||
                                  person.isAlumni === "Yes" ||
                                  person.isAlumni === "yes") && (
                                    <span className="text-[10px] text-amber-700">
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
                            : `View ${peopleYouShouldKnow.length - 3
                            } more people`}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      {/* <User className="w-10 h-10 text-muted-foreground/50 mb-2" /> */}
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        No people to show
                      </p>
                      <p className="text-xs text-muted-foreground/70">
                        We couldn't find any people for this deal
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      {/* <User className="w-10 h-10 text-muted-foreground/50 mb-2" /> */}
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        No people to show
                      </p>
                      <p className="text-xs text-muted-foreground/70">
                        We couldn't find any people for this deal
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

          {/* People You Should Know - Suggested from Org */}
          {dealCards.some((card) => card.name === "People You Should Know") && (
            <Card>
              <CardHeader className="p-2 pb-4">
                <h3 className="text-sm font-medium flex items-center">
                  <User className="w-4 h-4 mr-2 text-teams-accent" /> People You
                  Should Know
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
                            <p className="text-sm font-medium">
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
                                    variant="secondary"
                                    className="text-[10px] px-2 py-0 bg-blue-50 text-blue-700 border-blue-100"
                                  >
                                    {person.role}
                                  </Badge>
                                )}
                              {person.persona &&
                                person.persona.toLowerCase() !== "none" && (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-2 py-0 bg-purple-50 text-purple-700 border-purple-100"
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
                          : `View ${suggestedPeopleFromOrg.length - 5
                          } more people`}
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      No suggested people
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      We couldn't find any additional people for this
                      organisation
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Deal Activities Timeline */}
          {dealCards.some((card) => card.name === "Deal Activities") && (
            <Card>
            <Card>
              <CardHeader className="p-2 pb-4">
                <h3 className="text-sm font-medium flex items-center">
                  <BarChart2 className="w-4 h-4 mr-2 text-teams-accent" /> Deal
                  Activities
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
                  <p className="text-sm text-destructive">{activitiesError}</p>
                ) : activities.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      No activities found for this deal
                    </p>
                  </div>
                ) : (
                  <div className="relative w-full">
                    {/* Timeline connecting line */}
                    <div className="absolute left-[19px] top-6 bottom-10 w-[2px] bg-teams-border-light z-0"></div>

                    {/* Timeline Items */}
                    <div className="space-y-2 w-full">
                      {activities.slice(0, 3).map((activity) => (
                        <div
                          key={activity.engagement.id}
                          className="relative pl-8 w-full"
                        >
                          {/* Timeline dot with connecting elements */}
                          <div className="absolute left-0 w-10 flex items-center justify-center z-10">
                            <div className="absolute w-3 h-[2px] bg-teams-border-light right-0"></div>
                            <div
                              className={`w-5 h-5 rounded-full border-2 border-teams-border flex items-center justify-center relative
                              ${activity.engagement.type === "NOTE"
                              ${activity.engagement.type === "NOTE"
                                  ? "bg-blue-100"
                                  : activity.engagement.type === "TASK"
                                    ? "bg-amber-100"
                                    : "bg-green-100"
                                }`}
                                    ? "bg-amber-100"
                                    : "bg-green-100"
                                }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full 
                                ${activity.engagement.type === "NOTE"
                                ${activity.engagement.type === "NOTE"
                                    ? "bg-blue-500"
                                    : activity.engagement.type === "TASK"
                                      ? "bg-amber-500"
                                      : "bg-green-500"
                                  }`}
                                      ? "bg-amber-500"
                                      : "bg-green-500"
                                  }`}
                              />
                            </div>
                          </div>

                          {/* Content */}
                          <div
                            onClick={() => setSelectedActivity(activity)}
                            className={`bg-muted/30 p-1.5 rounded border-l-4 hover:shadow-sm transition-all overflow-hidden w-full cursor-pointer text-xs
                            ${activity.engagement.type === "NOTE"
                            ${activity.engagement.type === "NOTE"
                                ? "border-l-blue-400"
                                : activity.engagement.type === "TASK"
                                  ? "border-l-amber-400"
                                  : "border-l-green-400"
                              }`}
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
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                textOverflow: "ellipsis",
                                maxHeight: "2.2em",
                                lineClamp: 2,
                                fontSize: "0.7rem",
                                lineHeight: "1.1",
                              }}
                              dangerouslySetInnerHTML={{
                                __html: activity.engagement.bodyPreviewHtml,
                              }}
                            />
                          </div>
                        </div>
                      ))}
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
                          ${activity.engagement.type === "NOTE"
                              ? "bg-blue-100"
                              : activity.engagement.type === "TASK"
                                ? "bg-amber-100"
                                : "bg-green-100"
                            }`}
                                ? "bg-amber-100"
                                : "bg-green-100"
                            }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full 
                              ${activity.engagement.type === "NOTE"
                                ? "bg-blue-500"
                                : activity.engagement.type === "TASK"
                              ${activity.engagement.type === "NOTE"
                                ? "bg-blue-500"
                                : activity.engagement.type === "TASK"
                                  ? "bg-amber-500"
                                  : "bg-green-500"
                              }`}
                          />
                        </div>
                      </div>

                      {/* Content */}
                      <div
                        className={`bg-muted/30 p-4 rounded-md border-l-4 shadow-sm
                        ${activity.engagement.type === "NOTE"
                        ${activity.engagement.type === "NOTE"
                            ? "border-l-blue-400"
                            : activity.engagement.type === "TASK"
                              ? "border-l-amber-400"
                              : "border-l-green-400"
                          }`}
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
                        <h4 className="text-sm font-medium mb-2">
                          {activity.metadata.subject ||
                            (activity.engagement.type === "NOTE"
                              ? "Note"
                              : "Task")}
                        </h4>
                        <div
                          className="text-sm text-muted-foreground overflow-hidden break-words"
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
      <Dialog
        open={!!selectedActivity}
        onOpenChange={(open) => !open && setSelectedActivity(null)}
      >
        <DialogContent className="flex flex-col max-w-2xl h-[80vh] max-h-[90vh] p-0 overflow-hidden">
          {selectedActivity && (
            <>
              <DialogHeader className="px-6 pt-6 pb-4 border-b">
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="text-lg font-semibold text-foreground">
                      {selectedActivity.metadata.subject ||
                        (selectedActivity.engagement.type === "NOTE"
                          ? "Note"
                          : "Task")}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <Badge
                        variant="outline"
                        className={getActivityBadgeClass(
                          selectedActivity.engagement.type
                        )}
                      >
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
                    __html:
                      selectedActivity.engagement.bodyPreviewHtml ||
                      "<p>No content available</p>",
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
