import { useQuery } from "@tanstack/react-query";
import { CORE_API_BASE_URL } from "@/lib/utils";
import type { PrepSummary, DealMeetingSynthesisResponse } from "@/types";

export interface DealMeetingSynthesisViewModel {
  data: PrepSummary | null;
  // data.source shape: confirmed as string[] of meeting IDs during T014 (see B2E4C812 contract).
  // Array → .length; finite number → as-is; otherwise → null (label omitted per FR-004).
  meetingCount: number | null;
  recordingInProgress: boolean;
  recordingCompleted: boolean;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
}

export function useDealMeetingSynthesis(dealId: string | undefined): DealMeetingSynthesisViewModel {
  const query = useQuery<DealMeetingSynthesisResponse, Error>({
    queryKey: ["dealMeetingSynthesis", dealId],
    queryFn: async ({ signal }) => {
      const r = await fetch(`${CORE_API_BASE_URL}/B2E4C812?deal_id=${dealId}`, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        signal,
      });
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }
      return r.json();
    },
    enabled: !!dealId,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const apiCount = query.data?.data?.meeting_count;
  const source = query.data?.data?.source;
  let meetingCount: number | null = null;
  if (typeof apiCount === "number" && isFinite(apiCount)) {
    meetingCount = apiCount;
  } else if (Array.isArray(source)) {
    meetingCount = source.length;
  } else if (typeof source === "number" && isFinite(source)) {
    meetingCount = source;
  }

  return {
    data: query.data?.data?.summary ?? null,
    meetingCount,
    recordingInProgress: query.data?.data?.recording_in_progress ?? false,
    recordingCompleted: query.data?.data?.recording_completed ?? false,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
  };
}
