import { useState, useEffect, useRef } from "react";
import type { MeetingMediaData, MeetingMediaStatus, MeetingSummaryData } from "@/types/index";
import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { useMediaDelivery } from "./useMediaDelivery";

interface MeetingSummaryResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingSummaryData;
}

interface MeetingMediaApiResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingMediaData;
}

export interface PostMeetingSummaryDataResult {
  transcriptStatus: MeetingMediaStatus;
  transcriptSrt: string | null;
  transcriptLoading: boolean;
  mediaData: MeetingMediaData | null;
  mediaLoading: boolean;
  summaryData: MeetingSummaryData | null;
  summaryStatus: MeetingMediaStatus;
  summaryLoading: boolean;
}

export function usePostMeetingSummaryData(meetingId: string | undefined): PostMeetingSummaryDataResult {
  const [transcriptStatus, setTranscriptStatus] = useState<MeetingMediaStatus>("processing");
  const [transcriptSrt, setTranscriptSrt] = useState<string | null>(null);
  const [transcriptLoading, setTranscriptLoading] = useState(true);

  const [mediaData, setMediaData] = useState<MeetingMediaData | null>(null);
  const [mediaLoading, setMediaLoading] = useState(true);

  const [summaryData, setSummaryData] = useState<MeetingSummaryData | null>(null);
  const [summaryStatus, setSummaryStatus] = useState<MeetingMediaStatus>("processing");
  const [summaryLoading, setSummaryLoading] = useState(false);

  // SAL-708: bump to re-run the full fetch (after a "transcript" or "audio_upload" WS event).
  const [attempt, setAttempt] = useState(0);

  // Read transcriptStatus in WS effect handlers without adding it to deps (avoids re-fire loops).
  const transcriptStatusRef = useRef(transcriptStatus);
  transcriptStatusRef.current = transcriptStatus;

  useEffect(() => {
    if (!meetingId) return;
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;

    const controller = new AbortController();
    const { signal } = controller;

    setTranscriptStatus("processing");
    setTranscriptSrt(null);
    setTranscriptLoading(true);
    setMediaData(null);
    setMediaLoading(true);
    setSummaryData(null);
    setSummaryStatus("processing");
    setSummaryLoading(false);

    async function run() {
      // Step 1: Fetch transcript SRT and media URLs in parallel (independent of each other)
      const [transcriptRes, mediaRes] = await Promise.all([
        fetch(`${MEETINGS_DATA_API_BASE_URL}/api/v1/D2B84E17?callId=${meetingId}`, {
          method: "GET",
          headers: { accept: "application/json", authToken: authToken! },
          signal,
        }),
        fetch(`${MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID=${meetingId}`, {
          method: "GET",
          headers: { accept: "application/json", authToken: authToken! },
          signal,
        }),
      ]);

      // Process media URLs
      if (mediaRes.ok) {
        const mediaJson: MeetingMediaApiResponse = await mediaRes.json();
        setMediaData(mediaJson.success && mediaJson.data ? mediaJson.data : null);
      }
      setMediaLoading(false);

      // Process transcript
      // SAL-708: 202 = transcript still generating — wait for the "transcript" WS
      // event (handled below) before re-fetching. Stay in "processing".
      if (transcriptRes.status === 202) {
        setTranscriptStatus("processing");
        setTranscriptLoading(false);
        return;
      }
      if (!transcriptRes.ok) {
        setTranscriptStatus("unavailable");
        setTranscriptLoading(false);
        return;
      }

      const transcriptJson = await transcriptRes.json();
      const srtData: string | undefined = transcriptJson?.data?.srt;
      const hasSrt = typeof srtData === "string" && srtData.trim().length > 0;

      setTranscriptStatus(hasSrt ? "ready" : "processing");
      setTranscriptSrt(hasSrt ? srtData! : null);
      setTranscriptLoading(false);

      // Step 2: Call summary API only if transcript has data
      if (!hasSrt) return;

      setSummaryLoading(true);
      const summaryRes = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken!,
            "Content-Type": "application/json",
          },
          signal,
        }
      );

      if (!summaryRes.ok) {
        setSummaryStatus("unavailable");
        setSummaryLoading(false);
        return;
      }

      const summaryJson: MeetingSummaryResponse = await summaryRes.json();
      if (summaryJson.success && summaryJson.data) {
        setSummaryData(summaryJson.data);
        setSummaryStatus("ready");
      } else {
        setSummaryStatus("processing");
      }
      setSummaryLoading(false);
    }

    run().catch(() => {
      // AbortError or network failure — silently ignore (component unmounted or meetingId changed)
      setTranscriptLoading(false);
      setMediaLoading(false);
      setSummaryLoading(false);
    });

    return () => controller.abort();
  }, [meetingId, attempt]);

  // SAL-708: transcript WS push — subscribe from mount so the signal isn't missed in
  // the race between audio_upload completing and the 202 response setting up a gated
  // subscription. Guard via transcriptStatusRef so the 60s timeout never overwrites
  // a transcript that was already loaded successfully via REST.
  const { deliveryState: transcriptDelivery } = useMediaDelivery(meetingId, "transcript");
  useEffect(() => {
    if (transcriptDelivery === "ready" && transcriptStatusRef.current === "processing") {
      console.debug(`[SAL-708][usePostMeetingSummaryData] transcript WS ready — re-fetching meetingId=${meetingId}`);
      setAttempt((n) => n + 1);
    } else if (transcriptDelivery === "error" && transcriptStatusRef.current === "processing") {
      console.debug(`[SAL-708][usePostMeetingSummaryData] transcript WS error — marking unavailable meetingId=${meetingId}`);
      setTranscriptStatus("unavailable");
      setTranscriptLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcriptDelivery]);

  // SAL-708: audio_upload (recording uploaded) → re-fetch transcript + media + summary.
  const { deliveryState: audioUploadDelivery } = useMediaDelivery(meetingId, "audio_upload");
  useEffect(() => {
    if (audioUploadDelivery === "ready") {
      console.debug(`[SAL-708][usePostMeetingSummaryData] audio_upload WS ready — triggering full re-fetch meetingId=${meetingId}`);
      setAttempt((n) => n + 1);
    }
  }, [audioUploadDelivery]);

  return {
    transcriptStatus,
    transcriptSrt,
    transcriptLoading,
    mediaData,
    mediaLoading,
    summaryData,
    summaryStatus,
    summaryLoading,
  };
}
