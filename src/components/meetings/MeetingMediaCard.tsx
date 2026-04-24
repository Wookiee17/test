import { useState, useEffect } from "react";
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

export function MeetingMediaCard({ meetingId }: MeetingMediaCardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeetingMediaData | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!meetingId) {
      setLoading(false);
      return;
    }

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchMediaData = async () => {
      try {
        const response = await fetch(
          `${MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID=${meetingId}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken,
            },
          }
        );

        if (cancelled) return;

        if (!response.ok) {
          setData({ transcript: null, audio: null, recording: null });
          setLoading(false);
          return;
        }

        const json: MeetingMediaApiResponse = await response.json();
        if (cancelled) return;

        if (json.success && json.data) {
          setData(json.data);
        } else {
          setData({ transcript: null, audio: null, recording: null });
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMediaData();

    return () => {
      cancelled = true;
    };
  }, [meetingId]);

  const transcriptItem = data?.transcript ?? null;
  const audioItem = data?.audio ?? null;
  const recordingItem = data?.recording ?? null;

  const hasAudio = audioItem?.status === "ready" && !!audioItem.url;
  const hasVideo = recordingItem?.status === "ready" && !!recordingItem.url;
  const hasRecording = hasAudio || hasVideo;

  return (
    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
      {/* Card header */}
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
                Open <ExternalLink className="w-3 h-3" />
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
                className={cn(
                  "flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline transition-colors"
                )}
                aria-label={expanded ? "Collapse recording" : "Expand recording"}
              >
                {expanded ? (
                  <>Collapse <ChevronUp className="w-3 h-3" /></>
                ) : (
                  <>Play <ChevronDown className="w-3 h-3" /></>
                )}
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">Not available</span>
            )}
          </div>

          {/* Expanded media panel */}
          {expanded && hasRecording && (
            <div className="mt-1 space-y-3 border-t border-input pt-3">
              {hasVideo && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <Video className="w-3 h-3" /> Video
                  </p>
                  <div className="rounded-md overflow-hidden bg-black dark:bg-black">
                    <video
                      key={recordingItem!.url!}
                      controls
                      preload="metadata"
                      className="w-full max-h-64"
                    >
                      <source src={recordingItem!.url!} />
                      Your browser does not support video playback.
                    </video>
                  </div>
                </div>
              )}

              {hasAudio && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <Headphones className="w-3 h-3" /> Audio
                  </p>
                  <audio
                    key={audioItem!.url!}
                    controls
                    preload="metadata"
                    className="w-full"
                  >
                    <source src={audioItem!.url!} />
                    Your browser does not support audio playback.
                  </audio>
                </div>
              )}
            </div>
          )}

          {expanded && !hasRecording && (
            <div className="mt-1 border-t border-input pt-3">
              <p className="text-xs text-muted-foreground">No recording available</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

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
