import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Book, CheckCircle2, ChevronDown, HelpCircle, Loader2, Save } from "lucide-react";
import { PlaybookModel, PlaybookHeadingModel } from "@/types/index";
import { API_BASE_URL, MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

// --- Component-local types (T002) ---

interface StageOption {
  stageId: string;
  stageName: string;
  sortOrder: number;
}

interface EnrichedQuestion {
  questionId: string;
  questionText: string;
  headingName: string;
  answerText: string;
  answerFound: boolean;
  questionAsked: boolean;
  answerState: number;
  sentiment: string;
  showSequence: number;
}

// --- Analysis API types (T003) ---

interface PlaybookAnalysisItem {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  answer_state?: number;
  sentiment: string;
  playbookName?: string;
}

interface PlaybookAnalysisResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: PlaybookAnalysisItem[];
}

interface SaveAnswerPayload {
  callId: string;
  questionId: string;
  answer: string;
  isAnswerFound: boolean;
  answerType: number;
}

interface AnswerStatePayload {
  callId: string;
  questionId: string;
  answerState: number;
}

// --- Props (T001) ---

interface PlaybookAnswersCardProps {
  selectedPlaybook: PlaybookModel | null;
  meetingId: string | undefined;
  loading?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  showErrors?: boolean;
}

// --- Utility functions (T005, T006, T007) ---

function extractStages(headings: PlaybookHeadingModel[]): StageOption[] {
  const stageMap = new Map<string, { stageName: string; minSequence: number }>();

  for (const heading of headings) {
    const sid = heading.stageId || "default";
    const sname = heading.stageName || "General";
    const existing = stageMap.get(sid);
    if (existing) {
      if (heading.showSequence < existing.minSequence) {
        existing.minSequence = heading.showSequence;
      }
    } else {
      stageMap.set(sid, { stageName: sname, minSequence: heading.showSequence });
    }
  }

  const stages: StageOption[] = [];
  stageMap.forEach((val, key) => {
    stages.push({ stageId: key, stageName: val.stageName, sortOrder: val.minSequence });
  });

  stages.sort((a, b) => a.sortOrder - b.sortOrder);
  return stages;
}

function buildAnalysisMap(items: PlaybookAnalysisItem[]): Record<string, PlaybookAnalysisItem> {
  const map: Record<string, PlaybookAnalysisItem> = {};

  items.forEach((item) => {
    if (item?.question_id) {
      map[item.question_id] = item;
    }
  });

  return map;
}

function getEnrichedQuestions(
  selectedStageId: string,
  headings: PlaybookHeadingModel[],
  analysisMap: Record<string, PlaybookAnalysisItem>
): EnrichedQuestion[] {
  const filtered = headings.filter((h) => {
    const sid = h.stageId || "default";
    return sid === selectedStageId;
  });

  const questions: EnrichedQuestion[] = [];
  for (const heading of filtered) {
    for (const q of heading.questions || []) {
      const analysis = analysisMap[q.id];

      questions.push({
        questionId: q.id,
        questionText: q.question,
        headingName: heading.name,
        answerText: analysis?.answer || "",
        answerFound: analysis?.answer_found ?? false,
        questionAsked: analysis?.question_asked ?? false,
        answerState: analysis?.answer_state ?? 0,
        sentiment: analysis?.sentiment || "",
        showSequence: q.showSequence,
      });
    }
  }

  questions.sort((a, b) => a.showSequence - b.showSequence);
  return questions;
}

// --- Component ---

export function PlaybookAnswersCard({
  selectedPlaybook,
  meetingId,
  loading,
  onDirtyChange,
  showErrors,
}: PlaybookAnswersCardProps) {
  const [analysisData, setAnalysisData] = useState<PlaybookAnalysisItem[]>([]);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [editingAnswers, setEditingAnswers] = useState<Record<string, string>>({});
  const [savingQuestionId, setSavingQuestionId] = useState<string | null>(null);
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);
  const [answerStateByQuestionId, setAnswerStateByQuestionId] = useState<Record<string, number>>({});
  const [savingAnswerStateQuestionId, setSavingAnswerStateQuestionId] = useState<string | null>(null);
  const [showDirtyWarning, setShowDirtyWarning] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // --- T004: Fetch analysis data ---
  const fetchAnalysisData = useCallback(
    async (signal?: AbortSignal) => {
      if (!meetingId) return;

      try {
        setAnalysisLoading(true);
        setAnalysisError(false);

        const response = await fetch(
          `${MEETINGS_DATA_API_BASE_URL}/api/v1/735CBBE5`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              authToken: localStorage.getItem("authToken") || "",
            },
            body: JSON.stringify({
              call_id: meetingId,
              role: "salesperson",
            }),
            signal,
          }
        );

        if (!response.ok) {
          if (response.status === 404) {
            setAnalysisData([]);
            return;
          }
          console.error(
            `Playbook analysis API failed: ${response.status} ${response.statusText}`
          );
          setAnalysisData([]);
          setAnalysisError(true);
          return;
        }

        const parsed: PlaybookAnalysisResponse = await response.json();

        if (!parsed.success) {
          console.warn("Playbook analysis API returned success: false");
          setAnalysisData([]);
          setAnalysisError(true);
          return;
        }

        setAnalysisData(parsed.data || []);
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Error fetching playbook analysis:", error);
        setAnalysisData([]);
        setAnalysisError(true);
      } finally {
        setAnalysisLoading(false);
      }
    },
    [meetingId]
  );

  // --- T008: Auto-fetch on mount / meetingId change (with AbortController cleanup — T026) ---
  useEffect(() => {
    if (!meetingId || !selectedPlaybook) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    fetchAnalysisData(controller.signal);

    return () => {
      controller.abort();
    };
  }, [meetingId, fetchAnalysisData, selectedPlaybook]);

  // --- T008 / T005: Extract stages and auto-select first when playbook changes (T025: reset on playbook change) ---
  const stages = useMemo<StageOption[]>(() => {
    if (!selectedPlaybook?.headings) return [];
    return extractStages(selectedPlaybook.headings);
  }, [selectedPlaybook]);

  useEffect(() => {
    if (stages.length > 0) {
      setSelectedStageId(stages[0].stageId);
    } else {
      setSelectedStageId("");
    }
  }, [stages]);

  // --- T006 / T007: Build analysis map and enrich questions ---
  const analysisMap = useMemo(() => buildAnalysisMap(analysisData), [analysisData]);

  const enrichedQuestions = useMemo(() => {
    if (!selectedPlaybook?.headings || !selectedStageId) return [];
    return getEnrichedQuestions(selectedStageId, selectedPlaybook.headings, analysisMap);
  }, [selectedStageId, selectedPlaybook, analysisMap]);

  const hasUnsavedEdits = useMemo(() => {
    if (!selectedPlaybook?.headings) return false;
    for (const heading of selectedPlaybook.headings) {
      for (const q of heading.questions || []) {
        if (editingAnswers[q.id] !== undefined) {
          const edited = (editingAnswers[q.id] || "").trim();
          const original = (analysisMap[q.id]?.answer || "").trim();
          if (edited !== original) return true;
        }
      }
    }
    return false;
  }, [editingAnswers, selectedPlaybook, analysisMap]);

  useEffect(() => {
    if (hasUnsavedEdits) return;
    setShowDirtyWarning(false);
  }, [hasUnsavedEdits]);

  useEffect(() => {
    onDirtyChange?.(hasUnsavedEdits);
  }, [hasUnsavedEdits, onDirtyChange]);

  // Hide the card if there are no answered questions at all (API or edited).
  // This matches the MeetingDetail requirement to not show the card when nothing is answered.
  const hasAnyAnswer = useMemo(() => {
    const hasApiAnswer = analysisData.some((i) => (i?.answer || "").trim().length > 0 || i?.answer_found);
    if (hasApiAnswer) return true;
    const hasEditedAnswer = Object.values(editingAnswers).some((v) => (v || "").trim().length > 0);
    return hasEditedAnswer;
  }, [analysisData, editingAnswers]);

  useEffect(() => {
    if (!hasUnsavedEdits) return;

    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedEdits]);

  const getAuthToken = () => localStorage.getItem("authToken") || "";

  const handleSaveAnswer = useCallback(
    async (question: EnrichedQuestion) => {
      if (!meetingId) {
        toast({
          title: "Error",
          description: "Missing callId. Please refresh and try again.",
          variant: "destructive",
        });
        return;
      }

      const authToken = getAuthToken();
      if (!authToken) {
        toast({
          title: "Error",
          description: "No auth token found. Please sign in again.",
          variant: "destructive",
        });
        return;
      }

      const updatedAnswer = (editingAnswers[question.questionId] ?? question.answerText ?? "").trim();
      const isAnswerFound = updatedAnswer.length > 0;

      const payload: SaveAnswerPayload = {
        callId: meetingId,
        questionId: question.questionId,
        answer: updatedAnswer,
        isAnswerFound,
        answerType: 0,
      };

      try {
        setSavingQuestionId(question.questionId);

        const resp = await fetch(`${API_BASE_URL}/1EC6FD70`, {
          method: "POST",
          headers: {
            authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errorText = await resp.text();
          console.error("Failed to save playbook answer:", resp.status, resp.statusText, errorText);
          toast({
            title: "Error",
            description: "Failed to save answer. Please try again.",
            variant: "destructive",
          });
          return;
        }

        // Update local analysis data so UI reflects changes immediately
        setAnalysisData((prev) => {
          const idx = prev.findIndex((x) => x.question_id === question.questionId);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = {
              ...next[idx],
              answer: updatedAnswer,
              answer_found: isAnswerFound,
            };
            return next;
          }

          return [
            ...prev,
            {
              question_id: question.questionId,
              answer_id: "",
              question: question.questionText,
              answer: updatedAnswer,
              answer_found: isAnswerFound,
              question_asked: false,
              answer_state: 0,
              sentiment: "",
            },
          ];
        });

        setEditingAnswers((prev) => {
          const next = { ...prev };
          delete next[question.questionId];
          return next;
        });

        toast({ title: "Saved", description: "Answer updated successfully" });
      } catch (err) {
        console.error(err);
        toast({
          title: "Error",
          description: "Failed to save answer. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSavingQuestionId(null);
      }
    },
    [meetingId, editingAnswers]
  );

  const handleAnswerState = useCallback(
    async (questionId: string, answerState: number) => {
      if (!meetingId) {
        toast({
          title: "Error",
          description: "Missing callId. Please refresh and try again.",
          variant: "destructive",
        });
        return;
      }

      const authToken = getAuthToken();
      if (!authToken) {
        toast({
          title: "Error",
          description: "No auth token found. Please sign in again.",
          variant: "destructive",
        });
        return;
      }

      const payload: AnswerStatePayload = {
        callId: meetingId,
        questionId,
        answerState,
      };

      try {
        setSavingAnswerStateQuestionId(questionId);

        const resp = await fetch(`${API_BASE_URL}/A3F7B9D2`, {
          method: "POST",
          headers: {
            authToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errorText = await resp.text();
          console.error("Failed to update answer state:", resp.status, resp.statusText, errorText);
          toast({
            title: "Error",
            description: "Failed to update answer state. Please try again.",
            variant: "destructive",
          });
          return;
        }

        setAnswerStateByQuestionId((prev) => ({ ...prev, [questionId]: answerState }));

        setAnalysisData((prev) => {
          const idx = prev.findIndex((x) => x.question_id === questionId);
          if (idx < 0) return prev;
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            answer_state: answerState,
          };
          return next;
        });

        toast({ title: "Saved", description: "Answer status updated" });
      } catch (err) {
        console.error(err);
        toast({
          title: "Error",
          description: "Failed to update answer state. Please try again.",
          variant: "destructive",
        });
      } finally {
        setSavingAnswerStateQuestionId(null);
      }
    },
    [meetingId]
  );

  // --- T016: Conditional rendering guard ---
  if (!selectedPlaybook || loading) {
    return null;
  }

  if (!analysisLoading && !hasAnyAnswer) {
    return null;
  }

  // --- Render ---
  return (
    <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors mt-4">
      {/* T009: Card header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Book className="w-4 h-4 text-teams-icon-DEFAULT" />
          Playbook Answers
        </h2>

        {/* T018 / T019 / T020: Stage dropdown */}
        {stages.length > 0 && (
          <select
            className="p-2 rounded-lg bg-muted border border-input text-xs focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT"
            value={selectedStageId}
            onChange={(e) => setSelectedStageId(e.target.value)}
          >
            {stages.map((stage) => (
              <option key={stage.stageId} value={stage.stageId}>
                {stage.stageName}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* T010: Loading state */}
      {analysisLoading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-teams-icon-DEFAULT" />
          <span className="ml-3 text-sm text-muted-foreground">
            Loading playbook answers...
          </span>
        </div>
      ) : (
        /* T012: Question list */
        <div className="relative max-h-[480px] overflow-y-auto pr-2">
          {hasUnsavedEdits && (
            <div className="mb-3 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-md p-2">
              You have unsaved changes. Please click the save icon to keep your edits.
            </div>
          )}

          {analysisError && (
            <div className="mb-3 text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-2">
              Unable to load playbook answers right now.
            </div>
          )}
          <div className="space-y-3">
            {enrichedQuestions.map((q) => (
              <div
                key={q.questionId}
                className="p-3 rounded-md border border-input hover:bg-muted/30 transition-colors"
              >
              {/* T013 / T014: Question row with answered/unanswered indicators */}
              <div className="flex items-start gap-2">
                {q.answerFound ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                )}
                <span
                  className={`text-xs ${
                    q.answerFound
                      ? "line-through text-muted-foreground"
                      : ""
                  }`}
                >
                  {q.questionText}
                </span>
              </div>

              {/* T013: Answer text below question */}
              <div className="mt-2 ml-6">
                {(() => {
                  const currentValue =
                    editingAnswers[q.questionId] !== undefined
                      ? editingAnswers[q.questionId]
                      : q.answerText || "";
                  const originalValue = q.answerText || "";
                  const isDirty =
                    editingAnswers[q.questionId] !== undefined &&
                    currentValue.trim() !== originalValue.trim();
                  const isFocused = focusedQuestionId === q.questionId;
                  const showSave = isFocused || isDirty;
                  const isSaving = savingQuestionId === q.questionId;
                  const shouldShowWarnings = !!showErrors || showDirtyWarning;
                  const showInlineError = shouldShowWarnings && isDirty;

                  return (
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <textarea
                          className={`w-full text-xs border rounded-md p-2 focus:ring-2 focus:ring-teams-accent focus:border-transparent bg-background ${
                            showInlineError ? "border-destructive ring-1 ring-destructive/30" : ""
                          }`}
                          value={currentValue}
                          onFocus={() => setFocusedQuestionId(q.questionId)}
                          onBlur={() => {
                            if (isDirty) {
                              setShowDirtyWarning(true);
                            }
                            if (!isDirty) {
                              setFocusedQuestionId((prev) =>
                                prev === q.questionId ? null : prev
                              );
                            }
                          }}
                          onChange={(e) =>
                            setEditingAnswers((prev) => ({
                              ...prev,
                              [q.questionId]: e.target.value,
                            }))
                          }
                          placeholder="Type your answer..."
                        />

                        {showInlineError && (
                          <div className="mt-1 text-[10px] text-destructive">
                            Unsaved changes
                          </div>
                        )}
                      </div>

                      {showSave && (
                        <button
                          className="mt-1 p-2 rounded-md border border-input bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSaveAnswer(q)}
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
                  );
                })()}
              </div>

              {/* T021 / T022: Per-question chip buttons (non-functional placeholders) */}
              <div className="flex gap-2 mt-2 ml-6">
                {(() => {
                  const selectedState = answerStateByQuestionId[q.questionId] ?? q.answerState ?? 0;
                  const common = "px-3 py-1 text-[10px] leading-none font-medium rounded-full transition-colors shadow-sm disabled:opacity-50";
                  const isSavingState = savingAnswerStateQuestionId === q.questionId;
                  const hasAnswer = q.answerFound || (q.answerText || "").trim().length > 0;
                  const shouldFadeNonSelected = !(selectedState === 0 && hasAnswer);
                  const fadeClass = shouldFadeNonSelected ? "opacity-40" : "";

                  const goodToGoLabel = selectedState === 2 ? "Good to go" : "Good to go?";
                  const partialLabel = selectedState === 1 ? "Partial answered" : "Partial answered?";
                  const notAnsweredLabel = selectedState === 0 ? "Not answered" : "Not answered?";

                  return (
                    <>
                      <button
                        className={`${common} border border-green-300 bg-green-100 text-green-800 hover:bg-green-200 ${
                          selectedState === 2 ? "ring-2 ring-green-400" : ""
                        } ${selectedState !== 2 ? fadeClass : ""}`}
                        onClick={() => handleAnswerState(q.questionId, 2)}
                        disabled={isSavingState}
                        title="Set as Good to Go"
                      >
                        {goodToGoLabel}
                      </button>
                      <button
                        className={`${common} border border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-200 ${
                          selectedState === 1 ? "ring-2 ring-amber-400" : ""
                        } ${selectedState !== 1 ? fadeClass : ""}`}
                        onClick={() => handleAnswerState(q.questionId, 1)}
                        disabled={isSavingState}
                        title="Set as Partially Answered"
                      >
                        {partialLabel}
                      </button>
                      <button
                        className={`${common} border border-red-300 bg-red-100 text-red-800 hover:bg-red-200 ${
                          selectedState === 0 ? "ring-2 ring-red-400" : ""
                        } ${selectedState !== 0 ? fadeClass : ""}`}
                        onClick={() => handleAnswerState(q.questionId, 0)}
                        disabled={isSavingState}
                        title="Set as Not Answered"
                      >
                        {notAnsweredLabel}
                      </button>
                    </>
                  );
                })()}
              </div>
              </div>
            ))}
          </div>

          <div className="pointer-events-none sticky bottom-0 left-0 right-0 h-10 flex items-end justify-center bg-gradient-to-t from-card to-transparent">
            <ChevronDown className="w-4 h-4 text-muted-foreground/70 mb-1" />
          </div>
        </div>
      )}
    </div>
  );
}
