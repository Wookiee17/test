import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";

// GET /api/v1/D2B84E17?callId=... — true only when the response carries non-empty SRT content.
// Mirrors the readiness check in usePostMeetingSummaryData (data.srt non-empty). Never throws.
export async function hasReadyTranscript(callId: string, signal?: AbortSignal): Promise<boolean> {
  const authToken = localStorage.getItem("authToken");
  if (!authToken) return false;
  try {
    const res = await fetch(`${MEETINGS_DATA_API_BASE_URL}/api/v1/D2B84E17?callId=${callId}`, {
      method: "GET",
      headers: { accept: "application/json", authToken },
      signal,
    });
    if (!res.ok) return false;
    const json = await res.json();
    const srt: string | undefined = json?.data?.srt;
    return typeof srt === "string" && srt.trim().length > 0;
  } catch {
    return false; // abort or network error — treat as "not ready"
  }
}
