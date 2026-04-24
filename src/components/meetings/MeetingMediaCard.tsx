import { useState, useEffect, useRef } from "react";
import SRTParser2 from "srt-parser-2";
import {
  ExternalLink,
  FileText,
  Loader2,
  Maximize2,
  User,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import type { MeetingMediaData } from "@/types/index";

interface MeetingMediaCardProps {
  meetingId: string | undefined;
}

interface MeetingMediaApiResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: MeetingMediaData;
}

interface SrtSegment {
  index: number;
  start: number;
  end: number;
  text: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Speaker colors — cycles for multiple speakers
const SPEAKER_COLORS = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-yellow-500",
];

function parseSpeaker(text: string): { role: "you" | "speaker"; name: string; displayText: string } {
  const youMatch = text.match(/^\[You\]\s*/i);
  if (youMatch) return { role: "you", name: "You", displayText: text.slice(youMatch[0].length) };

  const speakerMatch = text.match(/^\[Speaker\]\s*/i);
  if (speakerMatch) return { role: "speaker", name: "Speaker", displayText: text.slice(speakerMatch[0].length) };

  return { role: "speaker", name: "", displayText: text };
}

function SpeakerAvatar({ role, colorIndex }: { role: "you" | "speaker"; colorIndex: number }) {
  if (role === "you") {
    return (
      <span className="w-6 h-6 rounded-full bg-teams-icon-DEFAULT flex items-center justify-center shrink-0">
        <User className="w-3.5 h-3.5 text-white" />
      </span>
    );
  }
  const color = SPEAKER_COLORS[colorIndex % SPEAKER_COLORS.length];
  return (
    <span className={cn("w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-white text-[10px] font-bold", color)}>
      S
    </span>
  );
}

// ── Component ──────────────────────────────────────────────────────────────────

export function MeetingMediaCard({ meetingId }: MeetingMediaCardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeetingMediaData | null>(null);
  const [error, setError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Transcript state
  const [transcriptSegments, setTranscriptSegments] = useState<SrtSegment[]>([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [transcriptFetchError, setTranscriptFetchError] = useState<string | null>(null);

  // Media refs & current-time tracking
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const activeLineRef = useRef<HTMLButtonElement>(null);

  // ── Fetch media metadata ───────────────────────────────────────────────────
  useEffect(() => {
    if (!meetingId) { setLoading(false); return; }
    const authToken = localStorage.getItem("authToken");
    if (!authToken) { setLoading(false); return; }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `${MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID=${meetingId}`,
          { method: "GET", headers: { accept: "application/json", authToken } }
        );
        if (cancelled) return;
        if (!res.ok) { setData({ transcript: null, audio: null, recording: null }); return; }
        const json: MeetingMediaApiResponse = await res.json();
        if (cancelled) return;
        setData(json.success && json.data ? json.data : { transcript: null, audio: null, recording: null });
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [meetingId]);

  // ── Fetch + parse SRT transcript ───────────────────────────────────────────
  useEffect(() => {
    const url = data?.transcript?.url;
    if (!url || transcriptSegments.length > 0 || transcriptLoading) return;

    let cancelled = false;
    setTranscriptLoading(true);
    setTranscriptFetchError(null);

    (async () => {
      try {
        // In dev, route through the Vite CORS proxy; in prod, try direct
        const fetchUrl = import.meta.env.DEV
          ? `/api/cors-proxy?url=${encodeURIComponent(url)}`
          : url;
        const res = await fetch(fetchUrl);
        if (cancelled) return;
        if (!res.ok) {
          const msg = `HTTP ${res.status}`;
          console.error("[MeetingMediaCard] Transcript fetch failed:", msg, url);
          setTranscriptFetchError(msg);
          return;
        }
        const text = await res.text();
        if (cancelled) return;

        // Use srt-parser-2 — handles BOM, HTML tags, comma/dot decimal, CRLF
        const parser = new SRTParser2();
        const parsed = parser.fromSrt(text);

        if (!parsed || parsed.length === 0) {
          console.error("[MeetingMediaCard] SRT parsed 0 segments. First 200 chars:", text.slice(0, 200));
          setTranscriptFetchError("parse");
          return;
        }

        const segments: SrtSegment[] = parsed.map((seg) => ({
          index: parseInt(seg.id, 10) || 0,
          start: seg.startSeconds,
          end: seg.endSeconds,
          text: seg.text,
        }));

        setTranscriptSegments(segments);
      } catch (err) {
        if (!cancelled) {
          console.error("[MeetingMediaCard] Transcript fetch error:", err);
          setTranscriptFetchError("network");
        }
      } finally {
        if (!cancelled) setTranscriptLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [data?.transcript?.url]);

  // ── Auto-scroll active line ────────────────────────────────────────────────
  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentTime]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const transcriptItem = data?.transcript ?? null;
  const audioItem = data?.audio ?? null;
  const recordingItem = data?.recording ?? null;
  const hasAudio = audioItem?.status === "ready" && !!audioItem.url;
  const hasVideo = recordingItem?.status === "ready" && !!recordingItem.url;

  const activeIndex = transcriptSegments.findIndex(
    (seg) => currentTime >= seg.start && currentTime < seg.end
  );

  const handleTimeUpdate = () => {
    const t = videoRef.current?.currentTime ?? audioRef.current?.currentTime ?? 0;
    setCurrentTime(t);
  };

  const seekTo = (time: number) => {
    if (videoRef.current) videoRef.current.currentTime = time;
    if (audioRef.current) audioRef.current.currentTime = time;
  };

  const canOpenModal = hasVideo || hasAudio || !!transcriptItem?.url;
  const previewSegments = transcriptSegments.slice(0, 4);

  // ── Transcript error message ───────────────────────────────────────────────
  const transcriptErrorMsg =
    transcriptFetchError === "network"
      ? "Could not load transcript (CORS restriction). Use Download."
      : transcriptFetchError === "parse"
      ? "Transcript format not recognised. Use Download."
      : transcriptFetchError
      ? `Failed to load transcript (${transcriptFetchError}). Use Download.`
      : null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Card ──────────────────────────────────────────────────────────── */}
      <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Video className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h2 className="text-sm font-semibold flex-1">Recording & Transcript</h2>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />}
          {!loading && !error && canOpenModal && (
            <button
              onClick={() => setModalOpen(true)}
              className="p-1 rounded-md hover:bg-muted transition-colors"
              aria-label="Open recording"
            >
              <Maximize2 className="w-4 h-4 text-teams-icon-DEFAULT" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-4/5 rounded" />
            <Skeleton className="h-3 w-3/5 rounded" />
          </div>
        ) : error ? (
          <p className="text-xs text-muted-foreground">Recording data unavailable</p>
        ) : (
          <div className="space-y-3">
            {transcriptItem?.status === "ready" && transcriptItem.url && (
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-teams-icon-DEFAULT shrink-0" />
                <a
                  href={transcriptItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
                >
                  Download transcript <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
            {transcriptItem?.status === "processing" && (
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <ProcessingBadge />
              </div>
            )}
            {transcriptLoading && (
              <div className="space-y-1.5 mt-1">
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-4/5 rounded" />
                <Skeleton className="h-3 w-3/5 rounded" />
              </div>
            )}
            {!transcriptLoading && previewSegments.length > 0 && (
              <div className="space-y-1.5 mt-1">
                {previewSegments.map((seg) => {
                  const { role, displayText } = parseSpeaker(seg.text);
                  return (
                    <div key={seg.index} className="flex items-center gap-2">
                      <SpeakerAvatar role={role} colorIndex={0} />
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-1 flex-1">
                        <span className="text-teams-icon-DEFAULT font-mono mr-1.5">{formatTime(seg.start)}</span>
                        {displayText}
                      </p>
                    </div>
                  );
                })}
                {transcriptSegments.length > 4 && (
                  <button
                    onClick={() => setModalOpen(true)}
                    className="text-xs text-teams-icon-DEFAULT hover:underline mt-0.5"
                  >
                    + {transcriptSegments.length - 4} more lines…
                  </button>
                )}
              </div>
            )}
            {!transcriptLoading && transcriptSegments.length === 0 && !transcriptItem?.url && !hasAudio && !hasVideo && (
              <p className="text-xs text-muted-foreground">No recording available</p>
            )}
          </div>
        )}
      </div>

      {/* ── Modal ─────────────────────────────────────────────────────────── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
        >
          <div
            className="bg-background border border-input rounded-xl shadow-2xl flex flex-col overflow-hidden"
            style={{ width: "90vw", height: "90vh" }}
          >
            {/* Modal header */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-input shrink-0">
              <Video className="w-4 h-4 text-teams-icon-DEFAULT" />
              <span className="text-sm font-semibold flex-1">Recording & Transcript</span>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-md hover:bg-muted transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Modal body */}
            <div className="flex flex-1 min-h-0">
              {/* Left: full transcript */}
              <div className="flex flex-col w-[45%] shrink-0 border-r border-input min-h-0">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-input shrink-0">
                  <FileText className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-medium">Transcript</span>
                  {transcriptItem?.status === "ready" && transcriptItem.url && (
                    <a
                      href={transcriptItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
                    >
                      Download <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto">
                  {transcriptLoading ? (
                    <div className="flex items-center gap-2 p-4">
                      <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Loading transcript…</span>
                    </div>
                  ) : transcriptSegments.length > 0 ? (
                    transcriptSegments.map((seg, i) => {
                      const isActive = i === activeIndex;
                      const { role, displayText } = parseSpeaker(seg.text);
                      return (
                        <button
                          key={seg.index}
                          ref={isActive ? activeLineRef : undefined}
                          onClick={() => seekTo(seg.start)}
                          className={cn(
                            "w-full text-left px-4 py-2.5 flex gap-3 items-start transition-colors hover:bg-muted/60 border-l-2",
                            isActive
                              ? "bg-teams-icon-DEFAULT/10 border-teams-icon-DEFAULT"
                              : "border-transparent"
                          )}
                        >
                          <SpeakerAvatar role={role} colorIndex={0} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className={cn(
                                "text-[11px] font-semibold",
                                role === "you" ? "text-teams-icon-DEFAULT" : "text-violet-400"
                              )}>
                                {role === "you" ? "You" : "Speaker"}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-mono">
                                {formatTime(seg.start)}
                              </span>
                            </div>
                            <span className={cn(
                              "text-xs leading-relaxed",
                              isActive ? "text-foreground font-medium" : "text-muted-foreground"
                            )}>
                              {displayText}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  ) : transcriptErrorMsg ? (
                    <div className="p-4 space-y-2">
                      <p className="text-xs text-muted-foreground">{transcriptErrorMsg}</p>
                      {transcriptItem?.url && (
                        <a
                          href={transcriptItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
                        >
                          Download transcript <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground p-4">No transcript available</p>
                  )}
                </div>
              </div>

              {/* Right: players */}
              <div className="flex flex-col gap-3 p-4 flex-1 overflow-y-auto">
                {hasVideo && (
                  <div className="rounded-lg overflow-hidden bg-black">
                    <video
                      ref={videoRef}
                      key={recordingItem!.url!}
                      controls
                      preload="metadata"
                      className="w-full"
                      onTimeUpdate={handleTimeUpdate}
                    >
                      <source src={recordingItem!.url!} />
                    </video>
                  </div>
                )}
                {hasAudio && (
                  <audio
                    ref={audioRef}
                    key={audioItem!.url!}
                    controls
                    preload="metadata"
                    className="w-full"
                    onTimeUpdate={handleTimeUpdate}
                  >
                    <source src={audioItem!.url!} />
                  </audio>
                )}
                {!hasVideo && !hasAudio && (
                  <p className="text-xs text-muted-foreground">No recording available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProcessingBadge() {
  return (
    <span className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">
      Processing
    </span>
  );
}
