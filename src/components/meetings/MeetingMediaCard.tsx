import { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Headphones,
  Loader2,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import type { MeetingMediaData, MeetingMediaItem } from "@/types/index";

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
  start: number; // seconds
  end: number;   // seconds
  text: string;
}

// ── SRT parser ────────────────────────────────────────────────────────────────

function parseSrtTime(t: string): number {
  const [hms, ms] = t.split(",");
  const [h, m, s] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s + parseInt(ms, 10) / 1000;
}

function parseSrt(content: string): SrtSegment[] {
  const blocks = content.trim().split(/\n\s*\n/);
  const segments: SrtSegment[] = [];
  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/);
    if (lines.length < 3) continue;
    const idx = parseInt(lines[0].trim(), 10);
    const match = lines[1].match(
      /(\d{2}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2},\d{3})/
    );
    if (!match) continue;
    const text = lines.slice(2).join(" ").trim();
    if (!text) continue;
    segments.push({
      index: idx,
      start: parseSrtTime(match[1]),
      end: parseSrtTime(match[2]),
      text,
    });
  }
  return segments;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function MeetingMediaCard({ meetingId }: MeetingMediaCardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeetingMediaData | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Transcript state
  const [transcriptSegments, setTranscriptSegments] = useState<SrtSegment[]>([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  // Media refs & current-time tracking
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const activeLineRef = useRef<HTMLButtonElement>(null);

  // ── Fetch media metadata ────────────────────────────────────────────────────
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

  // ── Fetch + parse SRT transcript when expanded ──────────────────────────────
  useEffect(() => {
    if (!expanded) return;
    const url = data?.transcript?.url;
    if (!url || transcriptSegments.length > 0 || transcriptLoading) return;

    let cancelled = false;
    setTranscriptLoading(true);
    (async () => {
      try {
        const res = await fetch(url);
        if (cancelled) return;
        if (!res.ok) return;
        const text = await res.text();
        if (cancelled) return;
        setTranscriptSegments(parseSrt(text));
      } catch {
        // Silently fail — transcript display is a bonus
      } finally {
        if (!cancelled) setTranscriptLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [expanded, data?.transcript?.url]);

  // ── Auto-scroll active transcript line into view ────────────────────────────
  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentTime]);

  // ── Derived state ───────────────────────────────────────────────────────────
  const transcriptItem = data?.transcript ?? null;
  const audioItem = data?.audio ?? null;
  const recordingItem = data?.recording ?? null;
  const hasAudio = audioItem?.status === "ready" && !!audioItem.url;
  const hasVideo = recordingItem?.status === "ready" && !!recordingItem.url;
  const hasRecording = hasAudio || hasVideo;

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

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Video className="w-4 h-4 text-teams-icon-DEFAULT" />
        <h2 className="text-sm font-semibold">Recording & Transcript</h2>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT ml-auto" />}
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
        </div>
      ) : error ? (
        <p className="text-xs text-muted-foreground">Recording data unavailable</p>
      ) : (
        <div className="space-y-2">
          {/* Transcript row */}
          <MediaRow
            icon={<FileText className="w-4 h-4 text-teams-icon-DEFAULT shrink-0" />}
            label="Transcript"
            item={transcriptItem}
            renderReady={(url) => (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
              >
                Download <ExternalLink className="w-3 h-3" />
              </a>
            )}
          />

          {/* Recording row */}
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40 border border-input">
            <Headphones className="w-4 h-4 text-teams-icon-DEFAULT shrink-0" />
            <span className="text-xs font-medium text-foreground flex-1">Recording</span>
            {(audioItem?.status === "processing" || recordingItem?.status === "processing") ? (
              <ProcessingBadge />
            ) : hasRecording ? (
              <button
                onClick={() => setExpanded((e) => !e)}
                className={cn("flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline transition-colors")}
                aria-label={expanded ? "Collapse recording" : "Expand recording"}
              >
                {expanded
                  ? <>Collapse <ChevronUp className="w-3 h-3" /></>
                  : <>Play <ChevronDown className="w-3 h-3" /></>
                }
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">Not available</span>
            )}
          </div>

          {/* ── Expanded panel ─────────────────────────────────────────────── */}
          {expanded && (
            <div className="mt-1 space-y-3 border-t border-input pt-3">
              {/* Video player */}
              {hasVideo && (
                <div className="rounded-md overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    key={recordingItem!.url!}
                    controls
                    preload="metadata"
                    className="w-full max-h-64"
                    onTimeUpdate={handleTimeUpdate}
                  >
                    <source src={recordingItem!.url!} />
                  </video>
                </div>
              )}

              {/* Audio player */}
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

              {/* Transcript panel */}
              {transcriptLoading ? (
                <div className="flex items-center gap-2 py-2">
                  <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Loading transcript…</span>
                </div>
              ) : transcriptSegments.length > 0 ? (
                <div className="rounded-md border border-input overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-muted/40 border-b border-input">
                    <FileText className="w-3 h-3 text-teams-icon-DEFAULT" />
                    <span className="text-xs font-medium">Transcript</span>
                  </div>
                  <div className="max-h-56 overflow-y-auto">
                    {transcriptSegments.map((seg, i) => {
                      const isActive = i === activeIndex;
                      return (
                        <button
                          key={seg.index}
                          ref={isActive ? activeLineRef : undefined}
                          onClick={() => seekTo(seg.start)}
                          className={cn(
                            "w-full text-left px-3 py-2 flex gap-3 items-start transition-colors hover:bg-muted/60",
                            isActive
                              ? "bg-teams-icon-DEFAULT/10 border-l-2 border-teams-icon-DEFAULT"
                              : "border-l-2 border-transparent"
                          )}
                        >
                          <span className="text-xs text-teams-icon-DEFAULT font-mono shrink-0 mt-0.5 w-8">
                            {formatTime(seg.start)}
                          </span>
                          <span className={cn(
                            "text-xs leading-relaxed",
                            isActive ? "text-foreground font-medium" : "text-muted-foreground"
                          )}>
                            {seg.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : !hasRecording ? (
                <p className="text-xs text-muted-foreground">No recording available</p>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

interface MediaRowProps {
  icon: React.ReactNode;
  label: string;
  item: MeetingMediaItem | null;
  renderReady: (url: string) => React.ReactNode;
}

function MediaRow({ icon, label, item, renderReady }: MediaRowProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40 border border-input">
      {icon}
      <span className="text-xs font-medium text-foreground flex-1">{label}</span>
      {item?.status === "processing" ? (
        <ProcessingBadge />
      ) : item?.status === "ready" && item.url ? (
        renderReady(item.url)
      ) : (
        <span className="text-xs text-muted-foreground">Not available</span>
      )}
    </div>
  );
}

function ProcessingBadge() {
  return (
    <span className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">
      Processing
    </span>
  );
}
