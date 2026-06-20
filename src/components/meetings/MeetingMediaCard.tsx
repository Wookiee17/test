import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import SRTParser2 from "srt-parser-2";
import {
  AlertCircle,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  Clock3,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  Lightbulb,
  ListChecks,
  Loader2,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Milestone,
  Minimize2,
  Pause,
  Pencil,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Star,
  Target,
  ThumbsUp,
  User,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn, MEETINGS_DATA_API_BASE_URL, Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { toast } from "@/components/ui/use-toast";
import type { MeetingMediaData, MeetingSummaryData } from "@/types/index";
import { useMeetingSummaryEdit } from "@/components/meetings/hooks/useMeetingSummaryEdit";
import { useMediaDelivery } from "@/components/meetings/hooks/useMediaDelivery";
import { SummaryEditForm } from "@/components/meetings/cards/SummaryEditForm";
import { SignalsTabContent } from "@/components/meetings/cards/SignalsTabContent";

// ── Types ────────────────────────────────────────────────────────────────────

export interface MeetingAttendee {
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeRole: string;
  profileImage?: string | null;
}

export interface HighlightItem {
  id: string;
  description: string;
  timestamp?: string;
}

export interface HighlightsData {
  decisions_made?: HighlightItem[];
  customer_requirements?: HighlightItem[];
  pricing_discussed?: HighlightItem[];
  risks_and_objections?: HighlightItem[];
  other_key_signals?: HighlightItem[];
}

interface MeetingMediaCardProps {
  meetingId: string | undefined;
  meetingTitle?: string;
  meetingStartTime?: string;
  meetingEndTime?: string;
  attendees?: MeetingAttendee[];
  summaryData?: MeetingSummaryData | null;
  summaryLoading?: boolean;
  onListenClick?: () => void;
  onSummaryUpdate?: (data: MeetingSummaryData) => void;
  highlights?: HighlightsData | null;
  highlightsLoading?: boolean;
  /** SAL-435 — bump this nonce to force a transcript re-fetch (e.g. after
   *  adding an Other Attendee). */
  transcriptRefreshKey?: number;
  /** SAL-131 — called once when the transcript fetch returns actual SRT data,
   *  so the parent can trigger the summary API sequentially. */
  onTranscriptReady?: () => void;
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

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  if (m < 1) return `${Math.floor(totalSeconds)}s`;
  return `${m}m`;
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatTimeOfDay(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function formatDateTimeRange(start?: string, end?: string): string {
  if (!start) return "";
  const date = formatDate(start);
  const startTime = formatTimeOfDay(start);
  if (!end) return `${date} · ${startTime}`;
  const endTime = formatTimeOfDay(end);
  return `${date} · ${startTime} – ${endTime}`;
}

const SPEAKER_COLORS = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-yellow-500",
];

const SPEAKER_LABEL_COLORS = [
  "text-violet-400",
  "text-emerald-400",
  "text-orange-400",
  "text-pink-400",
  "text-cyan-400",
  "text-yellow-400",
];

const SPEAKER_BAR_COLORS = [
  "#8b5cf6",
  "#10b981",
  "#f97316",
  "#ec4899",
  "#06b6d4",
  "#eab308",
];

function parseSpeaker(text: string): { role: "you" | "speaker"; name: string; speakerLabel: string; displayText: string } {
  const youMatch = text.match(/^\[You\]\s*/i);
  if (youMatch) return { role: "you", name: "You", speakerLabel: "You", displayText: text.slice(youMatch[0].length) };

  const speakerMatch = text.match(/^\[Speaker\]\s*/i);
  if (speakerMatch) return { role: "speaker", name: "Speaker", speakerLabel: "Speaker", displayText: text.slice(speakerMatch[0].length) };

  const repMatch = text.match(/^Rep:\s*/i);
  if (repMatch) return { role: "you", name: "You", speakerLabel: "Rep", displayText: text.slice(repMatch[0].length) };

  const participantMatch = text.match(/^(Participant\s+\d+):\s*/i);
  if (participantMatch) {
    return { role: "speaker", name: participantMatch[1], speakerLabel: participantMatch[1], displayText: text.slice(participantMatch[0].length) };
  }

  // "Name: text" — keep the original label as both displayed name and PATCH speaker_label
  const nameColonMatch = text.match(/^([^:\n]{1,80}):\s+/);
  if (nameColonMatch) {
    const label = nameColonMatch[1].trim();
    return { role: "speaker", name: label, speakerLabel: label, displayText: text.slice(nameColonMatch[0].length) };
  }
  return { role: "speaker", name: "Attendee", speakerLabel: "Attendee", displayText: text };
}

interface SpeakerLabelPickerProps {
  label: string;
  speakerLabel: string;
  attendees: MeetingAttendee[];
  saving: boolean;
  className?: string;
  onSelect: (speakerLabel: string, assignedName: string) => void;
}

function SpeakerLabelPicker({ label, speakerLabel, attendees, saving, className, onSelect }: SpeakerLabelPickerProps) {
  const [open, setOpen] = useState(false);
  const currentLower = label.trim().toLowerCase();
  const others = attendees.filter(
    (a) => a.attendeeName.trim().toLowerCase() !== currentLower
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <span
        className={cn(
          "group inline-flex items-center gap-1 text-[11px] font-semibold rounded px-1 -mx-1",
          className
        )}
      >
        <span>{label}</span>
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") e.stopPropagation();
            }}
            className="focus:outline-none cursor-pointer"
            title="Click to reassign speaker"
            aria-label="Reassign speaker"
          >
            <ChevronDown className="w-3 h-3" aria-hidden="true" />
          </button>
        </PopoverTrigger>
      </span>
      <PopoverContent align="start" className="w-56 p-1" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2 text-xs px-2 py-2 rounded">
            <span className="truncate text-foreground">{label}</span>
            <Check className="w-3.5 h-3.5 flex-shrink-0 text-foreground" />
          </div>
          {others.map((att) => (
            <button
              key={att.attendeeId}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onSelect(speakerLabel, att.attendeeName);
              }}
              disabled={saving}
              className="flex items-center justify-between gap-2 text-xs text-left px-2 py-2 rounded hover:bg-muted disabled:opacity-50"
            >
              <span className="truncate">{att.attendeeName}</span>
              <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 opacity-60" />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── Speaker Stats ────────────────────────────────────────────────────────────

interface SpeakerStats {
  role: "you" | "speaker";
  name: string;
  totalSeconds: number;
  percentage: number;
  segments: { start: number; end: number }[];
}

function computeSpeakerStats(segs: SrtSegment[], totalDuration: number): SpeakerStats[] {
  const map: Record<string, SpeakerStats> = {};
  const order: string[] = [];

  for (const seg of segs) {
    const { role, name } = parseSpeaker(seg.text);
    const displayName = role === "you" ? "You" : (name || "Speaker");
    const key = `${role}::${displayName}`;
    if (!map[key]) {
      map[key] = { role, name: displayName, totalSeconds: 0, percentage: 0, segments: [] };
      order.push(key);
    }
    map[key].totalSeconds += seg.end - seg.start;
    map[key].segments.push({ start: seg.start, end: seg.end });
  }

  const totalTalk = order.reduce((s, k) => s + map[k].totalSeconds, 0);
  for (const k of order) {
    map[k].percentage = totalTalk > 0 ? Math.round((map[k].totalSeconds / totalTalk) * 100) : 0;
  }

  // "You" first, otherwise preserve first-seen order
  return order.map((k) => map[k]).sort((a, b) => (a.role === "you" ? -1 : b.role === "you" ? 1 : 0));
}

// ── Sub-Components ───────────────────────────────────────────────────────────

function ProfileAvatar({
  src,
  name,
  role,
  colorIndex,
  size = "sm",
}: {
  src?: string | null;
  name: string;
  role: "you" | "speaker";
  colorIndex: number;
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "w-8 h-8" : "w-6 h-6";
  const textSize = size === "md" ? "text-xs" : "text-[10px]";

  if (src) {
    return <img src={src} alt={name} className={cn(dim, "rounded-full object-cover shrink-0")} />;
  }

  if (role === "you") {
    return (
      <span className={cn(dim, "rounded-full bg-teams-icon-DEFAULT flex items-center justify-center shrink-0")}>
        <User className={size === "md" ? "w-4 h-4 text-white" : "w-3.5 h-3.5 text-white"} />
      </span>
    );
  }

  const color = SPEAKER_COLORS[colorIndex % SPEAKER_COLORS.length];
  return (
    <span className={cn(dim, "rounded-full flex items-center justify-center shrink-0 text-white font-bold", textSize, color)}>
      {getInitials(name) || "S"}
    </span>
  );
}

function SpeakerTimeline({
  stats,
  totalDuration,
  colorIndex,
  currentTime = 0,
}: {
  stats: SpeakerStats;
  totalDuration: number;
  colorIndex: number;
  currentTime?: number;
}) {
  if (totalDuration <= 0) return null;
  const barColor = stats.role === "you" ? "#6366f1" : SPEAKER_BAR_COLORS[colorIndex % SPEAKER_BAR_COLORS.length];
  const playheadPos = Math.min((currentTime / totalDuration) * 100, 100);

  return (
    <div className="relative h-1.5 w-full bg-muted rounded-full overflow-hidden">
      {stats.segments.map((seg, i) => {
        const left = (seg.start / totalDuration) * 100;
        const width = ((seg.end - seg.start) / totalDuration) * 100;
        return (
          <div
            key={i}
            className="absolute top-0 h-full rounded-full"
            style={{ left: `${left}%`, width: `${Math.max(width, 0.5)}%`, backgroundColor: barColor }}
          />
        );
      })}
      {/* Playhead */}
      {currentTime > 0 && (
        <div
          className="absolute top-0 h-full w-0.5 bg-white shadow-sm z-10"
          style={{ left: `${playheadPos}%` }}
        />
      )}
    </div>
  );
}

// ── Custom Video Player ───────────────────────────────────────────────────────

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function CustomVideoPlayer({
  videoRef,
  src,
  currentTime,
  duration,
  onTimeUpdate,
  onLoadedMetadata,
  activeSegmentText,
  transcriptSegments = [],
}: {
  videoRef: React.RefObject<HTMLVideoElement>;
  src: string;
  currentTime: number;
  duration: number;
  onTimeUpdate: () => void;
  onLoadedMetadata: () => void;
  activeSegmentText?: string;
  transcriptSegments?: SrtSegment[];
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Compute speaker-change chapter marks
  const chapterMarks = useMemo(() => {
    if (!transcriptSegments.length || duration <= 0) return [];
    const marks: { time: number; role: "you" | "speaker" }[] = [];
    for (let i = 1; i < transcriptSegments.length; i++) {
      const prev = parseSpeaker(transcriptSegments[i - 1].text);
      const curr = parseSpeaker(transcriptSegments[i].text);
      if (curr.role !== prev.role) {
        marks.push({ time: transcriptSegments[i].start, role: curr.role });
      }
    }
    return marks;
  }, [transcriptSegments, duration]);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  // Sync play/pause/fullscreen state with native events
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [videoRef]);

  // Buffering detection
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onCanPlay = () => setIsBuffering(false);
    v.addEventListener("waiting", onWaiting);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("canplay", onCanPlay);
    return () => {
      v.removeEventListener("waiting", onWaiting);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("canplay", onCanPlay);
    };
  }, [videoRef]);

  useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);

  const resetHideTimer = () => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (isPlaying) setShowControls(false); }, 2500);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  };

  const skip = (secs: number) => {
    if (videoRef.current) videoRef.current.currentTime = Math.max(0, Math.min(videoRef.current.currentTime + secs, duration));
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
    if (videoRef.current) videoRef.current.currentTime = fraction * duration;
  };

  const setSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const next = !videoRef.current.muted;
    videoRef.current.muted = next;
    setIsMuted(next);
  };

  const handleVolumeChange = (newVol: number) => {
    if (!videoRef.current) return;
    videoRef.current.volume = newVol;
    videoRef.current.muted = newVol === 0;
    setVolume(newVol);
    setIsMuted(newVol === 0);
  };

  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch { /* PiP not supported */ }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const chapterLabel = activeSegmentText
    ? activeSegmentText.split(" ").slice(0, 6).join(" ") + (activeSegmentText.split(" ").length > 6 ? "…" : "")
    : "";

  return (
    <div
      ref={containerRef}
      data-video-container
      className="relative rounded-lg overflow-hidden bg-black select-none min-h-[160px]"
      onMouseMove={resetHideTimer}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => { if (isPlaying) setShowControls(false); }}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        key={src}
        preload="metadata"
        className="w-full block"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={() => { setIsVideoLoaded(true); onLoadedMetadata(); }}
      >
        <source src={src} />
      </video>

      {/* Video loading skeleton */}
      {!isVideoLoaded && (
        <div className="absolute inset-0 z-10 bg-muted animate-pulse" />
      )}

      {/* Center play indicator when paused */}
      {!isPlaying && !isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 bg-black/50 rounded-full flex items-center justify-center">
            <Play className="w-7 h-7 text-white fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Buffering indicator */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-14 h-14 bg-black/50 rounded-full flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-white animate-spin" />
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pt-8 pb-2 transition-opacity duration-200",
          showControls || !isPlaying ? "opacity-100" : "opacity-0"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top info row: time · chapter · total */}
        <div className="flex items-center justify-between mb-2 px-0.5">
          <span className="text-white/80 text-[11px] font-mono tabular-nums">{formatTime(currentTime)}</span>
          {chapterLabel && (
            <span className="text-white text-[11px] font-medium truncate mx-3 max-w-[55%] text-center">
              {chapterLabel}
            </span>
          )}
          <span className="text-white/80 text-[11px] font-mono tabular-nums">{formatTime(duration)}</span>
        </div>

        {/* Progress bar */}
        <div
          className="relative w-full h-1.5 bg-white/25 rounded-full cursor-pointer mb-2.5 group/bar"
          onClick={seek}
          onMouseMove={(e) => {
            if (!duration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const fraction = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
            setHoverTime(fraction * duration);
            setHoverX(e.clientX - rect.left);
          }}
          onMouseLeave={() => setHoverTime(null)}
        >
          {/* Hover timestamp tooltip */}
          {hoverTime !== null && (
            <div
              className="absolute -top-8 -translate-x-1/2 bg-black/90 text-white text-[10px] font-mono px-1.5 py-0.5 rounded pointer-events-none whitespace-nowrap z-20"
              style={{ left: `${hoverX}px` }}
            >
              {formatTime(hoverTime)}
            </div>
          )}
          <div
            className="h-full bg-teams-icon-DEFAULT rounded-full relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover/bar:opacity-100 transition-opacity" />
          </div>
          {/* Chapter markers */}
          {showChapters && chapterMarks.map((mark, i) => (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3 rounded-full z-10 pointer-events-none"
              style={{
                left: `${(mark.time / duration) * 100}%`,
                backgroundColor: mark.role === "you" ? "#6366f1" : "#8b5cf6",
              }}
              title={`${mark.role === "you" ? "You" : "Speaker"} — ${formatTime(mark.time)}`}
            />
          ))}
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-0.5">
          {/* Volume */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <button
              onClick={toggleMute}
              className="p-1.5 text-white/80 hover:text-white transition-colors rounded"
              title={isMuted ? "Unmute (M)" : "Mute (M)"}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <div className={cn(
              "flex items-center overflow-hidden transition-all duration-200",
              showVolumeSlider ? "w-16 opacity-100 ml-0.5" : "w-0 opacity-0"
            )}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-1 accent-white cursor-pointer"
              />
            </div>
          </div>

          {/* Speed */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="px-1.5 py-1 text-white/80 hover:text-white text-[11px] font-semibold transition-colors rounded min-w-[32px] text-center"
              title="Playback speed"
            >
              {playbackRate}x
            </button>
            {showSpeedMenu && (
              <div className="absolute bottom-full left-0 mb-1 bg-popover border border-input rounded-lg shadow-lg overflow-hidden z-20">
                {PLAYBACK_SPEEDS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={cn(
                      "w-full px-4 py-1.5 text-xs text-left hover:bg-muted transition-colors whitespace-nowrap",
                      s === playbackRate ? "text-teams-icon-DEFAULT font-semibold" : "text-foreground"
                    )}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1" />

          {/* Skip back 10s */}
          <button onClick={() => skip(-10)} className="p-1.5 text-white/80 hover:text-white transition-colors rounded" title="Back 10s (←)">
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          <button onClick={togglePlay} className="p-1.5 text-white hover:text-teams-icon-DEFAULT transition-colors rounded mx-0.5" title={isPlaying ? "Pause (Space)" : "Play (Space)"}>
            {isPlaying
              ? <Pause className="w-5 h-5 fill-current" />
              : <Play className="w-5 h-5 fill-current" />}
          </button>

          {/* Skip forward 10s */}
          <button onClick={() => skip(10)} className="p-1.5 text-white/80 hover:text-white transition-colors rounded" title="Forward 10s (→)">
            <RotateCw className="w-4 h-4" />
          </button>

          <div className="flex-1" />

          {/* Chapter markers toggle */}
          {chapterMarks.length > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); setShowChapters(!showChapters); }}
              className={cn(
                "p-1.5 transition-colors rounded",
                showChapters ? "text-teams-icon-DEFAULT" : "text-white/50 hover:text-white/80"
              )}
              title={showChapters ? "Hide chapter markers" : "Show chapter markers"}
            >
              <Milestone className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Keyboard shortcuts info */}
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setShowShortcuts(v => !v); }}
              className={cn(
                "p-1.5 transition-colors rounded",
                showShortcuts ? "text-white" : "text-white/50 hover:text-white/80"
              )}
              title="Keyboard shortcuts"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
            {showShortcuts && (
              <div
                className="absolute bottom-full right-0 mb-2 z-50 bg-black/90 border border-white/10 rounded-lg p-3 text-white text-xs whitespace-nowrap shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-white/50 uppercase tracking-wide text-[10px] mb-2 font-semibold">Keyboard Shortcuts</div>
                <div className="space-y-1.5">
                  {[
                    ["Space / K", "Play / Pause"],
                    ["← / →", "±5 seconds"],
                    ["M", "Mute / Unmute"],
                    ["F", "Fullscreen (video)"],
                  ].map(([key, label]) => (
                    <div key={key} className="flex items-center gap-3 justify-between">
                      <span className="font-mono bg-white/10 rounded px-1.5 py-0.5 text-white/80">{key}</span>
                      <span className="text-white/60">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* PiP */}
          <button onClick={togglePiP} className="p-1.5 text-white/80 hover:text-white transition-colors rounded" title="Picture-in-Picture">
            <PictureInPicture2 className="w-4 h-4" />
          </button>

          {/* Fullscreen */}
          <button onClick={toggleFullscreen} className="p-1.5 text-white/80 hover:text-white transition-colors rounded" title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}>
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Audio Waveform Player ────────────────────────────────────────────────────

function AudioWaveform({
  audioRef,
  src,
  currentTime,
  duration,
  onTimeUpdate,
  onLoadedMetadata,
  transcriptSegments,
}: {
  audioRef: React.RefObject<HTMLAudioElement>;
  src: string;
  currentTime: number;
  duration: number;
  onTimeUpdate: () => void;
  onLoadedMetadata: () => void;
  transcriptSegments: SrtSegment[];
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  const BAR_COUNT = 80;
  const bars = useMemo(() => {
    if (duration <= 0) return Array.from({ length: BAR_COUNT }, () => ({ height: 0.15, speaker: "none" as const }));
    return Array.from({ length: BAR_COUNT }, (_, i) => {
      const t = (i / BAR_COUNT) * duration;
      const seg = transcriptSegments.find((s) => t >= s.start && t < s.end);
      const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const rand = seed - Math.floor(seed);
      if (!seg) return { height: 0.08 + rand * 0.15, speaker: "none" as const };
      const { role } = parseSpeaker(seg.text);
      return { height: 0.35 + rand * 0.65, speaker: role };
    });
  }, [duration, transcriptSegments]);

  const progress = duration > 0 ? currentTime / duration : 0;

  // Speaker colors: you = indigo, speaker = violet, none = gray
  const barColor = (speaker: "you" | "speaker" | "none", played: boolean) => {
    if (speaker === "none") return played ? "rgba(99,102,241,0.4)" : "rgba(156,163,175,0.2)";
    if (speaker === "you") return played ? "#6366f1" : "rgba(99,102,241,0.35)";
    return played ? "#8b5cf6" : "rgba(139,92,246,0.35)";
  };

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    return () => {
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
    };
  }, [audioRef]);

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    a.paused ? a.play() : a.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1));
    if (audioRef.current) audioRef.current.currentTime = fraction * duration;
  };

  const setSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
    setShowSpeedMenu(false);
  };

  return (
    <div className="bg-muted/30 rounded-lg p-3 border border-input">
      <audio
        ref={audioRef}
        key={src}
        preload="metadata"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        className="hidden"
      >
        <source src={src} />
      </audio>

      {/* Waveform */}
      <div className="flex items-end gap-px h-12 cursor-pointer mb-2" onClick={seek}>
        {bars.map((bar, i) => {
          const isPlayed = i / BAR_COUNT <= progress;
          return (
            <div
              key={i}
              className="flex-1 rounded-full min-w-[2px] transition-colors duration-75"
              style={{
                height: `${bar.height * 100}%`,
                backgroundColor: barColor(bar.speaker, isPlayed),
              }}
            />
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={togglePlay}
          className="p-1.5 rounded-md hover:bg-muted transition-colors"
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
        >
          {isPlaying
            ? <Pause className="w-4 h-4 text-foreground fill-current" />
            : <Play className="w-4 h-4 text-foreground fill-current" />}
        </button>

        <span className="text-[11px] text-muted-foreground font-mono tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <div className="flex-1" />

        {/* Speed */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="px-1.5 py-1 text-muted-foreground hover:text-foreground text-[11px] font-semibold transition-colors rounded"
            title="Playback speed"
          >
            {playbackRate}x
          </button>
          {showSpeedMenu && (
            <div className="absolute bottom-full right-0 mb-1 bg-popover border border-input rounded-lg shadow-lg overflow-hidden z-20">
              {PLAYBACK_SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={cn(
                    "w-full px-4 py-1.5 text-xs text-left hover:bg-muted transition-colors whitespace-nowrap",
                    s === playbackRate ? "text-teams-icon-DEFAULT font-semibold" : "text-foreground"
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

export function MeetingMediaCard({
  meetingId,
  meetingTitle,
  meetingStartTime,
  meetingEndTime,
  attendees = [],
  summaryData,
  summaryLoading,
  onListenClick,
  onSummaryUpdate,
  highlights,
  highlightsLoading,
  transcriptRefreshKey,
  onTranscriptReady,
}: MeetingMediaCardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeetingMediaData | null>(null);
  const [error, setError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Holds the most recent saved summary so the mini-card updates immediately after a save
  const [cardSavedData, setCardSavedData] = useState<MeetingSummaryData | null>(null);
  const effectiveSummaryData = cardSavedData ?? summaryData;

  const handleSummaryUpdate = (updated: MeetingSummaryData) => {
    setCardSavedData(updated);
    onSummaryUpdate?.(updated);
  };

  // Transcript state
  const [transcriptSegments, setTranscriptSegments] = useState<SrtSegment[]>([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [transcriptFetchError, setTranscriptFetchError] = useState<string | null>(null);
  // SAL-708: when the transcript GET returns 202, the transcript is still being
  // generated — we keep the loading skeleton and wait for the "transcript" WS event,
  // then re-fetch. Gating the delivery hook on this flag.
  const [transcriptNeedsDelivery, setTranscriptNeedsDelivery] = useState(false);

  // Media refs & current-time tracking
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const activeLineRef = useRef<HTMLButtonElement>(null);

  // Search & copy
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Current user profile pic
  const [currentUserProfilePic, setCurrentUserProfilePic] = useState<string | null>(null);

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
    // SAL-708: transcriptRefreshKey is bumped on the audio_upload WS event so the
    // media URLs (recording/audio) are re-fetched alongside the transcript.
  }, [meetingId, transcriptRefreshKey]);

  // ── Fetch + parse SRT transcript (from D2B84E17 API) ───────────────────────
  const fetchTranscript = useCallback(async (): Promise<void> => {
    if (!meetingId) return;
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;

    setTranscriptLoading(true);
    setTranscriptFetchError(null);
    setTranscriptSegments([]);
    setTranscriptNeedsDelivery(false);

    try {
      const res = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/D2B84E17?callId=${meetingId}`,
        { method: "GET", headers: { accept: "application/json", authToken } }
      );
      // SAL-708: 202 = transcript still generating. Keep the loading skeleton and
      // wait for the "transcript" WS event (handled below) before re-fetching.
      if (res.status === 202) {
        setTranscriptNeedsDelivery(true);
        return; // leave transcriptLoading=true so the skeleton reads as "generating"
      }
      if (!res.ok) {
        const msg = `HTTP ${res.status}`;
        console.error("[MeetingMediaCard] Transcript fetch failed:", msg);
        setTranscriptFetchError(msg);
        setTranscriptLoading(false);
        return;
      }
      const json = await res.json();
      const srtText: string | undefined = json?.data?.srt;
      if (!srtText) {
        // API succeeded but no transcript yet — fall through to "No transcript available"
        setTranscriptLoading(false);
        return;
      }

      const parser = new SRTParser2();
      const parsed = parser.fromSrt(srtText);

      if (!parsed || parsed.length === 0) {
        console.error("[MeetingMediaCard] SRT parsed 0 segments. First 200 chars:", srtText.slice(0, 200));
        setTranscriptFetchError("parse");
        setTranscriptLoading(false);
        return;
      }

      const segments: SrtSegment[] = parsed.map((seg) => ({
        index: parseInt(seg.id, 10) || 0,
        start: seg.startSeconds,
        end: seg.endSeconds,
        text: seg.text,
      }));

      setTranscriptSegments(segments);
      onTranscriptReady?.();
      setTranscriptLoading(false);
    } catch (err) {
      console.error("[MeetingMediaCard] Transcript fetch error:", err);
      setTranscriptFetchError("network");
      setTranscriptLoading(false);
    }
  }, [meetingId]);

  // SAL-708: while the transcript is generating (GET returned 202), listen for the
  // "transcript" WS push and re-fetch on completion. On timeout/error, drop the
  // skeleton so the UI falls back to "No transcript available".
  const { deliveryState: transcriptDelivery } = useMediaDelivery(
    transcriptNeedsDelivery ? meetingId : undefined,
    "transcript"
  );
  useEffect(() => {
    if (transcriptDelivery === "ready") {
      console.debug(`[SAL-708][MeetingMediaCard] transcript WS ready — re-fetching meetingId=${meetingId}`);
      setTranscriptNeedsDelivery(false);
      void fetchTranscript();
    } else if (transcriptDelivery === "error") {
      console.debug(`[SAL-708][MeetingMediaCard] transcript WS error — giving up meetingId=${meetingId}`);
      setTranscriptNeedsDelivery(false);
      setTranscriptLoading(false);
    }
  }, [transcriptDelivery, fetchTranscript]);

  useEffect(() => {
    void fetchTranscript();
    // transcriptRefreshKey is intentionally part of the deps so bumping it
    // from the parent (e.g. after adding an Other Attendee) re-runs the
    // fetch. fetchTranscript is itself memoized on meetingId, so the lint
    // rule is satisfied.
  }, [fetchTranscript, transcriptRefreshKey]);

  // ── Update speaker label via C5A73F28 API, then refetch ───────────────────
  const [speakerSaving, setSpeakerSaving] = useState(false);
  const updateSpeakerLabel = useCallback(async (speakerLabel: string, assignedName: string): Promise<void> => {
    if (!meetingId || speakerSaving) return;
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;

    const updatedCount = transcriptSegments.filter(
      (seg) => parseSpeaker(seg.text).speakerLabel === speakerLabel
    ).length;

    setSpeakerSaving(true);
    setTranscriptLoading(true);
    setTranscriptSegments([]);

    let patchOk = false;
    try {
      const res = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/C5A73F28?callId=${meetingId}`,
        {
          method: "PATCH",
          headers: {
            accept: "application/json",
            authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ speaker_label: speakerLabel, assigned_name: assignedName }),
        }
      );
      patchOk = res.ok;
      if (!res.ok) {
        console.error("[MeetingMediaCard] Speaker update failed:", `HTTP ${res.status}`);
      }
    } catch (err) {
      console.error("[MeetingMediaCard] Speaker update error:", err);
    } finally {
      setSpeakerSaving(false);
      await fetchTranscript();
      if (patchOk) {
        toast({
          title: "Speaker updated",
          description: updatedCount === 1
            ? `1 instance renamed to ${assignedName}`
            : `All ${updatedCount} instances renamed to ${assignedName}`,
        });
      } else {
        toast({
          title: "Couldn't update speaker",
          variant: "destructive",
        });
      }
    }
  }, [meetingId, speakerSaving, fetchTranscript, transcriptSegments]);

  // ── Fetch current user profile picture ─────────────────────────────────────
  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `${Person_enrichment_GoLang_API_BASE_URL}/4113F7B2?x-client=saleslife`,
          { method: "GET", headers: { accept: "application/json", authtoken: authToken } }
        );
        if (cancelled) return;
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) setCurrentUserProfilePic(json.data);
        }
      } catch {
        // silently fail
      }
    })();
    return () => { cancelled = true; };
  }, []);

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

  const handleLoadedMetadata = () => {
    const d = videoRef.current?.duration ?? audioRef.current?.duration ?? 0;
    if (d && isFinite(d)) setMediaDuration(d);
  };

  const seekTo = (time: number) => {
    if (videoRef.current) videoRef.current.currentTime = time;
    if (audioRef.current) audioRef.current.currentTime = time;
  };

  const canOpenModal = hasVideo || hasAudio || !!transcriptItem?.url || !!effectiveSummaryData;
  const previewSegments = transcriptSegments.slice(0, 4);

  // Speaker stats (memoized)
  const transcriptDuration = transcriptSegments.length > 0 ? transcriptSegments[transcriptSegments.length - 1].end : 0;
  const effectiveDuration = mediaDuration;
  const speakerStats = useMemo(
    () => computeSpeakerStats(transcriptSegments, effectiveDuration),
    [transcriptSegments, effectiveDuration]
  );

  // First non-organizer attendee for speaker avatar
  const firstAttendee = attendees.find((a) => a.attendeeRole !== "organizer") || attendees[0];

  // Default tab
  const defaultTab = effectiveSummaryData ? "summary" : "transcript";

  // ── Search filter ──────────────────────────────────────────────────────────
  const q = searchQuery.toLowerCase().trim();

  const filteredTranscript = useMemo(
    () => (q ? transcriptSegments.filter((seg) => seg.text.toLowerCase().includes(q)) : transcriptSegments),
    [transcriptSegments, q]
  );

  // ── Copy handler ───────────────────────────────────────────────────────────
  const handleCopy = (activeTab: string) => {
    let text = "";
    if (activeTab === "transcript") {
      text = transcriptSegments
        .map((seg) => {
          const { name, displayText } = parseSpeaker(seg.text);
          return `[${formatTime(seg.start)}] ${name || "Speaker"}: ${displayText}`;
        })
        .join("\n");
    } else if (activeTab === "summary" && effectiveSummaryData) {
      const parts: string[] = [];
      if (effectiveSummaryData.overview_points?.length) {
        parts.push(`Overview:\n${effectiveSummaryData.overview_points.map((p) => `- ${p}`).join("\n")}`);
      } else if (effectiveSummaryData.overview) {
        parts.push(`Overview:\n${effectiveSummaryData.overview}`);
      }
      if (effectiveSummaryData.meeting_purpose?.objective) {
        parts.push(`Meeting Purpose (${effectiveSummaryData.meeting_purpose.type || "General"}):\n${effectiveSummaryData.meeting_purpose.objective}`);
      }
      if (effectiveSummaryData.key_takeaways?.length) {
        parts.push(`Key Takeaways:\n${effectiveSummaryData.key_takeaways.map((t) => `- ${t}`).join("\n")}`);
      }
      if (effectiveSummaryData.meeting_demo_highlights?.length) {
        parts.push(`Demo Highlights:\n${effectiveSummaryData.meeting_demo_highlights.map((h) => `- ${h}`).join("\n")}`);
      }
      if (effectiveSummaryData.topics_discussed?.length) {
        parts.push(`Topics Discussed:\n${effectiveSummaryData.topics_discussed.map((t) => `- ${t}`).join("\n")}`);
      }
      if (effectiveSummaryData.pain_points_and_outcomes?.pain_points?.length || effectiveSummaryData.pain_points_and_outcomes?.desired_outcomes?.length) {
        const pp = effectiveSummaryData.pain_points_and_outcomes;
        const sub: string[] = [];
        if (pp?.pain_points?.length) sub.push(`Pain Points:\n${pp.pain_points.map((p) => `  - ${p}`).join("\n")}`);
        if (pp?.desired_outcomes?.length) sub.push(`Desired Outcomes:\n${pp.desired_outcomes.map((o) => `  - ${o}`).join("\n")}`);
        parts.push(`Pain Points & Outcomes:\n${sub.join("\n")}`);
      }
      if (effectiveSummaryData.timeline_and_urgency?.timeline || effectiveSummaryData.timeline_and_urgency?.urgency) {
        const t = effectiveSummaryData.timeline_and_urgency;
        parts.push(`Timeline & Urgency:\n${t.timeline ? `  Timeline: ${t.timeline}` : ""}${t.urgency ? `\n  Urgency: ${t.urgency}` : ""}`);
      }
      if (effectiveSummaryData.attendee_initial_reaction?.liked_most?.length || effectiveSummaryData.attendee_initial_reaction?.concerns?.length) {
        const ar = effectiveSummaryData.attendee_initial_reaction;
        const sub: string[] = [];
        if (ar?.liked_most?.length) sub.push(`Liked Most:\n${ar.liked_most.map((i) => `  - ${i}`).join("\n")}`);
        if (ar?.concerns?.length) sub.push(`Concerns:\n${ar.concerns.map((i) => `  - ${i}`).join("\n")}`);
        parts.push(`Attendee Reactions:\n${sub.join("\n")}`);
      }
      if (effectiveSummaryData.feedback?.length) {
        parts.push(`Feedback:\n${effectiveSummaryData.feedback.map((f) => `- ${f}`).join("\n")}`);
      }
      if (effectiveSummaryData.sentiment_analysis?.sentiment) {
        const sa = effectiveSummaryData.sentiment_analysis;
        parts.push(`Sentiment: ${sa.sentiment} (${sa.emotion_level}%)\n${sa.details || ""}`);
      }
      if (effectiveSummaryData.action_item?.length) {
        parts.push(`Action Items:\n${effectiveSummaryData.action_item.map((a) => `- ${a.task}`).join("\n")}`);
      }
      const ns = effectiveSummaryData.next_steps;
      if (ns?.my_actions?.length || ns?.customer_actions?.length || ns?.unknown_actions?.length) {
        const sub: string[] = [];
        if (ns.my_actions?.length) sub.push(`My Actions:\n${ns.my_actions.map((a) => `  - ${a.description}${a.due_date ? ` (${a.due_date})` : ""}`).join("\n")}`);
        if (ns.customer_actions?.length) sub.push(`Customer Actions:\n${ns.customer_actions.map((a) => `  - ${a.description}`).join("\n")}`);
        if (ns.unknown_actions?.length) sub.push(`Other Actions:\n${ns.unknown_actions.map((a) => `  - ${a.description}`).join("\n")}`);
        parts.push(`Next Steps:\n${sub.join("\n")}`);
      }
      if (effectiveSummaryData.stakeholders?.length) {
        parts.push(`Stakeholders:\n${effectiveSummaryData.stakeholders.map((s) => `- ${s.name} (${s.role})`).join("\n")}`);
      }
      if (effectiveSummaryData.unanswered_questions?.length) {
        parts.push(`Unanswered Questions:\n${effectiveSummaryData.unanswered_questions.map((q) => `- ${q}`).join("\n")}`);
      }
      text = parts.join("\n\n");
    }
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      <div className="bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Video className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h2 className="text-sm font-semibold flex-1">Meeting Summary & Transcript</h2>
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

        {summaryLoading || loading ? (
          <div className="space-y-2">
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-4/5 rounded" />
            <Skeleton className="h-3 w-3/5 rounded" />
          </div>
        ) : effectiveSummaryData ? (
          <div className="space-y-3">
            {/* Meeting Overview — prefers overview string, falls back to overview_points array */}
            {(effectiveSummaryData.overview || (effectiveSummaryData as any).overview_points?.length > 0) && (
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-semibold">Meeting Overview</span>
                </div>
                {effectiveSummaryData.overview ? (
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {effectiveSummaryData.overview}
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {((effectiveSummaryData as any).overview_points as string[]).slice(0, 2).map((pt: string, i: number) => (
                      <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                        <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Key Takeaways preview — falls back to topics_discussed */}
            {(effectiveSummaryData.key_takeaways?.length > 0 || effectiveSummaryData.topics_discussed?.length > 0) && (
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-semibold">
                    {effectiveSummaryData.key_takeaways?.length > 0 ? "Key Takeaways" : "Topics Discussed"}
                  </span>
                </div>
                <ul className="space-y-1">
                  {(effectiveSummaryData.key_takeaways?.length > 0
                    ? effectiveSummaryData.key_takeaways
                    : effectiveSummaryData.topics_discussed
                  ).slice(0, 2).map((item: string, i: number) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Items preview — falls back to next_steps */}
            {(effectiveSummaryData.action_item?.length > 0 ||
              effectiveSummaryData.next_steps?.my_actions?.length > 0 ||
              effectiveSummaryData.next_steps?.customer_actions?.length > 0) && (
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-semibold">
                    {effectiveSummaryData.action_item?.length > 0 ? "Action Items" : "Next Steps"}
                  </span>
                </div>
                <ul className="space-y-1">
                  {effectiveSummaryData.action_item?.length > 0
                    ? effectiveSummaryData.action_item.slice(0, 2).map((item: any, i: number) => (
                        <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                          <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                          <span>{item.task}</span>
                        </li>
                      ))
                    : [
                        ...(effectiveSummaryData.next_steps?.my_actions ?? []),
                        ...(effectiveSummaryData.next_steps?.customer_actions ?? []),
                      ].slice(0, 2).map((item: any, i: number) => (
                        <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                          <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                          <span>{item.description}</span>
                        </li>
                      ))
                  }
                </ul>
              </div>
            )}

            {canOpenModal && (
              <button
                onClick={() => setModalOpen(true)}
                className="text-xs text-teams-icon-DEFAULT hover:underline mt-0.5"
              >
                View full summary & transcript…
              </button>
            )}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
            <FileText className="w-6 h-6 opacity-40" />
            <p className="text-xs italic">Summary data unavailable</p>
          </div>
        ) : (
          <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
            <FileText className="w-6 h-6 opacity-40" />
            <p className="text-xs italic">This meeting was not recorded</p>
          </div>
        )}
      </div>

      {/* ── Modal ─────────────────────────────────────────────────────────── */}
      {modalOpen && (
        <ModalContent
          onClose={() => setModalOpen(false)}
          meetingId={meetingId}
          meetingTitle={meetingTitle}
          meetingStartTime={meetingStartTime}
          meetingEndTime={meetingEndTime}
          attendees={attendees}
          summaryData={effectiveSummaryData}
          summaryLoading={summaryLoading}
          defaultTab={defaultTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          copied={copied}
          handleCopy={handleCopy}
          transcriptLoading={transcriptLoading}
          transcriptSegments={filteredTranscript}
          allTranscriptSegments={transcriptSegments}
          transcriptErrorMsg={transcriptErrorMsg}
          transcriptItem={transcriptItem}
          activeIndex={activeIndex}
          activeLineRef={activeLineRef}
          seekTo={seekTo}
          currentUserProfilePic={currentUserProfilePic}
          firstAttendee={firstAttendee}
          hasVideo={hasVideo}
          hasAudio={hasAudio}
          recordingItem={recordingItem}
          audioItem={audioItem}
          videoRef={videoRef}
          audioRef={audioRef}
          handleTimeUpdate={handleTimeUpdate}
          handleLoadedMetadata={handleLoadedMetadata}
          speakerStats={speakerStats}
          effectiveDuration={effectiveDuration}
          currentTime={currentTime}
          q={q}
          onListenClick={onListenClick}
          onSummaryUpdate={handleSummaryUpdate}
          highlights={highlights}
          highlightsLoading={highlightsLoading}
          speakerSaving={speakerSaving}
          updateSpeakerLabel={updateSpeakerLabel}
        />
      )}
    </>
  );
}

// ── Transcript Mini-Map ──────────────────────────────────────────────────────

function TranscriptMiniMap({
  segments,
  totalDuration,
  currentTime,
  onSeek,
}: {
  segments: SrtSegment[];
  totalDuration: number;
  currentTime: number;
  onSeek: (t: number) => void;
}) {
  if (totalDuration <= 0 || segments.length === 0) return null;

  const playheadPct = Math.min((currentTime / totalDuration) * 100, 100);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = Math.max(0, Math.min((e.clientY - rect.top) / rect.height, 1));
    onSeek(fraction * totalDuration);
  };

  return (
    <div
      className="relative w-2.5 shrink-0 cursor-pointer bg-muted/20 border-l border-input hover:bg-muted/40 transition-colors"
      onClick={handleClick}
      title="Click to seek"
    >
      {segments.map((seg, i) => {
        const { role } = parseSpeaker(seg.text);
        const top = (seg.start / totalDuration) * 100;
        const height = Math.max(((seg.end - seg.start) / totalDuration) * 100, 0.4);
        return (
          <div
            key={i}
            className="absolute w-full opacity-70"
            style={{
              top: `${top}%`,
              height: `${height}%`,
              backgroundColor: role === "you" ? "#6366f1" : "#8b5cf6",
            }}
          />
        );
      })}
      {/* Playhead */}
      <div
        className="absolute w-full h-px bg-white/80 z-10"
        style={{ top: `${playheadPct}%` }}
      />
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────────

function ModalContent({
  onClose,
  meetingId,
  meetingTitle,
  meetingStartTime,
  meetingEndTime,
  attendees,
  summaryData,
  summaryLoading,
  defaultTab,
  searchQuery,
  setSearchQuery,
  copied,
  handleCopy,
  transcriptLoading,
  transcriptSegments,
  allTranscriptSegments,
  transcriptErrorMsg,
  transcriptItem,
  activeIndex,
  activeLineRef,
  seekTo,
  currentUserProfilePic,
  firstAttendee,
  hasVideo,
  hasAudio,
  recordingItem,
  audioItem,
  videoRef,
  audioRef,
  handleTimeUpdate,
  handleLoadedMetadata,
  speakerStats,
  effectiveDuration,
  currentTime,
  q,
  onListenClick,
  onSummaryUpdate,
  highlights,
  highlightsLoading,
  speakerSaving,
  updateSpeakerLabel,
}: any) {
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  // Include the current user in the picker list (in case they aren't already an attendee)
  const attendeesWithSelf = useMemo<MeetingAttendee[]>(() => {
    const list: MeetingAttendee[] = Array.isArray(attendees) ? [...attendees] : [];
    const selfName = (typeof window !== "undefined" ? localStorage.getItem("userName") : "") || "";
    const selfEmail = (typeof window !== "undefined" ? localStorage.getItem("email") : "") || "";
    if (!selfName && !selfEmail) return list;
    const alreadyPresent = list.some(
      (a) => selfEmail && a.attendeeEmail && a.attendeeEmail.toLowerCase() === selfEmail.toLowerCase()
    );
    if (alreadyPresent) return list;
    return [
      {
        attendeeId: "__self__",
        attendeeName: selfName || selfEmail || "You",
        attendeeEmail: selfEmail,
        attendeeRole: "self",
      },
      ...list,
    ];
  }, [attendees]);

  // Stable colour index per unique speaker label (order of first appearance)
  const speakerColorMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const seg of allTranscriptSegments as SrtSegment[]) {
      const { role, speakerLabel } = parseSpeaker(seg.text);
      const key = role === "you" ? "__you__" : speakerLabel;
      if (!map.has(key)) map.set(key, map.size);
    }
    return map;
  }, [allTranscriptSegments]);

  // Replace "Rep" → "You" and "Participant N" → "Attendee" in AI-generated text
  const replaceParticipantRefs = (text: string): string =>
    text.replace(/\bRep\b/g, "You").replace(/\bParticipant\s+\d+\b/g, "Attendee");

  // T008: Edit state for summary
  const {
    isEditing,
    isSaving,
    editData,
    setEditData,
    savedSummaryData,
    handleEdit,
    handleCancel,
    handleSave,
  } = useMeetingSummaryEdit({
    meetingId,
    summaryData: summaryData ?? null,
    onSummaryUpdate: onSummaryUpdate ?? ((_data: MeetingSummaryData) => {}),
  });

  // Use data from the last successful save for immediate display; fall back to prop
  const displaySummaryData = savedSummaryData ?? summaryData;

  // Resizable panes
  const [leftPaneWidth, setLeftPaneWidth] = useState(45);
  const isDragging = useRef(false);
  const modalBodyRef = useRef<HTMLDivElement>(null);

  // Responsive breakpoint
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Pane resize drag handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !modalBodyRef.current) return;
      const rect = modalBodyRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPaneWidth(Math.max(25, Math.min(75, pct)));
    };
    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  // Keyboard shortcuts (works for both video and audio)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const media = videoRef?.current || audioRef?.current;
      if (!media) return;
      switch (e.key) {
        case " ":
        case "k":
          e.preventDefault();
          media.paused ? media.play() : media.pause();
          break;
        case "ArrowLeft":
          e.preventDefault();
          media.currentTime = Math.max(0, media.currentTime - 5);
          break;
        case "ArrowRight":
          e.preventDefault();
          media.currentTime = Math.min(media.duration || 0, media.currentTime + 5);
          break;
        case "m":
        case "M":
          media.muted = !media.muted;
          break;
        case "f":
        case "F":
          if (hasVideo) {
            const container = videoRef?.current?.closest("[data-video-container]");
            if (container) {
              if (!document.fullscreenElement) (container as HTMLElement).requestFullscreen?.();
              else document.exitFullscreen?.();
            }
          }
          break;
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-background border border-input rounded-xl shadow-2xl flex flex-col overflow-hidden"
        style={{ width: "90vw", height: "90vh" }}
      >
        {/* ── Modal body — two panes ─────────────────────────────────── */}
        <div ref={modalBodyRef} className={cn("flex flex-1 min-h-0", isDesktop ? "flex-row" : "flex-col")}>
          {/* ── Left Pane ──────────────────────────────────────────── */}
          <div
            className={cn(
              "flex flex-col border-input min-h-0 overflow-hidden",
              isDesktop
                ? "shrink-0 border-r"
                : "order-2 flex-1 border-t"
            )}
            style={isDesktop ? { width: `${leftPaneWidth}%` } : undefined}
          >
            {/* Meeting header */}
            <div className="px-5 pt-4 pb-3 border-b border-input shrink-0">
              <h2 className="text-sm font-semibold leading-tight line-clamp-2">
                {meetingTitle || "Meeting Summary & Transcript"}
              </h2>
              <div className="flex items-center gap-3 mt-1.5">
                {meetingStartTime && (
                  <span className="text-xs text-muted-foreground">
                    {formatDateTimeRange(meetingStartTime, meetingEndTime)}
                  </span>
                )}
                {attendees.length > 0 && (
                  <div className="relative group flex items-center gap-1">
                    <div className="flex -space-x-1.5 cursor-pointer">
                      {attendees.slice(0, 3).map((att: MeetingAttendee, i: number) => (
                        <ProfileAvatar
                          key={att.attendeeId || i}
                          src={att.profileImage}
                          name={att.attendeeName}
                          role="speaker"
                          colorIndex={i}
                          size="sm"
                        />
                      ))}
                    </div>
                    {attendees.length > 3 && (
                      <span className="text-[10px] text-muted-foreground ml-1 cursor-pointer">
                        +{attendees.length - 3}
                      </span>
                    )}
                    {/* Hover tooltip */}
                    <div className="absolute left-0 top-full mt-1.5 z-50 hidden group-hover:block">
                      <div className="bg-popover border border-input rounded-lg shadow-lg p-2.5 min-w-[200px]">
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                          Attendees ({attendees.length})
                        </span>
                        <div className="mt-1.5 space-y-1.5">
                          {attendees.map((att: MeetingAttendee, i: number) => (
                            <div key={att.attendeeId || i} className="flex items-center gap-2">
                              <ProfileAvatar
                                src={att.profileImage}
                                name={att.attendeeName}
                                role="speaker"
                                colorIndex={i}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-medium truncate">{att.attendeeName}</p>
                                {att.attendeeEmail && (
                                  <p className="text-[10px] text-muted-foreground truncate">{att.attendeeEmail}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tabs */}
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex flex-col flex-1 min-h-0 overflow-hidden"
            >
              <div className="px-4 pt-2 shrink-0">
                <TabsList className="w-full">
                  <TabsTrigger value="summary" className="flex-1 text-xs">
                    Summary
                  </TabsTrigger>
                  <TabsTrigger value="highlights" className="flex-1 text-xs">
                    Highlights
                  </TabsTrigger>
                  <TabsTrigger value="transcript" className="flex-1 text-xs">
                    Transcript
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Search + Copy bar (hidden while editing summary) */}
              {!isEditing && (
                <div className="flex items-center gap-2 px-4 py-2 shrink-0">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        activeTab === "summary"
                          ? "Search summary…"
                          : activeTab === "highlights"
                            ? "Search highlights…"
                            : "Search transcript…"
                      }
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-muted/50 border border-input rounded-md focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                    />
                  </div>
                  <button
                    onClick={() => handleCopy(activeTab)}
                    className="p-1.5 rounded-md hover:bg-muted transition-colors shrink-0"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <ClipboardCopy className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                  {/* T009: Edit button — hidden via {false &&} guard, kept in source for re-enable */}
                  {false && activeTab === "summary" && displaySummaryData && !summaryLoading && (
                    <button
                      onClick={handleEdit}
                      className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0"
                      title="Edit summary"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>
              )}

              {/* T010: Save/Cancel toolbar — visible only in edit mode */}
              {isEditing && (
                <div className="flex items-center justify-between gap-2 px-4 py-2 shrink-0 border-b border-input">
                  <span className="text-xs text-muted-foreground font-medium">Editing summary</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCancel}
                      className="px-3 py-1 rounded-md text-xs text-muted-foreground hover:bg-muted transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-md text-xs bg-teams-icon-DEFAULT text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Saving…
                        </>
                      ) : (
                        "Save"
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Summary tab */}
              <TabsContent value="summary" className="data-[state=active]:flex flex-col flex-1 min-h-0 mt-0">
                <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
                  {summaryLoading ? (
                    <div className="space-y-3 pt-2">
                      <Skeleton className="h-4 w-3/4 rounded" />
                      <Skeleton className="h-3 w-full rounded" />
                      <Skeleton className="h-3 w-5/6 rounded" />
                      <Skeleton className="h-4 w-2/3 rounded mt-4" />
                      <Skeleton className="h-3 w-full rounded" />
                    </div>
                  ) : isEditing && editData ? (
                    /* T011: Edit mode — render SummaryEditForm */
                    <SummaryEditForm
                      editData={editData}
                      isSaving={isSaving}
                      onChange={(updated) => setEditData(updated)}
                    />
                  ) : displaySummaryData ? (
                    <SummaryTabContent summaryData={displaySummaryData} searchQuery={q} meetingId={meetingId} />
                  ) : (
                    <p className="text-xs text-muted-foreground pt-2">No summary available</p>
                  )}
                </div>
              </TabsContent>

              {/* Highlights tab — categorized AI-extracted call highlights with clickable timestamps */}
              <TabsContent value="highlights" className="data-[state=active]:flex flex-col flex-1 min-h-0 mt-0">
                <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
                  {(() => {
                    const sections: { key: keyof HighlightsData; label: string }[] = [
                      { key: "decisions_made", label: "Decisions Made" },
                      { key: "customer_requirements", label: "Customer Requirements" },
                      { key: "pricing_discussed", label: "Pricing Discussed" },
                      { key: "risks_and_objections", label: "Risks & Objections" },
                      { key: "other_key_signals", label: "Other Key Signals" },
                    ];
                    const hasAny =
                      !!highlights &&
                      sections.some((s) => (highlights[s.key]?.length ?? 0) > 0);
                    const parseTs = (ts?: string): number => {
                      if (!ts) return 0;
                      const [hms, msPart] = ts.split(",");
                      const parts = hms.split(":").map((p: string) => Number(p) || 0);
                      let total = 0;
                      if (parts.length === 3) total = parts[0] * 3600 + parts[1] * 60 + parts[2];
                      else if (parts.length === 2) total = parts[0] * 60 + parts[1];
                      else total = parts[0];
                      return total + (Number(msPart) || 0) / 1000;
                    };
                    if (highlightsLoading) {
                      return (
                        <div className="space-y-3 pt-2">
                          <Skeleton className="h-4 w-1/3 rounded" />
                          <Skeleton className="h-3 w-full rounded" />
                          <Skeleton className="h-3 w-5/6 rounded" />
                          <Skeleton className="h-4 w-1/3 rounded mt-4" />
                          <Skeleton className="h-3 w-full rounded" />
                        </div>
                      );
                    }
                    if (!hasAny) {
                      return (
                        <p className="text-xs text-muted-foreground pt-2">No highlights available</p>
                      );
                    }
                    return (
                      <div className="space-y-4 pt-2">
                        {sections.map(({ key, label }) => {
                          const items: HighlightItem[] = highlights[key] ?? [];
                          if (items.length === 0) return null;
                          return (
                            <div key={key}>
                              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-foreground mb-2">{label}</h3>
                              <ul className="space-y-1.5">
                                {items.map((it) => {
                                  const tsClean = it.timestamp ? it.timestamp.split(",")[0] : null;
                                  return (
                                    <li key={it.id} className="text-xs text-muted-foreground leading-relaxed flex gap-2 items-start">
                                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                                      {tsClean && (
                                        <button
                                          onClick={() => seekTo && seekTo(parseTs(it.timestamp))}
                                          className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums bg-muted hover:bg-muted/70 text-teams-icon-DEFAULT transition-colors"
                                          title="Jump to this point in the recording"
                                        >
                                          {tsClean}
                                        </button>
                                      )}
                                      <div className="min-w-0 flex-1">
                                        <span className="break-words">{replaceParticipantRefs(it.description)}</span>
                                      </div>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </TabsContent>

              {/* Transcript tab */}
              <TabsContent value="transcript" className="data-[state=active]:flex flex-1 min-h-0 mt-0">
              <div className="flex-1 overflow-y-auto">
                {transcriptLoading ? (
                  <div className="p-4 space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <div className="flex gap-2">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-3 w-10" />
                          </div>
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-4/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : transcriptSegments.length > 0 ? (
                  transcriptSegments.map((seg: SrtSegment, i: number) => {
                    const realIdx = allTranscriptSegments.indexOf(seg);
                    const isActive = realIdx === activeIndex;
                    const { role, name: parsedName, speakerLabel: rawSpeakerLabel, displayText } = parseSpeaker(seg.text);
                    const speakerLabel = role === "you" ? "You" : (parsedName || "Attendee");
                    const avatarSrc = role === "you" ? currentUserProfilePic : null;
                    const colorKey = role === "you" ? "__you__" : rawSpeakerLabel;
                    const speakerColorIndex = speakerColorMap.get(colorKey) ?? 0;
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
                        <ProfileAvatar
                          src={avatarSrc}
                          name={speakerLabel}
                          role={role}
                          colorIndex={speakerColorIndex}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <SpeakerLabelPicker
                              label={speakerLabel}
                              speakerLabel={rawSpeakerLabel}
                              attendees={attendeesWithSelf}
                              saving={speakerSaving}
                              onSelect={(sl, name) => void updateSpeakerLabel(sl, name)}
                              className={role === "you"
                                ? "text-teams-icon-DEFAULT"
                                : SPEAKER_LABEL_COLORS[speakerColorIndex % SPEAKER_LABEL_COLORS.length]}
                            />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {formatTime(seg.start)}
                            </span>
                          </div>
                          {isActive ? (() => {
                            const words = displayText.split(" ");
                            const segDuration = Math.max(seg.end - seg.start, 0.01);
                            const elapsed = Math.max(currentTime - seg.start, 0);
                            const fraction = Math.min(elapsed / segDuration, 1);
                            const spokenCount = Math.floor(fraction * words.length);
                            return (
                              <span className="text-xs leading-relaxed font-medium">
                                {words.map((word: string, wi: number) => (
                                  <span
                                    key={wi}
                                    className={cn(
                                      "transition-all duration-100",
                                      wi < spokenCount
                                        ? "text-foreground"
                                        : wi === spokenCount
                                        ? "text-teams-icon-DEFAULT bg-teams-icon-DEFAULT/20 rounded px-0.5 py-px -mx-0.5"
                                        : "text-muted-foreground/50"
                                    )}
                                  >
                                    {word}{wi < words.length - 1 ? " " : ""}
                                  </span>
                                ))}
                              </span>
                            );
                          })() : (
                            <span className="text-xs leading-relaxed text-muted-foreground">
                              {displayText}
                            </span>
                          )}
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
              <TranscriptMiniMap
                segments={allTranscriptSegments}
                totalDuration={effectiveDuration}
                currentTime={currentTime}
                onSeek={seekTo}
              />
              </TabsContent>
            </Tabs>
          </div>

          {/* ── Resize Handle (desktop only) ───────────────────────── */}
          {isDesktop && (
            <div
              className="hidden lg:flex items-center w-1.5 cursor-col-resize hover:bg-teams-icon-DEFAULT/10 transition-colors shrink-0 group/handle"
              onMouseDown={() => {
                isDragging.current = true;
                document.body.style.cursor = "col-resize";
                document.body.style.userSelect = "none";
              }}
            >
              <div className="w-0.5 h-8 bg-muted-foreground/20 group-hover/handle:bg-teams-icon-DEFAULT/50 rounded-full mx-auto transition-colors" />
            </div>
          )}

          {/* ── Right Pane ─────────────────────────────────────────── */}
          <div className={cn(
            "flex flex-col flex-1 min-h-0 overflow-y-auto",
            !isDesktop && "order-1 max-h-[40vh] shrink-0 flex-none"
          )}>
            {/* Close button */}
            <div className="flex justify-end px-4 pt-3 shrink-0">
              <button
                onClick={onClose}
                className="p-1 rounded-md hover:bg-muted transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Players */}
            <div className="flex flex-col gap-3 px-4 pb-3">
              {hasVideo && (() => {
                const activeSeg = activeIndex >= 0 && allTranscriptSegments[activeIndex]
                  ? parseSpeaker(allTranscriptSegments[activeIndex].text).displayText
                  : undefined;
                return (
                  <CustomVideoPlayer
                    videoRef={videoRef}
                    src={recordingItem!.url!}
                    currentTime={currentTime}
                    duration={effectiveDuration}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    activeSegmentText={activeSeg}
                    transcriptSegments={allTranscriptSegments}
                  />
                );
              })()}
              {hasAudio && (
                <AudioWaveform
                  audioRef={audioRef}
                  src={audioItem!.url!}
                  currentTime={currentTime}
                  duration={effectiveDuration}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  transcriptSegments={allTranscriptSegments}
                />
              )}
              {!hasVideo && !hasAudio && (
                <p className="text-xs text-muted-foreground">No recording available</p>
              )}
            </div>

            {/* Speaker Participation Bars */}
            {speakerStats.length > 0 && (() => {
              const activeSpeakerKey = speakerStats.find((s: SpeakerStats) =>
                s.segments.some((seg) => currentTime >= seg.start && currentTime < seg.end)
              );
              const activeKey = activeSpeakerKey ? `${activeSpeakerKey.role}::${activeSpeakerKey.name}` : null;

              const playFromSpeaker = (stats: SpeakerStats) => {
                // Find next segment after currentTime, or fall back to first
                const next = stats.segments.find((seg) => seg.start >= currentTime)
                  ?? stats.segments[0];
                if (!next) return;
                seekTo(next.start);
                videoRef?.current?.play();
                audioRef?.current?.play();
              };

              return (
                <div className="flex flex-col gap-4 px-4 pt-2 pb-4 border-t border-input">
                  <span className="text-xs font-medium text-muted-foreground">Speaker participation</span>
                  {speakerStats.map((stats: SpeakerStats, i: number) => {
                    const key = `${stats.role}::${stats.name}`;
                    const isSpeaking = key === activeKey;
                    const avatarSrc = stats.role === "you" ? currentUserProfilePic : null;
                    const displayName = stats.role === "you" ? "You" : (stats.name || "Attendee");
                    return (
                      <div key={key} className={cn("space-y-1.5 transition-opacity", !activeKey || isSpeaking ? "opacity-100" : "opacity-50")}>
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <ProfileAvatar
                              src={avatarSrc}
                              name={displayName}
                              role={stats.role}
                              colorIndex={i}
                              size="md"
                            />
                            {isSpeaking && (
                              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-background" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className={cn("text-xs font-medium", isSpeaking && "text-foreground")}>
                              {displayName}
                            </span>
                            <span className="text-[10px] text-muted-foreground ml-2">
                              {stats.percentage}% · {formatDuration(stats.totalSeconds)}
                            </span>
                          </div>
                          <button
                            onClick={() => playFromSpeaker(stats)}
                            className="p-1.5 rounded-md hover:bg-muted transition-colors shrink-0"
                            title={`Jump to ${stats.role === "you" ? "your" : `${displayName}'s`} next line`}
                          >
                            <Play className="w-3.5 h-3.5 text-teams-icon-DEFAULT fill-teams-icon-DEFAULT" />
                          </button>
                        </div>
                        <SpeakerTimeline stats={stats} totalDuration={effectiveDuration} colorIndex={i} currentTime={currentTime} />
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Summary Tab Content ──────────────────────────────────────────────────────

function SummaryTabContent({
  summaryData,
  searchQuery,
  meetingId,
}: {
  summaryData: MeetingSummaryData;
  searchQuery: string;
  meetingId: string | undefined;
}) {
  const q = searchQuery.toLowerCase();

  const filterList = (items: string[] | undefined) =>
    q ? (items || []).filter((item) => item.toLowerCase().includes(q)) : (items || []);

  const matchesOverview = !q ||
    (summaryData.overview || "").toLowerCase().includes(q) ||
    (summaryData.overview_points || []).some((p) => p.toLowerCase().includes(q));
  const matchesPurpose = !q || (summaryData.meeting_purpose?.objective || "").toLowerCase().includes(q);
  const matchesTimeline = !q ||
    (summaryData.timeline_and_urgency?.timeline || "").toLowerCase().includes(q) ||
    (summaryData.timeline_and_urgency?.urgency || "").toLowerCase().includes(q);
  const matchesSentiment = !q || (summaryData.sentiment_analysis?.details || "").toLowerCase().includes(q);

  const keyTakeaways = filterList(summaryData.key_takeaways);
  const keyTakeawayDiscussions = q
    ? (summaryData.key_takeaway_discussion || []).filter(
        (it) =>
          (it.takeaway || "").toLowerCase().includes(q) ||
          (it.discussion || "").toLowerCase().includes(q)
      )
    : summaryData.key_takeaway_discussion || [];
  const demoHighlights = filterList(summaryData.meeting_demo_highlights);
  const topics = filterList(summaryData.topics_discussed);
  const painPoints = filterList(summaryData.pain_points_and_outcomes?.pain_points);
  const desiredOutcomes = filterList(summaryData.pain_points_and_outcomes?.desired_outcomes);
  const likedMost = filterList(summaryData.attendee_initial_reaction?.liked_most);
  const concerns = filterList(summaryData.attendee_initial_reaction?.concerns);
  const feedback = filterList(summaryData.feedback);
  const unansweredQs = filterList(summaryData.unanswered_questions);

  const actionItems = q
    ? (summaryData.action_item || []).filter(
        (a) => a.task.toLowerCase().includes(q) || a.sentence.toLowerCase().includes(q)
      )
    : summaryData.action_item || [];

  const myActions = q
    ? (summaryData.next_steps?.my_actions || []).filter((a) => a.description.toLowerCase().includes(q))
    : summaryData.next_steps?.my_actions || [];
  const customerActions = q
    ? (summaryData.next_steps?.customer_actions || []).filter((a) => a.description.toLowerCase().includes(q))
    : summaryData.next_steps?.customer_actions || [];
  const unknownActions = q
    ? (summaryData.next_steps?.unknown_actions || []).filter((a) => a.description.toLowerCase().includes(q))
    : summaryData.next_steps?.unknown_actions || [];
  const hasNextSteps = myActions.length > 0 || customerActions.length > 0 || unknownActions.length > 0;

  const stakeholders = q
    ? (summaryData.stakeholders || []).filter(
        (s) => s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q)
      )
    : summaryData.stakeholders || [];

  const smallTalk = q
    ? (summaryData.small_talk || []).filter(
        (t) =>
          (t.topic || "").toLowerCase().includes(q) ||
          (t.question || "").toLowerCase().includes(q) ||
          (t.answer || "").toLowerCase().includes(q)
      )
    : summaryData.small_talk || [];

  const competitorTalks = q
    ? (summaryData.competitor_talks || []).filter(
        (c) =>
          (c.competitor_name || "").toLowerCase().includes(q) ||
          (c.summary || "").toLowerCase().includes(q)
      )
    : summaryData.competitor_talks || [];

  const hasContent =
    matchesOverview || matchesPurpose || keyTakeaways.length > 0 ||
    keyTakeawayDiscussions.length > 0 || demoHighlights.length > 0 ||
    topics.length > 0 || painPoints.length > 0 || desiredOutcomes.length > 0 ||
    matchesTimeline || likedMost.length > 0 || concerns.length > 0 || feedback.length > 0 ||
    matchesSentiment || actionItems.length > 0 || hasNextSteps || stakeholders.length > 0 ||
    unansweredQs.length > 0 || smallTalk.length > 0 || competitorTalks.length > 0;

  if (!hasContent && q) {
    return <p className="text-xs text-muted-foreground pt-2">No results for "{searchQuery}"</p>;
  }

  return (
    <div className="space-y-5 pt-1">
      {/* Overview */}
      {matchesOverview && (summaryData.overview_points?.length > 0 || summaryData.overview) && (
        <SummarySection icon={<BarChart3 className="w-3.5 h-3.5" />} title="Overview">
          {summaryData.overview && (
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">{summaryData.overview}</p>
          )}
          {summaryData.overview_points?.length > 0 && (
            <ul className="space-y-1.5">
              {summaryData.overview_points.map((point, i) => (
                <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                  <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </SummarySection>
      )}

      {/* Meeting Purpose */}
      {matchesPurpose && summaryData.meeting_purpose?.objective && (
        <SummarySection icon={<Target className="w-3.5 h-3.5" />} title="Meeting Purpose">
          {summaryData.meeting_purpose.type && (
            <span className="inline-block text-[11px] bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full mb-2">
              {summaryData.meeting_purpose.type}
            </span>
          )}
          <p className="text-xs text-muted-foreground leading-relaxed">{summaryData.meeting_purpose.objective}</p>
        </SummarySection>
      )}

      {/* Key Takeaways */}
      {keyTakeaways.length > 0 && (
        <SummarySection icon={<Lightbulb className="w-3.5 h-3.5" />} title="Key Takeaways">
          <ul className="space-y-1.5">
            {keyTakeaways.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* Key Takeaway Discussions — paired takeaway + discussion */}
      {keyTakeawayDiscussions.length > 0 && (
        <SummarySection icon={<MessageSquare className="w-3.5 h-3.5" />} title="Key Takeaway Discussions">
          <div className="space-y-3">
            {keyTakeawayDiscussions.map((item, i) => (
              <div key={i} className="rounded-md border border-input/60 bg-muted/30 px-3 py-2">
                <p className="text-xs font-medium text-foreground leading-snug mb-1">
                  {item.takeaway}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.discussion}
                </p>
              </div>
            ))}
          </div>
        </SummarySection>
      )}

      {/* Demo Highlights */}
      {demoHighlights.length > 0 && (
        <SummarySection icon={<Star className="w-3.5 h-3.5" />} title="Demo Highlights">
          <ul className="space-y-1.5">
            {demoHighlights.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* Topics Discussed */}
      {topics.length > 0 && (
        <SummarySection icon={<MessageSquare className="w-3.5 h-3.5" />} title="Topics Discussed">
          <div className="flex flex-wrap gap-1.5">
            {topics.map((topic, i) => (
              <span key={i} className="text-[11px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                {topic}
              </span>
            ))}
          </div>
        </SummarySection>
      )}

      {/* Pain Points & Outcomes */}
      {(painPoints.length > 0 || desiredOutcomes.length > 0) && (
        <SummarySection icon={<AlertCircle className="w-3.5 h-3.5" />} title="Pain Points & Outcomes">
          <div className="space-y-3">
            {painPoints.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Pain Points</p>
                <ul className="space-y-1.5">
                  {painPoints.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                      <span className="text-amber-500 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {desiredOutcomes.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Desired Outcomes</p>
                <ul className="space-y-1.5">
                  {desiredOutcomes.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                      <span className="text-green-500 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </SummarySection>
      )}

      {/* Timeline & Urgency */}
      {matchesTimeline && (summaryData.timeline_and_urgency?.timeline || summaryData.timeline_and_urgency?.urgency) && (
        <SummarySection icon={<Clock3 className="w-3.5 h-3.5" />} title="Timeline & Urgency">
          <div className="space-y-2">
            {summaryData.timeline_and_urgency?.timeline && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1">Timeline</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{summaryData.timeline_and_urgency.timeline}</p>
              </div>
            )}
            {summaryData.timeline_and_urgency?.urgency && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1">Urgency</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{summaryData.timeline_and_urgency.urgency}</p>
              </div>
            )}
          </div>
        </SummarySection>
      )}

      {/* Attendee Reactions */}
      {(likedMost.length > 0 || concerns.length > 0) && (
        <SummarySection icon={<ThumbsUp className="w-3.5 h-3.5" />} title="Attendee Reactions">
          <div className="space-y-3">
            {likedMost.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Liked Most</p>
                <ul className="space-y-1.5">
                  {likedMost.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                      <span className="text-green-500 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {concerns.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Concerns</p>
                <ul className="space-y-1.5">
                  {concerns.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                      <span className="text-amber-500 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </SummarySection>
      )}

      {/* Feedback */}
      {feedback.length > 0 && (
        <SummarySection icon={<MessageCircle className="w-3.5 h-3.5" />} title="Feedback">
          <ul className="space-y-1.5">
            {feedback.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* Sentiment Analysis */}
      {matchesSentiment && summaryData.sentiment_analysis?.sentiment && (
        <SummarySection icon={<BarChart3 className="w-3.5 h-3.5" />} title="Sentiment">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                summaryData.sentiment_analysis.sentiment === "positive"
                  ? "bg-green-100 text-green-700"
                  : summaryData.sentiment_analysis.sentiment === "negative"
                  ? "bg-red-100 text-red-700"
                  : "bg-amber-100 text-amber-700"
              }`}>
                {summaryData.sentiment_analysis.sentiment}
              </span>
              {summaryData.sentiment_analysis.emotion_level && (
                <span className="text-[11px] text-muted-foreground">
                  Emotion: {summaryData.sentiment_analysis.emotion_level}%
                </span>
              )}
            </div>
            {summaryData.sentiment_analysis.emotion_level && (
              <div className="w-full bg-muted rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${
                    summaryData.sentiment_analysis.sentiment === "positive"
                      ? "bg-green-500"
                      : summaryData.sentiment_analysis.sentiment === "negative"
                      ? "bg-red-500"
                      : "bg-amber-500"
                  }`}
                  style={{
                    width: `${Math.min(parseInt(summaryData.sentiment_analysis.emotion_level) || 0, 100)}%`,
                  }}
                />
              </div>
            )}
            {summaryData.sentiment_analysis.details && (
              <p className="text-xs text-muted-foreground leading-relaxed">{summaryData.sentiment_analysis.details}</p>
            )}
          </div>
        </SummarySection>
      )}

      {/* Action Items */}
      {actionItems.length > 0 && (
        <SummarySection icon={<ListChecks className="w-3.5 h-3.5" />} title="Action Items">
          <ul className="space-y-1.5">
            {actionItems.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{item.task}</span>
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* Next Steps */}
      {hasNextSteps && (
        <SummarySection icon={<CheckCircle2 className="w-3.5 h-3.5" />} title="Next Steps">
          <div className="space-y-3">
            {myActions.length > 0 && (
              <div>
                <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 mb-1.5">My Actions</span>
                <ul className="space-y-2.5">
                  {myActions.map((action, i) => (
                    <li key={i} className="group text-xs leading-relaxed space-y-0.5">
                      <div className="flex items-start gap-2">
                        {action.completed != null && (
                          <span className={cn("mt-0.5 shrink-0", action.completed ? "text-green-500" : "text-muted-foreground/40")}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        {action.completed == null && <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>}
                        <span className={cn("flex-1", action.completed && "line-through text-muted-foreground/60")}>
                          {action.description}
                          {action.due_date && (
                            <span className="text-muted-foreground/70 ml-1 no-underline" style={{textDecoration:"none"}}>· {action.due_date}</span>
                          )}
                        </span>
                        {action.priority && (
                          <span className={cn("shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                            action.priority === "Urgent" ? "bg-red-100 text-red-700" :
                            action.priority === "High" ? "bg-orange-100 text-orange-700" :
                            "bg-gray-100 text-gray-600"
                          )}>{action.priority}</span>
                        )}
                      </div>
                      {action.rationale && (
                        <p className="hidden group-hover:block text-[11px] text-muted-foreground ml-5 italic">{action.rationale}</p>
                      )}
                      {action.evidence && (
                        <p className="text-[11px] text-muted-foreground/80 ml-5 border-l-2 border-muted pl-2 italic">{action.evidence}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {customerActions.length > 0 && (
              <div>
                <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 mb-1.5">Customer Actions</span>
                <ul className="space-y-2.5">
                  {customerActions.map((action, i) => (
                    <li key={i} className="group text-xs leading-relaxed space-y-0.5">
                      <div className="flex items-start gap-2">
                        {action.completed != null && (
                          <span className={cn("mt-0.5 shrink-0", action.completed ? "text-green-500" : "text-muted-foreground/40")}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        {action.completed == null && <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>}
                        <span className={cn("flex-1", action.completed && "line-through text-muted-foreground/60")}>
                          {action.description}
                          {action.due_date && (
                            <span className="text-muted-foreground/70 ml-1 no-underline" style={{textDecoration:"none"}}>· {action.due_date}</span>
                          )}
                        </span>
                        {action.priority && (
                          <span className={cn("shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                            action.priority === "Urgent" ? "bg-red-100 text-red-700" :
                            action.priority === "High" ? "bg-orange-100 text-orange-700" :
                            "bg-gray-100 text-gray-600"
                          )}>{action.priority}</span>
                        )}
                      </div>
                      {action.rationale && (
                        <p className="hidden group-hover:block text-[11px] text-muted-foreground ml-5 italic">{action.rationale}</p>
                      )}
                      {action.evidence && (
                        <p className="text-[11px] text-muted-foreground/80 ml-5 border-l-2 border-muted pl-2 italic">{action.evidence}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {unknownActions.length > 0 && (
              <div>
                <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground mb-1.5">Other Actions</span>
                <ul className="space-y-2.5">
                  {unknownActions.map((action, i) => (
                    <li key={i} className="group text-xs leading-relaxed space-y-0.5">
                      <div className="flex items-start gap-2">
                        {action.completed != null && (
                          <span className={cn("mt-0.5 shrink-0", action.completed ? "text-green-500" : "text-muted-foreground/40")}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        {action.completed == null && <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>}
                        <span className={cn("flex-1", action.completed && "line-through text-muted-foreground/60")}>
                          {action.description}
                          {action.due_date && (
                            <span className="text-muted-foreground/70 ml-1 no-underline" style={{textDecoration:"none"}}>· {action.due_date}</span>
                          )}
                        </span>
                        {action.priority && (
                          <span className={cn("shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                            action.priority === "Urgent" ? "bg-red-100 text-red-700" :
                            action.priority === "High" ? "bg-orange-100 text-orange-700" :
                            "bg-gray-100 text-gray-600"
                          )}>{action.priority}</span>
                        )}
                      </div>
                      {action.rationale && (
                        <p className="hidden group-hover:block text-[11px] text-muted-foreground ml-5 italic">{action.rationale}</p>
                      )}
                      {action.evidence && (
                        <p className="text-[11px] text-muted-foreground/80 ml-5 border-l-2 border-muted pl-2 italic">{action.evidence}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </SummarySection>
      )}

      {/* Stakeholders */}
      {stakeholders.length > 0 && (
        <SummarySection icon={<Users className="w-3.5 h-3.5" />} title="Stakeholders">
          <div className="space-y-2">
            {stakeholders.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-[10px] shrink-0">
                  {s.name ? s.name.split(" ").map((n) => n[0]).join("").slice(0, 2) : "?"}
                </div>
                <div>
                  <p className="text-xs font-medium leading-tight">{s.name}</p>
                  <p className="text-[11px] text-muted-foreground">{s.role}</p>
                </div>
              </div>
            ))}
          </div>
        </SummarySection>
      )}

      {/* Signals — competitor mentions & objections (C9A14F2B) */}
      <SignalsTabContent
        callId={meetingId}
        currentUserId={localStorage.getItem("userId") ?? undefined}
        meetingInProgress={false}
      />

      {/* Unanswered Questions */}
      {unansweredQs.length > 0 && (
        <SummarySection icon={<HelpCircle className="w-3.5 h-3.5" />} title="Unanswered Questions">
          <ul className="space-y-1.5">
            {unansweredQs.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-amber-500 mt-0.5 shrink-0">•</span>
                <span>"{item}"</span>
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* Small Talk */}
      {smallTalk.length > 0 && (
        <SummarySection icon={<MessageSquare className="w-3.5 h-3.5" />} title="Small Talk">
          <div className="space-y-2">
            {smallTalk.map((t, i) => (
              <div key={i} className="bg-muted/50 rounded-md p-2 space-y-1">
                {t.topic && (
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-1.5 py-0.5 rounded-full">
                      {t.topic}
                    </span>
                    {t.sentiment && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        t.sentiment === "positive" ? "bg-green-100 text-green-700" :
                        t.sentiment === "negative" ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {t.sentiment}
                      </span>
                    )}
                  </div>
                )}
                {t.question && <p className="text-xs text-muted-foreground">Q: {t.question}</p>}
                {t.answer && t.answer !== t.question && (
                  <p className="text-xs text-muted-foreground">A: {t.answer}</p>
                )}
              </div>
            ))}
          </div>
        </SummarySection>
      )}

      {/* Competitor Mentions */}
      {competitorTalks.length > 0 && (
        <SummarySection icon={<Building2 className="w-3.5 h-3.5" />} title="Competitor Mentions">
          <div className="space-y-2">
            {competitorTalks.map((c, i) => (
              <div key={i} className="bg-muted/50 rounded-md p-2">
                {c.competitor_name && (
                  <span className="inline-block text-[11px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mb-1">
                    {c.competitor_name}
                  </span>
                )}
                <p className="text-xs text-muted-foreground">{c.summary}</p>
              </div>
            ))}
          </div>
        </SummarySection>
      )}
    </div>
  );
}

function SummarySection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-teams-icon-DEFAULT">{icon}</span>
        <span className="text-xs font-semibold">{title}</span>
      </div>
      {children}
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
