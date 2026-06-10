import { useState, useEffect } from "react";
import {
  AlertCircle,
  Book,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Save,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import type {
  PlaybookScorecardResponse,
  ScorecardStage,
  ScorecardQuestion,
} from "@/types/index";

interface PlaybookScorecardCardProps {
  companyId: string | undefined;
  dealId: string | null | undefined;
  meetingId?: string;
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
        <span className="text-xs font-medium truncate" title={stage.name}>{stage.name}</span>
      </div>
      <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
        {stage.answeredQuestions} / {stage.totalQuestions}
      </span>
    </button>
  );
}

function QuestionRow({
  question,
  editValue,
  focusedQuestionId,
  savingQuestionId,
  answerState,
  savingStateQuestionId,
  onFocus,
  onBlur,
  onChange,
  onSave,
  onStateChange,
}: {
  question: ScorecardQuestion;
  editValue: string | undefined;
  focusedQuestionId: string | null;
  savingQuestionId: string | null;
  answerState: number;
  savingStateQuestionId: string | null;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onSave: () => void;
  onStateChange: (state: number) => void;
}) {
  const currentValue = editValue !== undefined ? editValue : question.answer || "";
  const originalValue = question.answer || "";
  const isDirty = editValue !== undefined && currentValue.trim() !== originalValue.trim();
  const isFocused = focusedQuestionId === question.question_id;
  const isSaving = savingQuestionId === question.question_id;
  const isSavingState = savingStateQuestionId === question.question_id;
  const showSave = isFocused || isDirty;

  const btnBase = "px-2.5 py-1 text-[10px] leading-none font-medium rounded-full transition-colors disabled:opacity-50";

  return (
    <div className={cn("p-3 rounded-md border border-input", answerState === 0 && "border-l-4 border-l-red-400")}>
      <div className="flex items-start gap-2">
        {question.answer_found ? (
          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
        ) : (
          <HelpCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        )}
        <span
          className={cn(
            "text-xs",
            (question.answer_found || question.question_asked) ? "line-through text-muted-foreground" : "font-medium",
            answerState === 0 && !question.answer_found && !question.question_asked && "font-semibold"
          )}
        >
          {question.question}
        </span>
      </div>

      <div className="mt-2 ml-6">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <textarea
              className="w-full text-xs border border-input rounded-md p-2 focus:ring-2 focus:ring-teams-icon-DEFAULT focus:border-transparent bg-background resize-none"
              rows={2}
              value={currentValue}
              placeholder="Type your answer..."
              onFocus={onFocus}
              onBlur={onBlur}
              onChange={(e) => onChange(e.target.value)}
            />
          </div>
          {showSave && (
            <button
              className="mt-1 p-2 rounded-md border border-input bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onSave}
              disabled={isSaving || !isDirty}
              title={isDirty ? "Save" : "No changes to save"}
              aria-label="Save answer"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* State buttons */}
      <div className="mt-2 ml-6 flex gap-1.5 flex-wrap">
        <button
          className={cn(
            btnBase,
            "border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 dark:border-green-800/50 dark:bg-green-950/30 dark:text-green-500/80 dark:hover:bg-green-900/30",
            answerState === 2 ? "ring-1 ring-green-400 dark:ring-green-700/60 opacity-100" : "opacity-40"
          )}
          onClick={() => onStateChange(2)}
          disabled={isSavingState}
          title="Good to go"
        >
          {answerState === 2 ? "Good to go" : "Good to go?"}
        </button>
        <button
          className={cn(
            btnBase,
            "border border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-500/80 dark:hover:bg-amber-900/30",
            answerState === 1 ? "ring-1 ring-amber-300 dark:ring-amber-700/60 opacity-100" : "opacity-40"
          )}
          onClick={() => onStateChange(1)}
          disabled={isSavingState}
          title="Partial answered"
        >
          {answerState === 1 ? "Partial answered" : "Partial answered?"}
        </button>
        <button
          className={cn(
            btnBase,
            "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-500/80 dark:hover:bg-red-900/30",
            answerState === 0 ? "ring-1 ring-red-300 dark:ring-red-700/60 opacity-100" : "opacity-40"
          )}
          onClick={() => onStateChange(0)}
          disabled={isSavingState}
          title="Not answered"
        >
          {answerState === 0 ? "Not answered" : "Not answered?"}
        </button>
      </div>

      {question.suggested_question && (
        <div className="mt-2 ml-6 flex items-start gap-1.5">
          <HelpCircle className="w-3 h-3 text-muted-foreground/50 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-muted-foreground/60 italic leading-snug">
            <span className="not-italic font-medium">Suggested question:</span> {question.suggested_question}
          </p>
        </div>
      )}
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
  meetingId,
}: PlaybookScorecardCardProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [scorecardData, setScorecardData] = useState<
    PlaybookScorecardResponse["data"] | null
  >(null);
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [editingAnswers, setEditingAnswers] = useState<Record<string, string>>({});
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);
  const [savingQuestionId, setSavingQuestionId] = useState<string | null>(null);
  const [answerStates, setAnswerStates] = useState<Record<string, number>>({});
  const [savingStateQuestionId, setSavingStateQuestionId] = useState<string | null>(null);

  // Fetch on mount
  useEffect(() => {
    if (!companyId) return;
    let cancelled = false;

    const fetchScorecard = async () => {
      try {
        setLoading(true);
        setError(false);

        const url = `${MEETINGS_DATA_API_BASE_URL}/api/v1/E3F1A290?company_id=${encodeURIComponent(companyId)}&deal_id=${encodeURIComponent(dealId ?? "")}${meetingId ? `&call_id=${encodeURIComponent(meetingId)}` : ""}`;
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
            const sortedData = {
              ...parsed.data,
              stages: [...parsed.data.stages].sort(
                (a, b) => a.showSequence - b.showSequence
              ),
            };
            setScorecardData(sortedData);
            if (sortedData.stages.length > 0) {
              setSelectedStageId(sortedData.stages[0].id);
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

  const handleSaveAnswer = async (question: ScorecardQuestion) => {
    const answer = editingAnswers[question.question_id] ?? question.answer ?? "";
    const isAnswerFound = answer.trim().length > 0;

    setSavingQuestionId(question.question_id);
    try {
      const resp = await fetch(`${API_BASE_URL}/1EC6FD70`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          callId: meetingId || "",
          questionId: question.question_id,
          answer,
          isAnswerFound,
          answerType: 0,
        }),
      });

      if (resp.ok) {
        // Update local scorecard state
        setScorecardData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            stages: prev.stages.map((stage) => ({
              ...stage,
              answeredQuestions: stage.headings.reduce((stageCount, heading) => {
                return stageCount + heading.questions.reduce((count, q) => {
                  const updatedAnswer =
                    q.question_id === question.question_id ? answer : q.answer;
                  return count + (updatedAnswer?.trim() ? 1 : 0);
                }, 0);
              }, 0),
              headings: stage.headings.map((heading) => ({
                ...heading,
                questions: heading.questions.map((q) =>
                  q.question_id === question.question_id
                    ? { ...q, answer, answer_found: isAnswerFound }
                    : q
                ),
              })),
            })),
          };
        });
        // Clear editing state for this question
        setEditingAnswers((prev) => {
          const next = { ...prev };
          delete next[question.question_id];
          return next;
        });
      }
    } finally {
      setSavingQuestionId(null);
    }
  };

  const handleSaveState = async (question: ScorecardQuestion, state: number) => {
    setSavingStateQuestionId(question.question_id);
    try {
      const resp = await fetch(`${API_BASE_URL}/A3F7B9D2`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          callId: meetingId || "",
          questionId: question.question_id,
          answerState: state,
        }),
      });
      if (resp.ok) {
        setAnswerStates((prev) => ({ ...prev, [question.question_id]: state }));
        setScorecardData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            stages: prev.stages.map((stage) => ({
              ...stage,
              headings: stage.headings.map((heading) => ({
                ...heading,
                questions: heading.questions.map((q) =>
                  q.question_id === question.question_id
                    ? { ...q, answer_state: state }
                    : q
                ),
              })),
            })),
          };
        });
      }
    } finally {
      setSavingStateQuestionId(null);
    }
  };

  if (!companyId || (!loading && (!scorecardData || scorecardData.stages.length === 0))) {
    return (
      <div className="bg-card rounded-lg border border-input hover:border-teams-icon-DEFAULT transition-colors">
        <div className="flex items-center px-4 py-3 border-b border-input">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Book className="w-4 h-4 text-teams-icon-DEFAULT" />
            Playbook Answers
          </h2>
        </div>
        <div className="flex items-center justify-center py-8 text-muted-foreground text-xs">
          Playbook data unavailable. Contact your admin.
        </div>
      </div>
    );
  }
  if (loading) return <ScorecardSkeleton />;
  if (error) return <ScorecardError />;

  const selectedStage =
    scorecardData.stages.find((s) => s.id === selectedStageId) ??
    scorecardData.stages[0];

  // Tally Completed / In Progress / Outstanding / Asked / Answered across all stages
  let completedCount = 0, inProgressCount = 0, outstandingCount = 0;
  let totalAsked = 0, totalAnswered = 0;
  for (const stage of scorecardData.stages) {
    for (const heading of stage.headings ?? []) {
      for (const q of heading.questions ?? []) {
        const state = answerStates[q.question_id] ?? q.answer_state ?? 0;
        if (state === 2) completedCount++;
        else if (state === 1) inProgressCount++;
        else outstandingCount++;
        if (q.question_asked) totalAsked++;
        if (q.answer_found) totalAnswered++;
      }
    }
  }
  const totalQuestions = scorecardData.stages.reduce(
    (sum, s) => sum + (s.totalQuestions ?? 0),
    0
  );

  return (
    <div className="bg-card rounded-lg border border-input hover:border-teams-icon-DEFAULT transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-input">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Book className="w-4 h-4 text-teams-icon-DEFAULT" />
          Playbook Answers
        </h2>
        <span className="text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30 rounded-full px-2 py-0.5">
          {scorecardData.completion_percentage ?? 0}% complete
        </span>
      </div>

      {/* Status summary bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-input bg-muted/30 flex-wrap">
        <span className="flex items-center gap-1.5 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
          <span className="font-semibold text-white">{completedCount}</span>
          <span className="text-muted-foreground">Completed</span>
        </span>
        <span className="text-muted-foreground/40 text-xs">|</span>
        <span className="flex items-center gap-1.5 text-[11px]">
          <span className="w-3 h-3 rounded-full border-2 border-amber-400 flex-shrink-0" />
          <span className="font-semibold text-white">{inProgressCount}</span>
          <span className="text-muted-foreground">In Progress</span>
        </span>
        <span className="text-muted-foreground/40 text-xs">|</span>
        <span className="flex items-center gap-1.5 text-[11px]">
          <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
          <span className="font-semibold text-white">{outstandingCount}</span>
          <span className="text-muted-foreground">Outstanding</span>
        </span>
        <span className="text-muted-foreground/40 text-xs">|</span>
        <span className="flex items-center gap-1.5 text-[11px]">
          <HelpCircle className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
          <span className="font-semibold text-white">{totalAsked}</span>
          <span className="text-muted-foreground">Asked</span>
        </span>
        <span className="text-muted-foreground/40 text-xs">|</span>
        <span className="flex items-center gap-1.5 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
          <span className="font-semibold text-white">{totalAnswered}</span>
          <span className="text-muted-foreground">Answered</span>
        </span>
      </div>

      {/* Two-pane body */}
      <div className="flex h-[340px]">
        {/* Left: stage list */}
        <div className="w-1/3 border-r border-input overflow-y-auto py-1 flex-shrink-0">
          {scorecardData.stages.map((stage) => (
            <StageRow
              key={stage.id}
              stage={stage}
              isSelected={stage.id === selectedStageId}
              onClick={() => setSelectedStageId(stage.id)}
            />
          ))}
        </div>

        {/* Right: question detail */}
        <div className="flex-1 overflow-y-auto p-3">
          {selectedStage ? (
            <>
              <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                {selectedStage.name}
              </p>

              {(selectedStage.headings ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No questions in this stage.
                </p>
              ) : (
                <div className="space-y-4">
                  {(selectedStage.headings ?? []).map((heading) => (
                    <div key={heading.id}>
                      {heading.name && (
                        <p className="text-[11px] font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                          {heading.name}
                        </p>
                      )}
                      <div className="space-y-2">
                        {(heading.questions ?? []).length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            No questions in this section.
                          </p>
                        ) : (
                          (heading.questions ?? []).map((q) => (
                            <QuestionRow
                              key={q.question_id}
                              question={q}
                              editValue={editingAnswers[q.question_id]}
                              focusedQuestionId={focusedQuestionId}
                              savingQuestionId={savingQuestionId}
                              answerState={answerStates[q.question_id] ?? q.answer_state ?? 0}
                              savingStateQuestionId={savingStateQuestionId}
                              onFocus={() => setFocusedQuestionId(q.question_id)}
                              onBlur={() => {
                                setFocusedQuestionId((prev) =>
                                  prev === q.question_id ? null : prev
                                );
                              }}
                              onChange={(value) =>
                                setEditingAnswers((prev) => ({
                                  ...prev,
                                  [q.question_id]: value,
                                }))
                              }
                              onSave={() => handleSaveAnswer(q)}
                              onStateChange={(state) => handleSaveState(q, state)}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
