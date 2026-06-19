import { useState } from "react";
import type { PrepSummary, RecordingDisplayState } from "@/types";
import {
  AlertTriangle,
  BookOpen,
  FileText,
  HelpCircle,
  ListChecks,
  Loader2,
  Maximize2,
  MessageSquare,
  MicOff,
  Plus,
  Radio,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface MeetingPreparationCardProps {
  title: string;
  data: PrepSummary | null;
  loading: boolean;
  error?: Error | null;
  meetingCount?: number | null;
  processing?: boolean;
  context?: "deal" | "meeting";
  hasDeal?: boolean;
  isRecording?: boolean;
  onModalOpen?: () => void;
  emptyAction?: { label: string; onClick: () => void };
}

export function MeetingPreparationCard({
  title,
  data,
  loading,
  error,
  meetingCount,
  processing = false,
  context = "meeting",
  hasDeal = false,
  isRecording = false,
  onModalOpen,
  emptyAction,
}: MeetingPreparationCardProps) {
  const [prepModalOpen, setPrepModalOpen] = useState(false);

  const overview = data?.overview ?? [];
  const openActionItems = data?.open_action_items ?? [];
  const unansweredQuestions = data?.unanswered_questions ?? [];
  const talkingPoints = data?.talking_points ?? [];
  const watchOuts = data?.watch_outs ?? [];

  const formatDue = (iso: string | null) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const hasPrep =
    overview.length > 0 ||
    openActionItems.length > 0 ||
    unansweredQuestions.length > 0 ||
    talkingPoints.length > 0 ||
    watchOuts.length > 0;

  const recordingState: RecordingDisplayState = hasPrep
    ? "ready"
    : isRecording
    ? "in_progress"
    : processing
    ? "processing"
    : context === "deal"
    ? "not_recorded_aggregate"
    : "not_recorded_single";

  const recordingMessage: Record<Exclude<RecordingDisplayState, "ready">, { icon: JSX.Element; text: string }> = {
    in_progress: {
      icon: <Radio className="w-6 h-6 text-red-500 animate-pulse" />,
      text: "Meeting in progress — summary will be available after it ends",
    },
    processing: {
      icon: <Loader2 className="w-6 h-6 text-teams-icon-DEFAULT animate-spin" />,
      text: "This meeting recording is being processed",
    },
    not_recorded_single: {
      icon: <MicOff className="w-6 h-6 opacity-40" />,
      text: "This meeting was not recorded",
    },
    not_recorded_aggregate: {
      icon: <MicOff className="w-6 h-6 opacity-40" />,
      text: "None of the meetings were recorded",
    },
  };

  const handleOpenModal = () => {
    onModalOpen?.();
    setPrepModalOpen(true);
  };

  const PrepSummarySections = () => (
    <div className="space-y-4">
      {overview.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <BookOpen className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
            <span className="text-xs font-semibold">Overview</span>
          </div>
          <ul className="space-y-1">
            {overview.map((item, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {openActionItems.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <ListChecks className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
            <span className="text-xs font-semibold">Open Action Items</span>
          </div>
          <ul className="space-y-2">
            {openActionItems.map((it, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex flex-wrap items-start gap-2 px-3 py-2 rounded-md border border-input/50 bg-muted/30">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span className="flex-1 min-w-0 break-words">{it.text}</span>
                <span
                  className={cn(
                    "text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                    it.owner === "rep"
                      ? "bg-[#6264A7]/15 text-[#6264A7]"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {it.owner === "rep"
                    ? (typeof window !== "undefined" && localStorage.getItem("userName")) || "Rep"
                    : "Customer"}
                </span>
                {it.due_date && (
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    Due {formatDue(it.due_date)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {unansweredQuestions.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
            <span className="text-xs font-semibold">Unanswered Questions</span>
          </div>
          <ul className="space-y-1">
            {unansweredQuestions.map((q, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {talkingPoints.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
            <span className="text-xs font-semibold">Talking Points</span>
          </div>
          <ul className="space-y-1">
            {talkingPoints.map((p, i) => (
              <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {watchOuts.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-semibold">Watch Outs</span>
          </div>
          <ul className="space-y-1.5">
            {watchOuts.map((w, i) => (
              <li
                key={i}
                className="text-xs leading-relaxed flex gap-2 px-3 py-2 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
              >
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                <span className="flex-1 break-words">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="mb-0 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h2 className="text-xs font-semibold flex-1">{title}</h2>
          {meetingCount != null && (
            <span
              className="inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-accent/10 text-teams-accent border border-teams-accent/30"
              title={`Based on ${meetingCount} meeting${meetingCount !== 1 ? "s" : ""}`}
            >
              {meetingCount}
            </span>
          )}
          {hasPrep && !error && recordingState === "ready" && (
            <button
              onClick={handleOpenModal}
              className="p-1 rounded-md hover:bg-muted transition-colors"
              aria-label={`Open ${title}`}
              title={`Open full ${title.toLowerCase()} summary`}
            >
              <Maximize2 className="w-4 h-4 text-teams-icon-DEFAULT" />
            </button>
          )}
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center py-4 gap-2 text-muted-foreground">
            <FileText className="w-6 h-6 opacity-40" />
            <p className="text-xs italic">Failed to load meeting intelligence</p>
          </div>
        ) : loading && !data ? (
          <div className="space-y-2">
            <Skeleton className="h-3 w-1/3 rounded" />
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-5/6 rounded" />
            <Skeleton className="h-3 w-1/4 rounded mt-3" />
            <Skeleton className="h-3 w-3/4 rounded" />
          </div>
        ) : (recordingState === "in_progress" || recordingState === "processing") ? (
          <div className="flex flex-col items-center justify-center py-4 gap-2 text-muted-foreground">
            {recordingMessage[recordingState].icon}
            <p className="text-xs italic text-center">{recordingMessage[recordingState].text}</p>
          </div>
        ) : hasPrep ? (
          <div className="space-y-3">
            {overview.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-semibold">Overview</span>
                </div>
                <ul className="space-y-1">
                  {overview.slice(0, 2).map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-2">
                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {openActionItems.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-teams-icon-DEFAULT" />
                  <span className="text-xs font-semibold">Action Items</span>
                </div>
                <ul className="space-y-1">
                  {openActionItems.slice(0, 2).map((it, i) => (
                    <li key={i} className="text-xs text-muted-foreground leading-relaxed flex gap-2 line-clamp-1">
                      <span className="text-teams-icon-DEFAULT mt-0.5 shrink-0">•</span>
                      <span>{it.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              onClick={handleOpenModal}
              className="text-xs text-teams-icon-DEFAULT hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              View full {title.toLowerCase()} summary…
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 gap-2">
            <p className="text-xs text-muted-foreground italic text-center">
              {hasDeal
                ? "No previous meeting data available for this deal yet."
                : "Not linked to a deal — no prior context available."}
            </p>
            {emptyAction && (
              <button
                onClick={emptyAction.onClick}
                className="inline-flex items-center gap-1.5 text-xs text-teams-icon-DEFAULT hover:underline"
              >
                <Plus className="w-3 h-3" />
                {emptyAction.label}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Full summary modal */}
      <Dialog open={prepModalOpen} onOpenChange={setPrepModalOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
              <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
              {title}
            </DialogTitle>
          </DialogHeader>
          <div className="pt-2">
            <PrepSummarySections />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default MeetingPreparationCard;
