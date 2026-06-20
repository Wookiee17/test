import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { MeetingModel } from "@/types/index";
import {
  getAllMeetingSectionCaches,
  saveMeetingSectionCache,
  MeetingCacheSectionType,
} from "@/utils/indexedDB";
import { resolveSelectedDealId } from "@/components/meetings/utils/dealCardUtils";
import { hasReadyTranscript } from "@/services/transcriptService";


// ===== Types =====

export interface CompanyModel {
  id: string;
  name: string;
  domain?: string;
  linkedin?: string;
  hasDeal?: boolean;
  isDealSyncedToCrm?: boolean;
}

export interface PastMeetingEvent {
  id: string;
  eventid: string;
  start: string;
  end: string;
  subject: string;
  location: string | null;
  eventAttendees: {
    id: string;
    name: string | null;
    email: string;
    profileimage: string | null;
    linkedinurl?: string;
    contactid?: string;
  }[];
}

export interface PastPlaybook {
  eventId: string;
  playbookId: string;
  eventDate: string;
  playbookName: string;
  eventName: string;
}

export interface MeetingDealInfo {
  id: string;
  name?: string | null;
  crmDealId?: string | null;
  crmRedirectUrl?: string | null;
  providerId?: string | null;
  amount?: number | string | null;
  stage?: string | null;
  pipeline?: string | null;
  isWon?: boolean | string | null;
  closedDate?: string | null;
  createDate?: string | null;
  startDate?: string | null;
  ownerId?: string | null;
  ownerUserId?: string | null;
  ownerName?: string | null;
  companyId?: string | null;
  companyDomain?: string | null;
  crmContactId?: string | null;
  crmCompanyId?: string | null;
  dealType?: string | null;
  description?: string | null;
  source?: string | null;
}

interface MeetingDealAssociationResponse {
  hasDeal: boolean;
  hasMultipleDeals: boolean;
  defaultDealId?: string | null;
  dealCrmIds: string[];
  deals: MeetingDealInfo[];
}

// Meeting Summary interfaces
interface MeetingPurpose {
  objective: string;
  type: string;
}

interface PainPointsAndOutcomes {
  pain_points: string[];
  desired_outcomes: string[];
}

interface TimelineAndUrgency {
  timeline: string;
  urgency: string;
}

interface AttendeeInitialReaction {
  liked_most: string[];
  concerns: string[];
}

interface NextStepAction {
  description: string;
  due_date: string | null;
}

interface NextSteps {
  my_actions: NextStepAction[];
  customer_actions: NextStepAction[];
  unknown_actions: NextStepAction[];
}

interface Stakeholder {
  name: string;
  role: string;
  organization?: string;
}

interface ActionItem {
  task: string;
  sentence: string;
}

interface SmallTalk {
  topic: string;
  question: string;
  answer: string;
  sentiment: string;
}

interface SentimentAnalysis {
  sentiment: string;
  emotion_level: string;
  details: string;
}

interface CompetitorTalk {
  competitor_id: string;
  competitor_name: string;
  summary: string;
  talk: string;
}

export interface MeetingSummaryData {
  meeting_purpose: MeetingPurpose;
  key_takeaways: string[];
  topics_discussed: string[];
  pain_points_and_outcomes: PainPointsAndOutcomes;
  timeline_and_urgency: TimelineAndUrgency;
  meeting_demo_highlights: string[];
  attendee_initial_reaction: AttendeeInitialReaction;
  feedback: string[];
  next_steps: NextSteps;
  stakeholders: Stakeholder[];
  action_item: ActionItem[];
  small_talk: SmallTalk[];
  sentiment_analysis: SentimentAnalysis;
  overview: string;
  unanswered_questions: string[];
  competitor_talks?: CompetitorTalk[];
  stakeholder_analysis?: string;
}

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
}

export interface ExtendedMeetingModel extends MeetingModel {
  companies?: CompanyModel[];
}

interface PlaybookAnalysisItem {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  sentiment: string;
  playbookName?: string;
}

interface PlaybookAnalysisResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: PlaybookAnalysisItem[];
}

interface SectionState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface UseMeetingCacheReturn {
  meetingDetails: SectionState<ExtendedMeetingModel>;
  meetingSummary: SectionState<MeetingSummaryData>;
  meetingDeals: SectionState<MeetingDealInfo[]>;
  meetingDealsHasMultiple: boolean;
  meetingDealsDefaultId: string | null;
  selectedDealId: string | null;
  setSelectedDealId: (id: string | null) => void;
  companies: SectionState<CompanyModel[]>;
  pastMeetings: SectionState<PastMeetingEvent[]>;
  pastPlaybooks: SectionState<PastPlaybook[]>;
  isCachedVisit: boolean;
  refreshMeetingSection: (
    sectionType: MeetingCacheSectionType,
    data: unknown
  ) => Promise<void>;
  refreshSummary: () => Promise<void>;
  // SAL-435 — bump to re-run the full meeting-details + summary + deals fetch
  // sequence (e.g. after adding an Other Attendee). Cheaper than rewiring each
  // fetch into its own external callback.
  refreshAll: () => void;
  setSummaryData: (data: MeetingSummaryData) => void;
}

// ===== Helpers =====

const hasMeaningfulMeetingSummary = (data: MeetingSummaryData | null): boolean => {
  if (!data) return false;

  const hasNonEmptyString = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  const hasNonEmptyArray = (v: unknown) => Array.isArray(v) && v.length > 0;

  return (
    hasNonEmptyString(data.overview) ||
    hasNonEmptyString(data.meeting_purpose?.objective) ||
    hasNonEmptyString(data.meeting_purpose?.type) ||
    hasNonEmptyArray(data.key_takeaways) ||
    hasNonEmptyArray(data.topics_discussed) ||
    hasNonEmptyArray(data.pain_points_and_outcomes?.pain_points) ||
    hasNonEmptyArray(data.pain_points_and_outcomes?.desired_outcomes) ||
    hasNonEmptyString(data.timeline_and_urgency?.timeline) ||
    hasNonEmptyString(data.timeline_and_urgency?.urgency) ||
    hasNonEmptyArray(data.meeting_demo_highlights) ||
    hasNonEmptyArray(data.attendee_initial_reaction?.liked_most) ||
    hasNonEmptyArray(data.attendee_initial_reaction?.concerns) ||
    hasNonEmptyArray(data.feedback) ||
    hasNonEmptyArray(data.next_steps?.my_actions) ||
    hasNonEmptyArray(data.next_steps?.customer_actions) ||
    hasNonEmptyArray(data.next_steps?.unknown_actions) ||
    hasNonEmptyArray(data.stakeholders) ||
    hasNonEmptyArray(data.action_item) ||
    hasNonEmptyArray(data.small_talk) ||
    hasNonEmptyString(data.sentiment_analysis?.details) ||
    hasNonEmptyArray(data.unanswered_questions)
  );
};

function processMeetingSummary(summaryData: MeetingSummaryData): MeetingSummaryData {
  return {
    ...summaryData,
    meeting_purpose: summaryData.meeting_purpose || { objective: "", type: "" },
    key_takeaways: summaryData.key_takeaways || [],
    topics_discussed: summaryData.topics_discussed || [],
    pain_points_and_outcomes: summaryData.pain_points_and_outcomes || {
      pain_points: [],
      desired_outcomes: [],
    },
    timeline_and_urgency: summaryData.timeline_and_urgency || {
      timeline: "",
      urgency: "",
    },
    meeting_demo_highlights: summaryData.meeting_demo_highlights || [],
    attendee_initial_reaction: summaryData.attendee_initial_reaction || {
      liked_most: [],
      concerns: [],
    },
    feedback: summaryData.feedback || [],
    next_steps: summaryData.next_steps || { my_actions: [], customer_actions: [], unknown_actions: [] },
    stakeholders: summaryData.stakeholders || [],
    action_item: summaryData.action_item || [],
    small_talk: summaryData.small_talk || [],
    sentiment_analysis: summaryData.sentiment_analysis || {
      sentiment: "neutral",
      emotion_level: "0",
      details: "",
    },
    overview: summaryData.overview || "",
    unanswered_questions: summaryData.unanswered_questions || [],
  };
}

// ===== Hook =====

export function useMeetingCache(
  meetingId: string | undefined,
  selectedMeeting?: ExtendedMeetingModel | null
): UseMeetingCacheReturn {
  // SAL-435 — incrementing nonce that callers bump via refreshAll() to force
  // a complete re-fetch of details + summary + deals.
  const [refreshNonce, setRefreshNonce] = useState(0);
  const refreshAll = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  // Per-section state
  const [meetingDetails, setMeetingDetails] = useState<SectionState<ExtendedMeetingModel>>({
    data: selectedMeeting || null,
    loading: !selectedMeeting,
    error: null,
  });
  const [meetingSummary, setMeetingSummary] = useState<SectionState<MeetingSummaryData>>({
    data: null,
    loading: true,
    error: null,
  });
  const [meetingDeals, setMeetingDeals] = useState<SectionState<MeetingDealInfo[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [meetingDealsHasMultiple, setMeetingDealsHasMultiple] = useState(false);
  const [meetingDealsDefaultId, setMeetingDealsDefaultId] = useState<string | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [companiesState, setCompaniesState] = useState<SectionState<CompanyModel[]>>({
    data: selectedMeeting?.companies || null,
    loading: !selectedMeeting?.companies,
    error: null,
  });
  const [pastMeetings, setPastMeetings] = useState<SectionState<PastMeetingEvent[]>>({
    data: null,
    loading: true,
    error: null,
  });
  const [pastPlaybooks, setPastPlaybooks] = useState<SectionState<PastPlaybook[]>>({
    data: null,
    loading: true,
    error: null,
  });

  const [isCachedVisit, setIsCachedVisit] = useState(false);

  // Refs for stale/abort tracking
  const latestMeetingIdRef = useRef<string | undefined>(meetingId);
  const mountedRef = useRef(true);
  const completedCountRef = useRef(0);
  const totalFetchesRef = useRef(6); // 6 cacheable sections
  const toastShownRef = useRef(false);

  // Ref to track current companies data — avoids redundant setState causing child re-renders
  const companiesDataRef = useRef<CompanyModel[] | null>(selectedMeeting?.companies || null);

  // Helper: only update companies state if data actually changed (by ids)
  const setCompaniesIfChanged = useCallback(
    (newCompanies: CompanyModel[], loading: boolean) => {
      const prevIds = (companiesDataRef.current || []).map((c) => c.id).join(",");
      const newIds = newCompanies.map((c) => c.id).join(",");
      if (prevIds !== newIds) {
        companiesDataRef.current = newCompanies;
        setCompaniesState({ data: newCompanies, loading, error: null });
      } else if (loading !== undefined) {
        // Same data but loading state changed — update without new data reference
        setCompaniesState((prev) => {
          if (prev.loading === loading) return prev;
          return { ...prev, loading };
        });
      }
    },
    []
  );

  useEffect(() => {
    latestMeetingIdRef.current = meetingId;
  }, [meetingId]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isStale = useCallback(
    (forMeetingId: string | undefined) =>
      !mountedRef.current || forMeetingId !== latestMeetingIdRef.current,
    []
  );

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

  const refreshMeetingSection = useCallback(
    async (sectionType: MeetingCacheSectionType, data: unknown) => {
      if (!meetingId) return;
      try {
        await saveMeetingSectionCache(meetingId, sectionType, data);
      } catch {
        // Cache write failure is non-critical
      }
    },
    [meetingId]
  );

  // Re-fetches meeting summary from API endpoint 41CD5091 and updates state + cache.
  // Call this after an external save (e.g. PUT B2F94A3C) to reflect updated data.
  const refreshSummary = useCallback(async () => {
    if (!meetingId) return;
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;
    setMeetingSummary((prev) => ({ ...prev, loading: true }));
    // Gate on transcript readiness: don't POST 41CD5091 until the transcript
    // (D2B84E17) carries SRT content.
    const ready = await hasReadyTranscript(meetingId);
    if (!ready) {
      setMeetingSummary((prev) => ({ ...prev, loading: false }));
      return;
    }
    try {
      const response = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) throw new Error(`${response.status}`);
      const summaryData: MeetingSummaryResponse = await response.json();
      if (summaryData.success && summaryData.data) {
        const processedData = processMeetingSummary(summaryData.data);
        const meaningful = hasMeaningfulMeetingSummary(processedData) ? processedData : null;
        setMeetingSummary({ data: meaningful, loading: false, error: null });
        if (meaningful) {
          try {
            await saveMeetingSectionCache(meetingId, "meeting_summary", meaningful);
          } catch { /* non-critical */ }
        }
      } else {
        setMeetingSummary({ data: null, loading: false, error: null });
      }
    } catch {
      setMeetingSummary((prev) => ({ ...prev, loading: false }));
    }
  }, [meetingId]);

  // Directly updates meetingSummary state from provided data (e.g. PUT response body).
  // Also writes to cache so the next visit loads the fresh data.
  const setSummaryData = useCallback(
    (data: MeetingSummaryData) => {
      setMeetingSummary({ data, loading: false, error: null });
      if (meetingId) {
        saveMeetingSectionCache(meetingId, "meeting_summary", data).catch(() => {});
      }
    },
    [meetingId]
  );

  // ===== Main effect: cache read + background fetch =====
  useEffect(() => {
    if (!meetingId) return;

    const controller = new AbortController();
    const { signal } = controller;
    const currentMeetingId = meetingId;

    // Reset completion tracking
    completedCountRef.current = 0;
    toastShownRef.current = false;

    // Reset sections to loading — clear stale data so skeleton shows when switching meetings
    setMeetingDetails({
      data: selectedMeeting || null,
      loading: !selectedMeeting,
      error: null,
    });
    setMeetingSummary({ data: null, loading: true, error: null });
    setMeetingDeals({ data: null, loading: true, error: null });
    setSelectedDealId(null);
    // Preserve companies reference if selectedMeeting already provides them
    const initialCompanies = selectedMeeting?.companies || null;
    companiesDataRef.current = initialCompanies;
    setCompaniesState({
      data: initialCompanies,
      loading: !initialCompanies,
      error: null,
    });
    setPastMeetings({ data: null, loading: true, error: null });
    setPastPlaybooks({ data: null, loading: true, error: null });
    setIsCachedVisit(false);

    const run = async () => {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) return;

      // ===== Step 1: Read cache =====
      let cachedCompanies: CompanyModel[] | null = selectedMeeting?.companies || null;
      let hadCache = false;

      try {
        const cached = await getAllMeetingSectionCaches(currentMeetingId);
        if (isStale(currentMeetingId)) return;

        const hasAnyCachedSection = Object.keys(cached).length > 0;
        if (hasAnyCachedSection) {
          hadCache = true;
          setIsCachedVisit(true);
        }

        if (cached.meeting_details) {
          const d = cached.meeting_details as ExtendedMeetingModel;
          setMeetingDetails({ data: d, loading: false, error: null });
          if (d.companies && d.companies.length > 0) {
            cachedCompanies = d.companies;
          }
        }
        if (cached.meeting_summary) {
          setMeetingSummary({
            data: cached.meeting_summary as MeetingSummaryData,
            loading: false,
            error: null,
          });
        }
        if (cached.meeting_deals) {
          const deals = cached.meeting_deals as MeetingDealInfo[];
          setMeetingDeals({ data: deals, loading: false, error: null });
          const storedAssoc = currentMeetingId && typeof window !== "undefined"
            ? localStorage.getItem(`meetingDealAssociation_${currentMeetingId}`)
            : null;
          if (storedAssoc && deals.some((d) => d.id === storedAssoc)) {
            setSelectedDealId(storedAssoc);
          } else if (deals.length === 1) {
            setSelectedDealId(deals[0].id);
          }
        }
        if (cached.companies) {
          const companies = cached.companies as CompanyModel[];
          setCompaniesIfChanged(companies, false);
          cachedCompanies = companies;
        }
        if (cached.past_meetings) {
          setPastMeetings({
            data: cached.past_meetings as PastMeetingEvent[],
            loading: false,
            error: null,
          });
        }
        if (cached.past_playbooks) {
          setPastPlaybooks({
            data: cached.past_playbooks as PastPlaybook[],
            loading: false,
            error: null,
          });
        }
      } catch {
        // Cache read failed — proceed with API-only
      }

      if (isStale(currentMeetingId)) return;

      // ===== Step 2: Background fetch =====

      // --- Fetch meeting details ---
      const fetchMeetingDetailsAsync = async (): Promise<ExtendedMeetingModel | null> => {
        // If we already have selectedMeeting with matching ID, use it as base
        if (selectedMeeting && selectedMeeting.id === currentMeetingId) {
          const meeting = selectedMeeting;
          if (!isStale(currentMeetingId)) {
            setMeetingDetails({ data: meeting, loading: false, error: null });
            const companies = meeting.companies || [];
            if (companies.length > 0) {
              setCompaniesIfChanged(companies, false);
              try {
                await saveMeetingSectionCache(currentMeetingId, "companies", companies);
              } catch { /* non-critical */ }
            }
            try {
              await saveMeetingSectionCache(currentMeetingId, "meeting_details", meeting);
            } catch { /* non-critical */ }
          }
          trackCompletion(hadCache);
          return meeting;
        }

        try {
          const response = await fetch(
            `${API_BASE_URL}/B32B822F?id=${currentMeetingId}`,
            {
              method: "POST",
              headers: {
                authToken: authToken,
                "Content-Type": "application/json",
              },
              signal,
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch meeting: ${response.status}`);
          }

          const data = await response.json();
          if (isStale(currentMeetingId)) return null;

          if (data && data.eventData) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const eventData = data.eventData as Record<string, any>;

            const formatDateString = (dateStr: string | undefined | null) => {
              if (!dateStr) return new Date().toISOString();
              try {
                const date = new Date(dateStr);
                if (isNaN(date.getTime())) return new Date().toISOString();
                return date.toISOString();
              } catch {
                return new Date().toISOString();
              }
            };

            const rawAttendees =
              eventData.eventAttendees && eventData.eventAttendees.length > 0
                ? eventData.eventAttendees
                : eventData.attendees || [];

            const meeting: ExtendedMeetingModel = {
              id: eventData.id || currentMeetingId,
              subject: eventData.subject || "Untitled Meeting",
              description: (eventData.description as string | null) || "",
              starttime: formatDateString(eventData.start || eventData.starttime),
              endtime: formatDateString(eventData.end || eventData.endtime),
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              attendees: rawAttendees.map((a: any) => {
                const rawName = a.name || a.email?.split("@")[0] || "";
                const titleCaseName = rawName
                  .split(" ")
                  .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                  .join(" ");
                return {
                  attendeeId: a.id,
                  attendeeName: titleCaseName,
                  attendeeEmail: a.email,
                  attendeeRole: a.isorganizer ? "Organizer" : "Attendee",
                  contactId: a.contactid || undefined,
                  linkedinUrl: a.linkedinurl || undefined,
                  phone: a.phone || undefined,
                  designation: a.designation || undefined,
                  industry: a.industry || undefined,
                  otherAttendee: a.otherAttendee === true,
                };
              }) || [],
              eventid: eventData.eventid,
              location: eventData.location || undefined,
              onlineMeetingLink: eventData.onlinemeetinglink || undefined,
              // Top-level meetingLink takes precedence; falls back to the event's online link.
              meetingLink: data.meetingLink || eventData.onlinemeetinglink || undefined,
              notes: eventData.notes || undefined,
              companies: data.companies || [],
              isRecordingInProgress: data.isRecordingInProgress ?? false,
              isRecordingCompleted: data.isRecordingCompleted ?? false,
            };

            // Persist LinkedIn URLs
            meeting.attendees.forEach((attendee) => {
              if (attendee.contactId && attendee.linkedinUrl) {
                const key = `contactLinkedinOverride:${attendee.contactId}`;
                localStorage.setItem(key, attendee.linkedinUrl.trim());
              }
            });

            setMeetingDetails({ data: meeting, loading: false, error: null });

            const companies = data.companies || [];
            if (companies.length > 0) {
              setCompaniesIfChanged(companies, false);
              try {
                await saveMeetingSectionCache(currentMeetingId, "companies", companies);
              } catch { /* non-critical */ }
            }

            try {
              await saveMeetingSectionCache(currentMeetingId, "meeting_details", meeting);
            } catch { /* non-critical */ }

            trackCompletion(hadCache);
            return meeting;
          } else {
            // No event data
            const dummyMeeting: ExtendedMeetingModel = {
              id: currentMeetingId,
              subject: "Meeting Details",
              description: "Meeting details are not available.",
              starttime: new Date().toISOString(),
              endtime: new Date().toISOString(),
              attendees: [],
              eventid: "",
              companies: [],
            };
            setMeetingDetails({ data: dummyMeeting, loading: false, error: null });
            trackCompletion(hadCache);
            return dummyMeeting;
          }
        } catch (err: unknown) {
          if (err instanceof Error && err.name === "AbortError") return null;
          if (!isStale(currentMeetingId)) {
            setMeetingDetails((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load meeting details",
            }));
          }
          trackCompletion(hadCache);
          return null;
        }
      };

      // --- Fetch meeting summary ---
      const fetchMeetingSummaryAsync = async () => {
        try {
          const response = await fetch(
            `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${currentMeetingId}`,
            {
              method: "POST",
              headers: {
                accept: "application/json",
                authToken: authToken,
                "Content-Type": "application/json",
              },
              signal,
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch meeting summary: ${response.status}`);
          }

          const summaryData: MeetingSummaryResponse = await response.json();
          if (isStale(currentMeetingId)) return;

          if (summaryData.success && summaryData.data) {
            const processedData = processMeetingSummary(summaryData.data);
            const meaningful = hasMeaningfulMeetingSummary(processedData) ? processedData : null;
            setMeetingSummary({ data: meaningful, loading: false, error: null });

            if (meaningful) {
              try {
                await saveMeetingSectionCache(currentMeetingId, "meeting_summary", meaningful);
              } catch { /* non-critical */ }
            }
          } else {
            setMeetingSummary({ data: null, loading: false, error: null });
          }

          trackCompletion(hadCache);
        } catch (err: unknown) {
          if (err instanceof Error && err.name === "AbortError") return;
          if (!isStale(currentMeetingId)) {
            setMeetingSummary((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load meeting summary",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch meeting deals ---
      const fetchMeetingDealsAsync = async () => {
        try {
          const response = await fetch(
            `${API_BASE_URL}/9F4D1C23?meetingId=${encodeURIComponent(currentMeetingId)}`,
            {
              method: "GET",
              headers: {
                authToken: authToken,
                "Content-Type": "application/json",
              },
              signal,
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch meeting deals: ${response.status}`);
          }

          const raw = await response.json();
          if (isStale(currentMeetingId)) return;

          const hasDeal: boolean = raw?.hasDeal ?? raw?.HasDeal ?? false;
          const hasMultipleDeals: boolean = raw?.hasMultipleDeals ?? raw?.HasMultipleDeals ?? false;
          const defaultDealId: string | null =
            (raw?.defaultDealId as string | null | undefined)
            ?? (raw?.DefaultDealId as string | null | undefined)
            ?? null;
          const dealsRaw: unknown[] = Array.isArray(raw?.deals)
            ? raw.deals
            : Array.isArray(raw?.Deals)
              ? raw.Deals
              : [];

          const deals: MeetingDealInfo[] = dealsRaw.map((d) => {
            const deal = d as Record<string, unknown>;
            const pick = <T,>(...keys: string[]): T | null => {
              for (const k of keys) {
                const v = deal[k];
                if (v !== undefined && v !== null && v !== "") return v as T;
              }
              return null;
            };
            return {
              id: (deal.id as string) || (deal.Id as string),
              name: pick<string>("name", "Name"),
              crmDealId: pick<string>("crmDealId", "CrmDealId"),
              crmRedirectUrl: pick<string>("crmRedirectUrl", "CrmRedirectUrl"),
              amount: pick<number | string>("amount", "Amount"),
              stage: pick<string>("stage", "Stage"),
              pipeline: pick<string>("pipeline", "Pipeline"),
              isWon: pick<boolean | string>("isWon", "IsWon"),
              closedDate: pick<string>("closedDate", "ClosedDate"),
              createDate: pick<string>("createDate", "CreateDate"),
              startDate: pick<string>("startDate", "StartDate"),
              ownerId: pick<string>("ownerId", "OwnerId"),
              ownerUserId: pick<string>("ownerUserId", "OwnerUserId"),
              ownerName: pick<string>("ownerName", "OwnerName"),
              companyId: pick<string>("companyId", "CompanyId"),
              companyDomain: pick<string>("companyDomain", "CompanyDomain"),
              crmContactId: pick<string>("crmContactId", "CrmContactId"),
              crmCompanyId: pick<string>("crmCompanyId", "CrmCompanyId"),
              dealType: pick<string>("dealType", "DealType"),
              description: pick<string>("description", "Description"),
              source: pick<string>("source", "Source"),
            };
          });

          setMeetingDeals({ data: deals, loading: false, error: null });
          setMeetingDealsHasMultiple(hasMultipleDeals);
          // Only stash defaultDealId if it actually points to a known deal.
          const resolvedDefault =
            defaultDealId && deals.some((d) => d.id === defaultDealId) ? defaultDealId : null;
          setMeetingDealsDefaultId(resolvedDefault);

          const storedAssoc = typeof window !== "undefined"
            ? localStorage.getItem(`meetingDealAssociation_${currentMeetingId}`)
            : null;
          setSelectedDealId(
            resolveSelectedDealId({
              hasDeal,
              hasMultipleDeals,
              defaultDealId: resolvedDefault,
              dealIds: deals.map((d) => d.id),
              storedAssoc,
            })
          );

          try {
            await saveMeetingSectionCache(currentMeetingId, "meeting_deals", deals);
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: unknown) {
          if (err instanceof Error && err.name === "AbortError") return;
          if (!isStale(currentMeetingId)) {
            setMeetingDeals((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load meeting deals",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch past meetings (from company domains via E31A81AF) ---
      const fetchPastMeetingsAsync = async (domains: string[]) => {
        try {
          const response = await fetch(`${API_BASE_URL}/E31A81AF`, {
            method: "POST",
            headers: {
              authToken: authToken,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ Domains: domains }),
            signal,
          });

          if (!response.ok) {
            throw new Error("Failed to fetch past meetings data");
          }

          const data = await response.json();
          if (isStale(currentMeetingId)) return;

          if (Array.isArray(data)) {
            setPastMeetings({ data, loading: false, error: null });
            try {
              await saveMeetingSectionCache(currentMeetingId, "past_meetings", data);
            } catch { /* non-critical */ }
          } else {
            setPastMeetings({ data: [], loading: false, error: null });
          }

          trackCompletion(hadCache);
        } catch (err: unknown) {
          if (err instanceof Error && err.name === "AbortError") return;
          if (!isStale(currentMeetingId)) {
            setPastMeetings((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load past meetings",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // --- Fetch past playbooks (from 245A97D9) ---
      const fetchPastPlaybooksAsync = async (domains: string[]) => {
        try {
          const response = await fetch(`${API_BASE_URL}/245A97D9`, {
            method: "POST",
            headers: {
              authToken: authToken,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ Domains: domains }),
            signal,
          });

          if (!response.ok) {
            throw new Error("Failed to fetch past playbooks");
          }

          const eventsData: PastPlaybook[] = await response.json();
          if (isStale(currentMeetingId)) return;

          if (Array.isArray(eventsData) && eventsData.length > 0) {
            setPastPlaybooks({ data: eventsData, loading: false, error: null });
            try {
              await saveMeetingSectionCache(currentMeetingId, "past_playbooks", eventsData);
            } catch { /* non-critical */ }
          } else {
            setPastPlaybooks({ data: [], loading: false, error: null });
          }

          trackCompletion(hadCache);
        } catch (err: unknown) {
          if (err instanceof Error && err.name === "AbortError") return;
          if (!isStale(currentMeetingId)) {
            setPastPlaybooks((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load past playbooks",
            }));
          }
          trackCompletion(hadCache);
        }
      };

      // ===== Orchestrate fetches =====

      // Phase A: parallel fetches that only need meetingId
      const detailsPromise = fetchMeetingDetailsAsync();
      fetchMeetingSummaryAsync();
      fetchMeetingDealsAsync();

      // Phase B: domain-dependent fetches
      // If we have companies (from selectedMeeting, cache, or initial details), use them
      const companiesForDomains = cachedCompanies || selectedMeeting?.companies;

      if (companiesForDomains && companiesForDomains.length > 0) {
        const domains = companiesForDomains
          .filter((c) => c.domain)
          .map((c) => c.domain as string);

        if (domains.length > 0) {
          fetchPastMeetingsAsync(domains);
          fetchPastPlaybooksAsync(domains);
        } else {
          setPastMeetings({ data: [], loading: false, error: null });
          setPastPlaybooks({ data: [], loading: false, error: null });
          trackCompletion(hadCache);
          trackCompletion(hadCache);
        }
      } else {
        // No companies yet — wait for meeting details to get domains
        detailsPromise.then((freshMeeting) => {
          if (!freshMeeting || isStale(currentMeetingId)) {
            setPastMeetings({ data: [], loading: false, error: null });
            setPastPlaybooks({ data: [], loading: false, error: null });
            trackCompletion(hadCache);
            trackCompletion(hadCache);
            return;
          }

          const companies = freshMeeting.companies || [];
          const domains = companies
            .filter((c) => c.domain)
            .map((c) => c.domain as string);

          if (domains.length > 0) {
            fetchPastMeetingsAsync(domains);
            fetchPastPlaybooksAsync(domains);
          } else {
            setPastMeetings({ data: [], loading: false, error: null });
            setPastPlaybooks({ data: [], loading: false, error: null });
            trackCompletion(hadCache);
            trackCompletion(hadCache);
          }
        });
      }
    };

    run();

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId, refreshNonce]);

  return {
    meetingDetails,
    meetingSummary,
    meetingDeals,
    meetingDealsHasMultiple,
    meetingDealsDefaultId,
    selectedDealId,
    setSelectedDealId,
    companies: companiesState,
    pastMeetings,
    pastPlaybooks,
    isCachedVisit,
    refreshMeetingSection,
    refreshSummary,
    refreshAll,
    setSummaryData,
  };
}
