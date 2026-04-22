import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { MeetingModel, PostMeetingMediaStatus } from "@/types/index";
import {
  getAllMeetingSectionCaches,
  saveMeetingSectionCache,
  MeetingCacheSectionType,
} from "@/utils/indexedDB";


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
}

interface MeetingDealAssociationResponse {
  hasDeal: boolean;
  hasMultipleDeals: boolean;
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

interface NextSteps {
  [key: string]: string;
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

// Extended API response shape that includes new post-meeting fields (backend may not yet return them)
interface ExtendedMeetingSummaryApiResponse extends MeetingSummaryResponse {
  meetingStatus?: "in_progress" | "completed";
  transcriptStatus?: string;
  transcriptUrl?: string;
  transcriptEta?: string;
  canAccessTranscript?: boolean;
  recordingEnabled?: boolean;
  recordingStatus?: string;
  recordingSignedUrl?: string;
  recordingEta?: string;
  canAccessRecording?: boolean;
}

export interface PostMeetingSummaryResponse {
  meetingStatus: "in_progress" | "completed";
  transcriptStatus: PostMeetingMediaStatus;
  transcriptUrl?: string;
  transcriptEta?: string;
  canAccessTranscript: boolean;
  recordingEnabled: boolean;
  recordingStatus?: PostMeetingMediaStatus;
  recordingSignedUrl?: string;
  recordingEta?: string;
  canAccessRecording: boolean;
  summaryData?: MeetingSummaryData;
  isAccessDenied?: boolean;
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
  selectedDealId: string | null;
  companies: SectionState<CompanyModel[]>;
  pastMeetings: SectionState<PastMeetingEvent[]>;
  pastPlaybooks: SectionState<PastPlaybook[]>;
  isCachedVisit: boolean;
  refreshMeetingSection: (
    sectionType: MeetingCacheSectionType,
    data: unknown
  ) => Promise<void>;
  postMeetingSummary: SectionState<PostMeetingSummaryResponse>;
  refetchSummary: () => void;
}

// ===== Helpers =====

const hasMeaningfulMeetingSummary = (data: MeetingSummaryData | null): boolean => {
  if (!data) return false;

  const hasNonEmptyString = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  const hasNonEmptyArray = (v: unknown) => Array.isArray(v) && v.length > 0;
  const hasNonEmptyObject = (v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v) && Object.keys(v as Record<string, unknown>).length > 0;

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
    hasNonEmptyObject(data.next_steps) ||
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
    next_steps: summaryData.next_steps || {},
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
  const [postMeetingSummaryState, setPostMeetingSummaryState] = useState<SectionState<PostMeetingSummaryResponse>>({
    data: null,
    loading: true,
    error: null,
  });
  const [summaryRefetchKey, setSummaryRefetchKey] = useState(0);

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
    setPostMeetingSummaryState({ data: null, loading: true, error: null });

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
          if (deals.length === 1) {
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
                };
              }) || [],
              eventid: eventData.eventid,
              location: eventData.location || undefined,
              onlineMeetingLink: eventData.onlinemeetinglink || undefined,
              notes: eventData.notes || undefined,
              companies: data.companies || [],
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
        } catch (err: any) {
          if (err?.name === "AbortError") return null;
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

          // Handle 403 — non-attendee access denied (FR-016)
          if (response.status === 403) {
            if (!isStale(currentMeetingId)) {
              setPostMeetingSummaryState({
                data: {
                  meetingStatus: "completed",
                  isAccessDenied: true,
                  transcriptStatus: "unavailable",
                  canAccessTranscript: false,
                  recordingEnabled: false,
                  canAccessRecording: false,
                },
                loading: false,
                error: null,
              });
              setMeetingSummary({ data: null, loading: false, error: null });
            }
            trackCompletion(hadCache);
            return;
          }

          if (!response.ok) {
            throw new Error(`Failed to fetch meeting summary: ${response.status}`);
          }

          const summaryData: ExtendedMeetingSummaryApiResponse = await response.json();
          if (isStale(currentMeetingId)) return;

          // Extract post-meeting summary fields (new fields added by backend — gracefully absent before backend ships)
          if (summaryData.meetingStatus !== undefined) {
            const rawSummaryData = summaryData.success && summaryData.data
              ? processMeetingSummary(summaryData.data)
              : undefined;
            const meaningfulSummaryData = rawSummaryData && hasMeaningfulMeetingSummary(rawSummaryData)
              ? rawSummaryData
              : undefined;

            setPostMeetingSummaryState({
              data: {
                meetingStatus: summaryData.meetingStatus,
                transcriptStatus: (summaryData.transcriptStatus as PostMeetingMediaStatus) ?? "unavailable",
                transcriptUrl: summaryData.transcriptUrl,
                transcriptEta: summaryData.transcriptEta,
                canAccessTranscript: summaryData.canAccessTranscript ?? false,
                recordingEnabled: summaryData.recordingEnabled ?? false,
                recordingStatus: summaryData.recordingStatus as PostMeetingMediaStatus | undefined,
                recordingSignedUrl: summaryData.recordingSignedUrl,
                recordingEta: summaryData.recordingEta,
                canAccessRecording: summaryData.canAccessRecording ?? false,
                summaryData: meaningfulSummaryData,
              },
              loading: false,
              error: null,
            });
          } else {
            // Backend has not yet shipped post-meeting fields — keep postMeetingSummary null
            setPostMeetingSummaryState({ data: null, loading: false, error: null });
          }

          // Existing meeting summary logic (unchanged — feeds the current MeetingDetail view)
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
        } catch (err: any) {
          if (err?.name === "AbortError") return;
          if (!isStale(currentMeetingId)) {
            setMeetingSummary((prev) => ({
              data: prev.data,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load meeting summary",
            }));
            setPostMeetingSummaryState({
              data: null,
              loading: false,
              error: err instanceof Error ? err.message : "Failed to load meeting summary",
            });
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
          const dealsRaw: unknown[] = Array.isArray(raw?.deals)
            ? raw.deals
            : Array.isArray(raw?.Deals)
              ? raw.Deals
              : [];

          const deals: MeetingDealInfo[] = dealsRaw.map((d) => {
            const deal = d as Record<string, unknown>;
            return {
              id: (deal.id as string) || (deal.Id as string),
              name: (deal.name as string) || (deal.Name as string),
              crmDealId: (deal.crmDealId as string) || (deal.CrmDealId as string),
            };
          });

          setMeetingDeals({ data: deals, loading: false, error: null });

          if (hasDeal && deals.length > 0) {
            if (hasMultipleDeals) {
              setSelectedDealId(null);
            } else {
              setSelectedDealId(deals[0].id);
            }
          } else {
            setSelectedDealId(null);
          }

          try {
            await saveMeetingSectionCache(currentMeetingId, "meeting_deals", deals);
          } catch { /* non-critical */ }

          trackCompletion(hadCache);
        } catch (err: any) {
          if (err?.name === "AbortError") return;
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
        } catch (err: any) {
          if (err?.name === "AbortError") return;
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
        } catch (err: any) {
          if (err?.name === "AbortError") return;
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
  }, [meetingId, summaryRefetchKey]);

  const refetchSummary = useCallback(() => {
    setSummaryRefetchKey((k) => k + 1);
  }, []);

  return {
    meetingDetails,
    meetingSummary,
    meetingDeals,
    selectedDealId,
    companies: companiesState,
    pastMeetings,
    pastPlaybooks,
    isCachedVisit,
    refreshMeetingSection,
    postMeetingSummary: postMeetingSummaryState,
    refetchSummary,
  };
}
