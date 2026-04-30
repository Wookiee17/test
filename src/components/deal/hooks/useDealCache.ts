import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";
import { Deal } from "@/types";
import {
  getAllDealSectionCaches,
  saveDealSectionCache,
  deleteDealCache,
  DealCacheSectionType,
} from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";
import { handleAuthFailure } from "@/utils/authUtils";

// ===== Types =====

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
  owner_name?: string;
  owner_user_id?: string;
}

export interface DealActivity {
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

export interface KeyPersonnel {
  id: string;
  name: string;
  title?: string;
  email?: string;
  linked_in?: string;
  profile_pic?: string;
  is_contact?: boolean;
  role?: string;
  persona?: string;
  isAlumni?: boolean | string;
}

type ContactActivitiesMap = Record<
  string,
  {
    emailSent?: number;
    emailReceived?: number;
    eventsScheduled?: number;
    dmsSent?: number;
    callsMade?: number;
  }
>;

interface SectionState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface UseDealCacheReturn {
  dealDetails: SectionState<Deal>;
  activities: SectionState<DealActivity[]>;
  dealEvents: SectionState<DealEvent[]>;
  dealEventsCount: number;
  eventsHasMore: boolean;
  isLoadingMoreEvents: boolean;
  loadMoreEvents: () => void;
  upcomingEvents: SectionState<DealEvent[]>;
  upcomingEventsCount: number;
  upcomingHasMore: boolean;
  isLoadingMoreUpcoming: boolean;
  loadMoreUpcomingEvents: () => void;
  peopleYouKnow: SectionState<PeopleYouKnowPerson[]>;
  peopleYouShouldKnow: SectionState<KeyPersonnel[]>;
  suggestedPeopleFromOrg: SectionState<KeyPersonnel[]>;
  contactActivities: SectionState<ContactActivitiesMap>;
  isCachedVisit: boolean;
  refreshDealSection: (
    sectionType: DealCacheSectionType,
    data: unknown
  ) => Promise<void>;
}

// ===== Helper: extract domains from deal =====

function extractDomains(deal: Deal): string[] {
  let domains: string[] = [];
  const dealAny = deal as any;

  if (Array.isArray(dealAny.companies) && dealAny.companies.length > 0) {
    domains = dealAny.companies
      .map(
        (c: any) => c.companyDomain || c.domain || ""
      )
      .filter((d: string) => d && d.trim() !== "");
  } else if (
    Array.isArray(dealAny.Companies) &&
    dealAny.Companies.length > 0
  ) {
    domains = dealAny.Companies
      .map(
        (c: any) => c.CompanyDomain || c.companyDomain || ""
      )
      .filter((d: string) => d && d.trim() !== "");
  }

  return domains;
}

// ===== Helper: check if domains changed =====

function domainsChanged(oldDomains: string[], newDomains: string[]): boolean {
  if (oldDomains.length !== newDomains.length) return true;
  const sortedOld = [...oldDomains].sort();
  const sortedNew = [...newDomains].sort();
  return sortedOld.some((d, i) => d !== sortedNew[i]);
}

// ===== Helper: map 117FED7D response item to DealEvent =====

function mapToDealEvent(item: Record<string, unknown>): DealEvent {
  return {
    id: (item.sourceId || item.id) as string | undefined,
    subject: (item.title || item.subject) as string | undefined,
    start: item.timestamp as string | undefined,
    description: item.preview as string | undefined,
    link: (item.crmRedirectUrl || item.link) as string | null | undefined,
  };
}

// ===== Hook =====

export function useDealCache(
  dealId: string | undefined,
  initialDeal?: Deal | null
): UseDealCacheReturn {
  // Per-section state
  const [dealDetails, setDealDetails] = useState<SectionState<Deal>>({
    data: initialDeal || null,
    loading: !initialDeal,
    error: null,
  });
  const [activities, setActivities] = useState<SectionState<DealActivity[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [dealEvents, setDealEvents] = useState<SectionState<DealEvent[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [dealEventsCount, setDealEventsCount] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState<SectionState<DealEvent[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [upcomingEventsCount, setUpcomingEventsCount] = useState(0);
  const [peopleYouKnow, setPeopleYouKnow] = useState<
    SectionState<PeopleYouKnowPerson[]>
  >({ data: null, loading: true, error: null });
  const [peopleYouShouldKnow, setPeopleYouShouldKnow] = useState<
    SectionState<KeyPersonnel[]>
  >({ data: null, loading: true, error: null });
  const [suggestedPeopleFromOrg, setSuggestedPeopleFromOrg] = useState<
    SectionState<KeyPersonnel[]>
  >({ data: null, loading: true, error: null });
  const [contactActivities, setContactActivities] = useState<
    SectionState<ContactActivitiesMap>
  >({ data: null, loading: true, error: null });

  const [isCachedVisit, setIsCachedVisit] = useState(false);

  // Load-more state for events cards
  const [eventsHasMore, setEventsHasMore] = useState(false);
  const [upcomingHasMore, setUpcomingHasMore] = useState(false);
  const [isLoadingMoreEvents, setIsLoadingMoreEvents] = useState(false);
  const [isLoadingMoreUpcoming, setIsLoadingMoreUpcoming] = useState(false);

  // Refs for stale/abort tracking
  const latestDealIdRef = useRef<string | undefined>(dealId);
  const mountedRef = useRef(true);
  const completedCountRef = useRef(0);
  const totalFetchesRef = useRef(8);
  const toastShownRef = useRef(false);

  // Pagination refs for events load-more
  const eventsPageRef = useRef(1);
  const upcomingPageRef = useRef(1);
  const loadingMoreEventsRef = useRef(false);
  const loadingMoreUpcomingRef = useRef(false);
  const eventsDomainRef = useRef("");

  // Update latestDealIdRef when dealId changes
  useEffect(() => {
    latestDealIdRef.current = dealId;
  }, [dealId]);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Helper to check if we should apply state updates
  const isStale = useCallback(
    (forDealId: string | undefined) =>
      !mountedRef.current || forDealId !== latestDealIdRef.current,
    []
  );

  // Track completion for toast
  const trackCompletion = useCallback(
    (wasCachedVisit: boolean) => {
      completedCountRef.current += 1;
      if (
        completedCountRef.current >= totalFetchesRef.current &&
        wasCachedVisit &&
        !toastShownRef.current &&
        mountedRef.current
      ) {
        toastShownRef.current = true;
      }
    },
    []
  );

  // Expose function for cache invalidation from DealView mutations
  const refreshDealSection = useCallback(
    async (sectionType: DealCacheSectionType, data: unknown) => {
      if (!dealId) return;
      try {
        await saveDealSectionCache(dealId, sectionType, data);
      } catch {
        // Cache write failure is non-critical
      }
    },
    [dealId]
  );

  // ===== Main effect: cache read + background fetch =====
  useEffect(() => {
    if (!dealId) return;

    const controller = new AbortController();
    const { signal } = controller;
    const currentDealId = dealId;

    // Reset completion tracking
    completedCountRef.current = 0;
    toastShownRef.current = false;

    // Reset all sections to loading
    // Only use initialDeal if it matches the current dealId to prevent stale data flash
    const matchesCurrentDeal = initialDeal && (initialDeal.id === dealId || initialDeal.crmdealid === dealId);
    setDealDetails({
      data: matchesCurrentDeal ? initialDeal : null,
      loading: !matchesCurrentDeal,
      error: null,
    });
    setActivities({ data: null, loading: true, error: null });
    setDealEvents({ data: null, loading: true, error: null });
    setDealEventsCount(0);
    setEventsHasMore(false);
    eventsPageRef.current = 1;
    setUpcomingEvents({ data: null, loading: true, error: null });
    setUpcomingEventsCount(0);
    setUpcomingHasMore(false);
    upcomingPageRef.current = 1;
    eventsDomainRef.current = "";
    setPeopleYouKnow({ data: null, loading: true, error: null });
    setPeopleYouShouldKnow({ data: null, loading: true, error: null });
    setSuggestedPeopleFromOrg({ data: null, loading: true, error: null });
    setContactActivities({ data: null, loading: true, error: null });
    setIsCachedVisit(false);

    const run = async () => {
      const authToken = localStorage.getItem("authToken");

      // ===== Step 1: Read cache =====
      let cachedDeal: Deal | null = initialDeal || null;
      let hadCache = false;

      try {
        const cached = await getAllDealSectionCaches(currentDealId);
        if (isStale(currentDealId)) return;

        const hasAnyCachedSection = Object.keys(cached).length > 0;
        if (hasAnyCachedSection) {
          hadCache = true;
          setIsCachedVisit(true);
        }

        if (cached.deal_details) {
          const d = cached.deal_details as Deal;
          // Preserve CRM fields from initialDeal (sourced from deals list API)
          if (initialDeal) {
            d.crmRedirectUrl = d.crmRedirectUrl || initialDeal.crmRedirectUrl;
            d.providerid = d.providerid || initialDeal.providerid;
          }
          cachedDeal = d;
          setDealDetails({ data: d, loading: false, error: null });
        }
        if (cached.deal_activities) {
          setActivities({
            data: cached.deal_activities as DealActivity[],
            loading: false,
            error: null,
          });
        }
        if (cached.deal_events) {
          setDealEvents({
            data: cached.deal_events as DealEvent[],
            loading: false,
            error: null,
          });
        }
        if (cached.upcoming_events) {
          setUpcomingEvents({
            data: cached.upcoming_events as DealEvent[],
            loading: false,
            error: null,
          });
        }
        if (cached.people_you_know) {
          setPeopleYouKnow({
            data: cached.people_you_know as PeopleYouKnowPerson[],
            loading: false,
            error: null,
          });
        }
        if (cached.people_you_should_know) {
          setPeopleYouShouldKnow({
            data: cached.people_you_should_know as KeyPersonnel[],
            loading: false,
            error: null,
          });
        }
        if (cached.suggested_people_from_org) {
          setSuggestedPeopleFromOrg({
            data: cached.suggested_people_from_org as KeyPersonnel[],
            loading: false,
            error: null,
          });
        }
        if (cached.contact_activities) {
          setContactActivities({
            data: cached.contact_activities as ContactActivitiesMap,
            loading: false,
            error: null,
          });
        }
      } catch {
        // Cache read failed — proceed with API-only (FR-010)
      }

      if (isStale(currentDealId)) return;

      // ===== Auth check (after cache so cached data is still visible) =====
      if (!authToken) {
        toast({
          title: "Session expired",
          description: "Unable to refresh deal data. Please log in again.",
          variant: "destructive",
        });
        // Stop loading — keep cached data if loaded, otherwise set error
        setDealDetails((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setActivities((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setDealEvents((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setPeopleYouKnow((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setPeopleYouShouldKnow((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setSuggestedPeopleFromOrg((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        setContactActivities((prev) => ({ data: prev.data, loading: false, error: prev.data ? null : "Authentication required" }));
        return;
      }

      // ===== Step 2: Background fetch =====

      // --- Fetch deal details ---
      const fetchDealDetailsAsync = async (): Promise<Deal | null> => {
        try {
          const response = await fetch(
            `${API_BASE_URL}/59FB2AB1?id=${currentDealId}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                authToken: authToken,
              },
              signal,
            }
          );

          if (response.status === 401) { handleAuthFailure(); return; }

          if (!response.ok) {
            if (response.status === 404) {
              // Deal deleted — clear cache
              try {
                await deleteDealCache(currentDealId);
              } catch { /* ignore */ }
              throw new Error("Deal not found");
            }
            throw new Error(`Failed to fetch deal: ${response.status}`);
          }

          const data = await response.json();
          if (isStale(currentDealId)) return null;

          const detail = data as Deal;
          const merged = cachedDeal
            ? {
                ...cachedDeal,
                ...detail,
                companyId: detail.companyId ?? cachedDeal.companyId,
                companyDomain: detail.companyDomain ?? cachedDeal.companyDomain,
                crmRedirectUrl: cachedDeal.crmRedirectUrl,
                providerid: cachedDeal.providerid,
                createdate: detail.createdate || cachedDeal.createdate,
                closeddate: detail.closeddate || cachedDeal.closeddate,
              }
            : detail;

          setDealDetails({ data: merged, loading: false, error: null });

          try {
            await saveDealSectionCache(
              currentDealId,
              "deal_details",
              merged
            );
          } catch { /* cache write failure non-critical */ }

          trackCompletion(hadCache);
          return merged;
        } catch (err: any) {
          if (err?.name === "AbortError") return null;
          if (!isStale(currentDealId)) {
            setDealDetails((prev) => ({
              data: prev.data,
              loading: false,
              error:
                err instanceof Error
                  ? err.message
                  : "Failed to load deal details",
            }));
          }
          trackCompletion(hadCache);
          return null;
        }
      };

      // --- Fetch deal activities ---
      const fetchDealActivitiesAsync = async () => {
        try {
          const response = await fetch(
            `${API_BASE_URL}/8BDAE210?id=${currentDealId}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                authToken: authToken,
              },
              signal,
            }
          );

          if (response.status === 401) { handleAuthFailure(); return; }

          if (!response.ok) {
            if (response.status === 404) {
              if (!isStale(currentDealId)) {
                setActivities({ data: [], loading: false, error: null });
              }
              trackCompletion(hadCache);
              return;
            }
            throw new Error(
              `Failed to fetch deal activities: ${response.status}`
            );
          }

          const data = await response.json();
          if (isStale(currentDealId)) return;

          const flattenedActivities = data
            .flat()
            .map(
              (item: Partial<DealActivity>) => item as DealActivity
            );

          setActivities({
            data: flattenedActivities,
            loading: false,
            error: null,
          });

          try {
            await saveDealSectionCache(
              currentDealId,
              "deal_activities",
              flattenedActivities
            );
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setActivities((prev) => ({
              data: prev.data,
              loading: false,
              error:
                err instanceof Error
                  ? err.message
                  : "Failed to load activities",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch past meetings (needs deal for domain) ---
      const fetchDealEventsAsync = async (deal: Deal) => {
        try {
          const domains = extractDomains(deal);
          const primaryDomain = domains[0];

          if (!primaryDomain) {
            if (!isStale(currentDealId)) {
              setDealEvents({ data: [], loading: false, error: null });
              setDealEventsCount(0);
              setEventsHasMore(false);
            }
            trackCompletion(hadCache);
            return;
          }

          eventsDomainRef.current = primaryDomain;
          eventsPageRef.current = 1;

          const params = new URLSearchParams({
            dealId: currentDealId,
            domain: primaryDomain,
            eventTimeframe: "Past",
            page: "1",
            pageSize: "20",
          });
          const response = await fetch(`${API_BASE_URL}/117FED7D?${params}`, {
            headers: { authToken },
            signal,
          });

          if (response.status === 401) { handleAuthFailure(); return; }
          if (!response.ok) throw new Error(`Failed to fetch events: ${response.status}`);

          const data = await response.json();
          if (isStale(currentDealId)) return;

          const events: DealEvent[] = (data.items || data.data || []).map(mapToDealEvent);
          const count = typeof data.totalCount === "number" ? data.totalCount : events.length;

          setDealEvents({ data: events, loading: false, error: null });
          setDealEventsCount(count);
          setEventsHasMore(!!data.hasMore);

          try {
            await saveDealSectionCache(currentDealId, "deal_events", events);
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setDealEvents((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load events",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch upcoming meetings ---
      const fetchUpcomingEventsAsync = async (deal: Deal) => {
        try {
          const domains = extractDomains(deal);
          const primaryDomain = domains[0];

          if (!primaryDomain) {
            if (!isStale(currentDealId)) {
              setUpcomingEvents({ data: [], loading: false, error: null });
              setUpcomingEventsCount(0);
              setUpcomingHasMore(false);
            }
            trackCompletion(hadCache);
            return;
          }

          upcomingPageRef.current = 1;

          const params = new URLSearchParams({
            dealId: currentDealId,
            domain: primaryDomain,
            eventTimeframe: "Future",
            page: "1",
            pageSize: "20",
          });
          const response = await fetch(`${API_BASE_URL}/117FED7D?${params}`, {
            headers: { authToken },
            signal,
          });

          if (response.status === 401) { handleAuthFailure(); return; }
          if (!response.ok) throw new Error(`Failed to fetch upcoming events: ${response.status}`);

          const data = await response.json();
          if (isStale(currentDealId)) return;

          const events: DealEvent[] = (data.items || data.data || []).map(mapToDealEvent);
          const count = typeof data.totalCount === "number" ? data.totalCount : events.length;

          setUpcomingEvents({ data: events, loading: false, error: null });
          setUpcomingEventsCount(count);
          setUpcomingHasMore(!!data.hasMore);

          try {
            await saveDealSectionCache(currentDealId, "upcoming_events", events);
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setUpcomingEvents((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load upcoming events",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch people you know (needs deal for domain) ---
      const fetchPeopleYouKnowAsync = async (
        deal: Deal
      ): Promise<PeopleYouKnowPerson[]> => {
        try {
          const domains = extractDomains(deal);
          if (domains.length === 0) {
            if (!isStale(currentDealId)) {
              setPeopleYouKnow({ data: [], loading: false, error: null });
            }
            trackCompletion(hadCache);
            return [];
          }

          const url = `${GoLang_API_BASE_URL}/43EDAF7F?domain=${encodeURIComponent(domains[0])}&x-client=saleslife`;
          const response = await fetch(url, {
            method: "GET",
            headers: { accept: "application/json", authToken: authToken },
            signal,
          });

          if (response.status === 401) { handleAuthFailure(); return; }

          if (!response.ok) {
            throw new Error(
              `People You Know HTTP error! status: ${response.status}`
            );
          }

          const data = await response.json();
          if (isStale(currentDealId)) return [];

          const contactsArray: any[] = Array.isArray(data)
            ? data
            : Array.isArray(data?.data?.contacts)
              ? data.data.contacts
              : [];

          const people: PeopleYouKnowPerson[] = contactsArray.map(
            (person: any) => ({
              id: person.id,
              name: person.name || "Unknown",
              email: person.email || "",
              title: person.title,
              designation: person.designation || undefined,
              company: person.company,
              linkedin: person.linkedin || person.linked_in,
              twitter: person.twitter,
              phone: person.phone,
              location: person.location,
              avatar: person.avatar || person.profile_pic,
              role: person.role || undefined,
              persona: person.persona || undefined,
              owner_name: person.owner_name || undefined,
              owner_user_id: person.owner_user_id || undefined,
            })
          );

          setPeopleYouKnow({ data: people, loading: false, error: null });

          try {
            await saveDealSectionCache(
              currentDealId,
              "people_you_know",
              people
            );
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
          return people;
        } catch (err: any) {
          if (err?.name === "AbortError") return [];
          if (!isStale(currentDealId)) {
            setPeopleYouKnow((prev) => ({
              data: prev.data,
              loading: false,
              error:
                err instanceof Error
                  ? err.message
                  : "Failed to load people you know",
            }));
          }
          trackCompletion(hadCache);
          return [];
        }
      };

      // --- Fetch people you should know (needs deal for domains) ---
      const fetchPeopleYouShouldKnowAsync = async (deal: Deal) => {
        try {
          const domains = extractDomains(deal);
          if (domains.length === 0) {
            if (!isStale(currentDealId)) {
              setPeopleYouShouldKnow({
                data: [],
                loading: false,
                error: null,
              });
            }
            trackCompletion(hadCache);
            return;
          }

          const response = await fetch(
            `${GoLang_API_BASE_URL}/87D072DB?x-client=saleslife`,
            {
              method: "POST",
              headers: {
                accept: "application/json",
                authToken: authToken,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ domains }),
              signal,
            }
          );

          if (response.status === 401) { handleAuthFailure(); return; }

          if (!response.ok) {
            throw new Error(
              `Key Personnel HTTP error! status: ${response.status}`
            );
          }

          const data = await response.json();
          if (isStale(currentDealId)) return;

          const personnel =
            data?.data?.personnel && Array.isArray(data.data.personnel)
              ? data.data.personnel
              : [];

          setPeopleYouShouldKnow({
            data: personnel,
            loading: false,
            error: null,
          });

          try {
            await saveDealSectionCache(
              currentDealId,
              "people_you_should_know",
              personnel
            );
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setPeopleYouShouldKnow((prev) => ({
              data: prev.data,
              loading: false,
              error:
                err instanceof Error
                  ? err.message
                  : "Failed to load people data",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch suggested people from org (needs deal for domain) ---
      const fetchSuggestedPeopleFromOrgAsync = async (deal: Deal) => {
        try {
          const domains = extractDomains(deal);
          if (domains.length === 0) {
            if (!isStale(currentDealId)) {
              setSuggestedPeopleFromOrg({
                data: [],
                loading: false,
                error: null,
              });
            }
            trackCompletion(hadCache);
            return;
          }

          const primaryDomain = domains[0];
          const response = await fetch(
            `${GoLang_API_BASE_URL}/746D8EEF?x-client=saleslife&domain=${encodeURIComponent(primaryDomain)}`,
            {
              method: "POST",
              headers: {
                accept: "application/json",
                authToken: authToken,
                "Content-Type": "application/json",
              },
              body: "",
              signal,
            }
          );

          if (response.status === 401) { handleAuthFailure(); return; }

          if (!response.ok) {
            throw new Error(
              `Suggested people HTTP error! status: ${response.status}`
            );
          }

          const data = await response.json();
          if (isStale(currentDealId)) return;

          let personnel = data?.data?.personnel;
          if (!Array.isArray(personnel)) {
            personnel = data?.personnel;
          }

          const mapped: KeyPersonnel[] = Array.isArray(personnel)
            ? (personnel as any[]).map((p) => ({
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
                role: p.role || "",
                persona: p.persona || "",
                isAlumni:
                  typeof p.isAlumni === "boolean"
                    ? p.isAlumni
                    : typeof p.is_alumni === "boolean"
                      ? p.is_alumni
                      : false,
              }))
            : [];

          setSuggestedPeopleFromOrg({
            data: mapped,
            loading: false,
            error: null,
          });

          try {
            await saveDealSectionCache(
              currentDealId,
              "suggested_people_from_org",
              mapped
            );
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setSuggestedPeopleFromOrg((prev) => ({
              data: prev.data,
              loading: false,
              error:
                err instanceof Error
                  ? err.message
                  : "Failed to load suggested people",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch contact activities for People You Know via E2C9D4F1 ---
      const fetchContactActivitiesAsync = async (
        _deal: Deal,
        pyk: PeopleYouKnowPerson[]
      ) => {
        try {
          const pykIds = pyk.filter((p) => !!p.id).map((p) => p.id as string);

          if (pykIds.length === 0) {
            if (!isStale(currentDealId)) {
              setContactActivities({ data: {}, loading: false, error: null });
            }
            trackCompletion(hadCache);
            return;
          }

          // Single call with all contact IDs comma-separated
          const res = await fetch(
            `${API_BASE_URL}/E2C9D4F1?contactIds=${encodeURIComponent(pykIds.join(","))}`,
            { headers: { authToken }, signal }
          );
          if (res.status === 401) { handleAuthFailure(); throw new Error("401"); }
          if (!res.ok) throw new Error(`${res.status}`);
          const json = await res.json();

          if (isStale(currentDealId)) return;

          const activitiesMap: ContactActivitiesMap = {};

          if (Array.isArray(json)) {
            // Array: [{ contactId/id, emailSent, ... }]
            for (const item of json) {
              const id = item.contactId || item.id;
              if (id) {
                activitiesMap[id] = {
                  emailSent: item.emailSent ?? 0,
                  emailReceived: item.emailReceived ?? 0,
                  eventsScheduled: item.eventsScheduled ?? 0,
                  dmsSent: item.dmsSent ?? 0,
                  callsMade: item.callsMade ?? 0,
                };
              }
            }
          } else if (json && typeof json === "object") {
            const firstVal = Object.values(json)[0];
            if (firstVal && typeof firstVal === "object" && !Array.isArray(firstVal)) {
              // Map keyed by contactId: { "id1": { emailSent, ... }, ... }
              for (const [id, stats] of Object.entries(json)) {
                const s = stats as any;
                activitiesMap[id] = {
                  emailSent: s.emailSent ?? 0,
                  emailReceived: s.emailReceived ?? 0,
                  eventsScheduled: s.eventsScheduled ?? 0,
                  dmsSent: s.dmsSent ?? 0,
                };
              }
            } else if (pykIds.length === 1) {
              // Single contact flat response: { emailSent, ... }
              activitiesMap[pykIds[0]] = {
                emailSent: json.emailSent ?? 0,
                emailReceived: json.emailReceived ?? 0,
                eventsScheduled: json.eventsScheduled ?? 0,
                dmsSent: json.dmsSent ?? 0,
                callsMade: json.callsMade ?? 0,
              };
            }
          }

          setContactActivities({ data: activitiesMap, loading: false, error: null });

          try {
            await saveDealSectionCache(currentDealId, "contact_activities", activitiesMap);
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentDealId)) {
            setContactActivities((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load contact activities",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // ===== Orchestrate fetches =====

      // Phase A: deal_details + deal_activities (only need dealId)
      const dealDetailsPromise = fetchDealDetailsAsync();
      fetchDealActivitiesAsync();

      // Phase B: domain-dependent fetches
      // Use cached deal if available, otherwise wait for API
      const dealForDomains = cachedDeal;
      const cachedDomains = dealForDomains ? extractDomains(dealForDomains) : [];

      // Helper to fire all 5 domain-dependent APIs for a given deal
      const fireDomainDependentFetches = (deal: Deal) => {
        fetchDealEventsAsync(deal);
        fetchUpcomingEventsAsync(deal);
        const pykPromise = fetchPeopleYouKnowAsync(deal);
        fetchPeopleYouShouldKnowAsync(deal);
        fetchSuggestedPeopleFromOrgAsync(deal);

        pykPromise.then((pyk) => {
          if (!isStale(currentDealId)) {
            fetchContactActivitiesAsync(deal, pyk);
          }
        }).catch((err) => {
          console.error("Error in contact activities chain:", err);
          trackCompletion(hadCache);
        });
      };

      if (dealForDomains && cachedDomains.length > 0) {
        // We have a deal with known domains — start domain fetches immediately
        fireDomainDependentFetches(dealForDomains);

        // When fresh deal arrives, check if domains changed and re-fire if needed (FR-004)
        dealDetailsPromise.then((freshDeal) => {
          if (!freshDeal || isStale(currentDealId)) return;
          const freshDomains = extractDomains(freshDeal);
          if (domainsChanged(cachedDomains, freshDomains) && freshDomains.length > 0) {
            // Domains changed — re-fire with fresh domains; results replace stale-domain data
            fireDomainDependentFetches(freshDeal);
          }
        }).catch(() => {
          // deal_details failed — domain-dependent APIs already fired with cached domains (FR-003)
        });
      } else {
        // No deal or no domains yet — wait for fresh deal_details to get domains
        // This prevents flashing "no data" messages when initialDeal lacks domain info
        dealDetailsPromise.then((freshDeal) => {
          if (!freshDeal || isStale(currentDealId)) {
            // No deal available — mark domain-dependent sections as done
            setDealEvents({ data: [], loading: false, error: null });
            setUpcomingEvents({ data: [], loading: false, error: null });
            setPeopleYouKnow({ data: [], loading: false, error: null });
            setPeopleYouShouldKnow({ data: [], loading: false, error: null });
            setSuggestedPeopleFromOrg({ data: [], loading: false, error: null });
            setContactActivities({ data: {}, loading: false, error: null });
            // Count remaining as completed for toast tracking
            for (let i = 0; i < 6; i++) trackCompletion(hadCache);
            return;
          }

          fireDomainDependentFetches(freshDeal);
        }).catch((err) => {
          console.error("Error in Phase B deal details chain:", err);
          // Mark domain-dependent sections as done on error
          if (!isStale(currentDealId)) {
            setDealEvents({ data: [], loading: false, error: null });
            setPeopleYouKnow({ data: [], loading: false, error: null });
            setPeopleYouShouldKnow({ data: [], loading: false, error: null });
            setSuggestedPeopleFromOrg({ data: [], loading: false, error: null });
            setContactActivities({ data: {}, loading: false, error: null });
          }
          for (let i = 0; i < 5; i++) trackCompletion(hadCache);
        });
      }
    };

    run();

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId]);

  const loadMoreEvents = useCallback(() => {
    if (!dealId || loadingMoreEventsRef.current || !eventsHasMore || !eventsDomainRef.current) return;
    const nextPage = eventsPageRef.current + 1;
    loadingMoreEventsRef.current = true;
    setIsLoadingMoreEvents(true);
    const authToken = localStorage.getItem("authToken") || "";
    const params = new URLSearchParams({
      dealId,
      domain: eventsDomainRef.current,
      eventTimeframe: "Past",
      page: String(nextPage),
      pageSize: "20",
    });
    fetch(`${API_BASE_URL}/117FED7D?${params}`, { headers: { authToken } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        eventsPageRef.current = nextPage;
        const more: DealEvent[] = (data.items || data.data || []).map(mapToDealEvent);
        setDealEvents((prev) => ({ ...prev, data: [...(prev.data || []), ...more] }));
        setEventsHasMore(!!data.hasMore);
      })
      .catch(() => {})
      .finally(() => {
        loadingMoreEventsRef.current = false;
        setIsLoadingMoreEvents(false);
      });
  }, [dealId, eventsHasMore]);

  const loadMoreUpcomingEvents = useCallback(() => {
    if (!dealId || loadingMoreUpcomingRef.current || !upcomingHasMore || !eventsDomainRef.current) return;
    const nextPage = upcomingPageRef.current + 1;
    loadingMoreUpcomingRef.current = true;
    setIsLoadingMoreUpcoming(true);
    const authToken = localStorage.getItem("authToken") || "";
    const params = new URLSearchParams({
      dealId,
      domain: eventsDomainRef.current,
      eventTimeframe: "Future",
      page: String(nextPage),
      pageSize: "20",
    });
    fetch(`${API_BASE_URL}/117FED7D?${params}`, { headers: { authToken } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        upcomingPageRef.current = nextPage;
        const more: DealEvent[] = (data.items || data.data || []).map(mapToDealEvent);
        setUpcomingEvents((prev) => ({ ...prev, data: [...(prev.data || []), ...more] }));
        setUpcomingHasMore(!!data.hasMore);
      })
      .catch(() => {})
      .finally(() => {
        loadingMoreUpcomingRef.current = false;
        setIsLoadingMoreUpcoming(false);
      });
  }, [dealId, upcomingHasMore]);

  return {
    dealDetails,
    activities,
    dealEvents,
    dealEventsCount,
    eventsHasMore,
    isLoadingMoreEvents,
    loadMoreEvents,
    upcomingEvents,
    upcomingEventsCount,
    upcomingHasMore,
    isLoadingMoreUpcoming,
    loadMoreUpcomingEvents,
    peopleYouKnow,
    peopleYouShouldKnow,
    suggestedPeopleFromOrg,
    contactActivities,
    isCachedVisit,
    refreshDealSection,
  };
}
