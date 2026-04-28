import { useState, useEffect } from "react";
import {
  AlertCircle,
  Book,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import type {
  PlaybookScorecardResponse,
  ScorecardStage,
  ScorecardQuestion,
} from "@/types/index";

interface PlaybookScorecardCardProps {
  companyId: string | undefined;
  dealId: string | null;
}

// --- answerState label/style helpers ---

function getStatusLabel(answerState: number): string {
  if (answerState === 2) return "Good to go";
  if (answerState === 1) return "Partially answered";
  return "Not answered";
}

function getStatusClasses(answerState: number): string {
  if (answerState === 2)
    return "border border-green-300 bg-green-100 text-green-800";
  if (answerState === 1)
    return "border border-amber-300 bg-amber-100 text-amber-800";
  return "border border-red-300 bg-red-100 text-red-800";
}

// --- Sub-components ---

function StageRow({
  stage,
  isSelected,
  onClick,
}: {
  stage: ScorecardStage;
  isSelected: boolean;
  onClick: () => void;
}) {
  const isComplete = stage.answeredQuestions === stage.totalQuestions;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-3 py-2 flex items-center justify-between gap-2 hover:bg-muted/60 transition-colors",
        isSelected && "bg-muted border-l-2 border-teams-icon-DEFAULT"
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        {isComplete ? (
          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
        )}
        <span className="text-xs font-medium truncate">{stage.stageName}</span>
      </div>
      <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
        {stage.answeredQuestions} / {stage.totalQuestions}
      </span>
    </button>
  );
}

function QuestionRow({ question }: { question: ScorecardQuestion }) {
  return (
    <div className="p-3 rounded-md border border-input">
      <div className="flex items-start gap-2">
        {question.answerFound ? (
          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
        ) : (
          <HelpCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        )}
        <span
          className={cn(
            "text-xs",
            question.answerFound ? "line-through text-muted-foreground" : "font-medium"
          )}
        >
          {question.questionText}
        </span>
      </div>

      {question.answerText && (
        <p className="mt-1.5 ml-6 text-xs text-muted-foreground leading-relaxed">
          {question.answerText}
        </p>
      )}

      <div className="mt-2 ml-6">
        <span
          className={cn(
            "px-2 py-0.5 text-[10px] leading-none font-medium rounded-full pointer-events-none cursor-default",
            getStatusClasses(question.answerState)
          )}
        >
          {getStatusLabel(question.answerState)}
        </span>
      </div>
    </div>
  );
}

// --- Loading skeleton ---

function ScorecardSkeleton() {
  return (
    <div className="bg-card rounded-lg p-6 border border-input mt-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-4 h-4" />
          <Skeleton className="w-32 h-4" />
        </div>
        <Skeleton className="w-20 h-5 rounded-full" />
      </div>
      <div className="flex gap-4">
        <div className="w-1/3 space-y-2 border-r border-input pr-4">
          <Skeleton className="w-full h-8" />
          <Skeleton className="w-full h-8" />
          <Skeleton className="w-full h-8" />
        </div>
        <div className="flex-1 space-y-3">
          <Skeleton className="w-24 h-4" />
          <Skeleton className="w-full h-12" />
          <Skeleton className="w-full h-12" />
        </div>
      </div>
    </div>
  );
}

// --- Error fallback ---

function ScorecardError() {
  return (
    <div className="bg-card rounded-lg p-6 border border-input mt-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <p className="text-xs">
          Playbook data unavailable. Contact your admin.
        </p>
      </div>
    </div>
  );
}

// --- Main component ---

export function PlaybookScorecardCard({
  companyId,
  dealId,
}: PlaybookScorecardCardProps) {
  // T004: early-return guard
  if (!companyId || !dealId) return null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [scorecardData, setScorecardData] = useState<
    PlaybookScorecardResponse["data"] | null
  >(null);
  const [selectedStageId, setSelectedStageId] = useState<string>("");

  // T003: fetch on mount
  useEffect(() => {
    let cancelled = false;

    const fetchScorecard = async () => {
      try {
        setLoading(true);
        setError(false);

        const url = `${MEETINGS_DATA_API_BASE_URL}/api/v1/E3F1A290?company_id=${encodeURIComponent(companyId)}&deal_id=${encodeURIComponent(dealId)}`;
        const response = await fetch(url, {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            accept: "application/json",
          },
        });

        if (!response.ok) {
          if (!cancelled) setError(true);
          return;
        }

        const parsed: PlaybookScorecardResponse = await response.json();

        if (!cancelled) {
          if (parsed.success && parsed.data) {
            // Sort stages by sortOrder
            const sortedData = {
              ...parsed.data,
              stages: [...parsed.data.stages].sort(
                (a, b) => a.sortOrder - b.sortOrder
              ),
            };
            setScorecardData(sortedData);
            // T009: auto-select first stage
            if (sortedData.stages.length > 0) {
              setSelectedStageId(sortedData.stages[0].stageId);
            }
          } else {
            setScorecardData(null);
          }
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchScorecard();
    return () => {
      cancelled = true;
    };
  }, [companyId, dealId]);

  // T015: loading state
  if (loading) return <ScorecardSkeleton />;

  // T016: error state
  if (error) return <ScorecardError />;

  // T017: empty-data guard
  if (!scorecardData || scorecardData.stages.length === 0) return null;

  const selectedStage =
    scorecardData.stages.find((s) => s.stageId === selectedStageId) ??
    scorecardData.stages[0];

  return (
    <div className="bg-card rounded-lg border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-input">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Book className="w-4 h-4 text-teams-icon-DEFAULT" />
          Playbook Answers
        </h2>
        <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-muted text-muted-foreground border border-input">
          {scorecardData.playbookName}
        </span>
      </div>

      {/* Two-pane body */}
      <div className="flex min-h-[200px]">
        {/* Left: stage list */}
        <div className="w-1/3 border-r border-input overflow-y-auto py-2">
          {scorecardData.stages.map((stage) => (
            <StageRow
              key={stage.stageId}
              stage={stage}
              isSelected={stage.stageId === selectedStageId}
              onClick={() => setSelectedStageId(stage.stageId)}
            />
          ))}
        </div>

        {/* Right: question detail */}
        <div className="flex-1 overflow-y-auto p-4">
          {selectedStage ? (
            <>
              <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                {selectedStage.stageName}
              </p>
              <div className="space-y-2">
                {selectedStage.questions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No questions in this stage.
                  </p>
                ) : (
                  selectedStage.questions.map((q) => (
                    <QuestionRow key={q.questionId} question={q} />
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Select a stage to view questions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
