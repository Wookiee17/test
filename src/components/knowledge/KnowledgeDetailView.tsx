import { useState, useEffect, useRef, DragEvent, useCallback } from "react";
import { API_BASE_URL, GoLang_API_BASE_URL2 } from "@/lib/utils";
import { Upload, Sparkles, Copy } from "lucide-react";
import posthog from "posthog-js";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";
import ChatHeader from "../ChatHeader";
import { KnowledgeGroupQuestionModel } from "@/types/index";

interface KnowledgeDetailViewProps {
  group: KnowledgeGroupQuestionModel | null;
  groups: KnowledgeGroupQuestionModel[];
  onToggleDetails: () => void;
}

interface Answer {
  id: string;
  answer: string;
  source: string;
  documentUrl?: string;
  files?: File[];
}

interface AnswerWithSource {
  manualAnswer?: Answer;
  aiAnswers: Answer[];
}

interface AnswerResponse {
  QuestionId: string;
  Answer: string;
  DocumentUrl?: string;
}

export const KnowledgeDetailView = ({
  group,
  groups,
  onToggleDetails,
}: KnowledgeDetailViewProps) => {
  const [answers, setAnswers] = useState<Record<string, AnswerWithSource>>({});
  const [loadingAnswers, setLoadingAnswers] = useState<Record<string, boolean>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadAnswers = async () => {
      if (!groups.length) return;

      // Initialize loading states for all questions
      const initialLoadingStates: Record<string, boolean> = {};
      groups.forEach(group => {
        group.questions.forEach(question => {
          initialLoadingStates[question.questionId] = true;
        });
      });
      setLoadingAnswers(initialLoadingStates);

      // Load answers for each question independently
      groups.forEach(group => {
        group.questions.forEach(async (question) => {
          try {
            const response = await fetch(`${GoLang_API_BASE_URL2}/answer/${localStorage.getItem('orgId')}/${question.questionId}`, {
              headers: {
                authtoken: localStorage.getItem('authToken') || '',
              },
            });

            if (!response.ok) {
              console.error(`Failed to load answer for question ${question.questionId}`);
              return;
            }

            const data = await response.json();
            if (data?.answers) {
              const manualAnswer = data.answers.find(a => a.source === "Manual");
              const aiAnswers = data.answers.filter(a => a.source !== "Manual");
              
              setAnswers(prev => ({
                ...prev,
                [question.questionId]: {
                  manualAnswer: manualAnswer ? {
                    id: manualAnswer.id,
                    answer: manualAnswer.answer,
                    source: manualAnswer.source,
                    documentUrl: ""
                  } : undefined,
                  aiAnswers: aiAnswers.map(a => ({
                    id: a.id,
                    answer: a.answer,
                    source: a.source,
                    documentUrl: ""
                  }))
                }
              }));
            }
          } catch (error) {
            console.error(`Error loading answer for question ${question.questionId}:`, error);
          } finally {
            setLoadingAnswers(prev => ({
              ...prev,
              [question.questionId]: false
            }));
          }
        });
      });
    };

    loadAnswers();
  }, [groups]);

  // Auto-scroll to selected group
  useEffect(() => {
    if (group && selectedGroupRef.current) {
      selectedGroupRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [group]);

  // Track if an API call is in progress and pending saves
  const saveInProgressRef = useRef(false);
  const pendingSaveRef = useRef<{ id: string; value: string } | null>(null);

  // Auto-save function with proper delay handling
  const saveAnswer = useCallback(async (questionId: string, value: string) => {
    // Track answer save attempt
    posthog.capture("knowledge_answer_save_attempt", {
      question_id: questionId,
      answer_length: value.length
    });
    // Update local state first
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        manualAnswer: {
          id: questionId,
          answer: value,
          source: "Manual",
          documentUrl: prev[questionId]?.manualAnswer?.documentUrl || ""
        },
        aiAnswers: prev[questionId]?.aiAnswers || []
      }
    }));
    if (saveInProgressRef.current) {
      pendingSaveRef.current = { id: questionId, value };
      return;
    }

    saveInProgressRef.current = true;
    try {
      // Find the group info for this question
      const group = groups.find(g => g.questions.some(q => q.questionId === questionId));
      if (!group) {
        throw new Error("Group not found for question");
      }
      const question = group.questions.find(q => q.questionId === questionId);
      if (!question) {
        throw new Error("Question not found");
      }

      const formData = new URLSearchParams();
      formData.append('group_id', group.groupId);
      formData.append('group_name', group.name);
      formData.append('question_text', question.question);
      formData.append('answer_text', value);

      const response = await fetch(`${GoLang_API_BASE_URL2}/save-answer/${localStorage.getItem('orgId')}/${question.questionId}`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'authToken': localStorage.getItem('authToken') || '',
          'accept': 'application/json'
        },
        body: formData.toString()
      });

      if (!response.ok) {
        throw new Error("Failed to save answer");
      }

      // Process any pending saves
      if (pendingSaveRef.current) {
        const { id: pendingId, value: pendingValue } = pendingSaveRef.current;
        pendingSaveRef.current = null;
        await saveAnswer(pendingId, pendingValue);
      }
    } catch (error) {
      console.error("Error saving answer:", error);
      // Track answer save error
      posthog.capture("knowledge_answer_save_error", {
        question_id: questionId,
        error_message: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      saveInProgressRef.current = false;
    }
  }, [groups]);

  // Debounced answer change handler
  const debouncedSaveAnswer = useCallback(
    (questionId: string, value: string) => {
      const save = debounce((id: string, val: string) => {
        void saveAnswer(id, val);
      }, 1000) as {
        (id: string, val: string): void;
        cancel: () => void;
      };
      save(questionId, value);
      return () => save.cancel();
    },
    [saveAnswer]
  );

  // Cleanup debounced function on unmount
  useEffect(() => {
    return () => {
      if (debouncedSaveAnswer) {
        // @ts-expect-error - cancel property is added by lodash
        debouncedSaveAnswer.cancel?.();
      }
    };
  }, [debouncedSaveAnswer]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        id: questionId,
        answer: value,
      }
    }));
    debouncedSaveAnswer(questionId, value);
  };

  const handleAnswerBlur = (questionId: string, value: string) => {
    if (value.trim() === "") return;
    saveAnswer(questionId, value);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (!group?.groupId) {
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleFileUpload = async (files: FileList) => {
    if (!files.length) return;
    setIsUploading(true);
    
    // Track file upload attempt
    posthog.capture("knowledge_file_upload_attempt", {
      file_count: files.length,
      file_types: Array.from(files).map(file => file.type),
      file_sizes: Array.from(files).map(file => file.size),
      group_id: group?.groupId
    });
    try {
      const formData = new FormData();
      formData.append("company_id", localStorage.getItem("orgId") || "");
      formData.append("file", files[0]);

      const response = await fetch(`${GoLang_API_BASE_URL2}/upload-file`, {
        method: "POST",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const data = await response.json();
      setAnswers(prev => {
        const updatedAnswer: AnswerWithSource = {
          manualAnswer: {
            id: group.groupId,
            answer: (prev[group.groupId]?.manualAnswer as Answer)?.answer || "",
            source: "Manual",
            documentUrl: data.url
          },
          aiAnswers: prev[group.groupId]?.aiAnswers || []
        };
        return {
          ...prev,
          [group.groupId]: updatedAnswer
        };
      });
    } catch (error) {
      console.error("Error uploading file:", error);
    } finally {
      setIsUploading(false);
      // Track successful file upload
      posthog.capture("knowledge_file_uploaded", {
        file_count: files.length,
        file_types: Array.from(files).map(file => file.type),
        group_id: group?.groupId
      });
    }
  };

  const handleUrlSubmit = async (questionId: string | undefined, url: string) => {
    if (!questionId || !url.trim()) {
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append("company_id", "stringa");
      formData.append("url", url.trim());

      const response = await fetch(`${GoLang_API_BASE_URL2}/provide-url`, {
        method: "POST",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        throw new Error("Failed to save URL");
      }

      setAnswers(prev => ({
        ...prev,
        [questionId]: {
          manualAnswer: {
            id: questionId,
            answer: (prev[questionId]?.manualAnswer as Answer)?.answer || "",
            source: "Manual",
            documentUrl: url.trim()
          },
          aiAnswers: prev[questionId]?.aiAnswers || []
        }
      }));
    } catch (error) {
      console.error("Error saving URL:", error);
    }
  };

  if (!groups.length) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center text-muted-foreground">
        No groups available
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={group?.name || "Knowledge Base"}
        onToggleDetails={onToggleDetails}
      />
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="pb-8 border-b border-teams-divider mb-8">
            <h3 className="text-lg font-medium mb-6">Documentation</h3>
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div
                  className={cn(
                    "p-4 border-2 border-dashed border-teams-border rounded-lg cursor-pointer teams-transition",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "hover:border-teams-accent hover:bg-teams-hover/50",
                    !group?.groupId && "opacity-50 cursor-not-allowed"
                  )}
                  onClick={() => group?.groupId && fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e)}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                    <span className="text-sm text-center text-muted-foreground">
                      {!group?.groupId 
                        ? "Select a group to upload files"
                        : (answers[group?.groupId]?.manualAnswer as Answer)?.documentUrl
                          ? "File uploaded - Drop new file to replace"
                          : "Drag & drop files here or click to browse"}
                    </span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      e.target.files && handleFileUpload(e.target.files)
                    }
                    accept=".pdf,.doc,.docx,.txt"
                    disabled={!group?.groupId}
                  />
                </div>
                <div className="flex justify-center mt-4">
                  <button
                    onClick={() => group?.groupId && fileInputRef.current?.click()}
                    disabled={!group?.groupId || isUploading}
                    className={cn(
                      "w-[200px] h-10 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium flex items-center justify-center gap-2",
                      !group?.groupId || isUploading ? "opacity-50 cursor-not-allowed" : ""
                    )}
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Upload File</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="text-sm text-muted-foreground self-center">or</div>
              <div className="flex-1">
                <div className="pt-4">
                  <input
                    type="url"
                    placeholder={group?.groupId ? "Add URL" : "Select a group first"}
                    value={answers[group?.groupId]?.manualAnswer?.documentUrl || ""}
                    onChange={(e) => {
                      if (!group?.groupId) return;
                      const url = e.target.value;
                      setAnswers(prev => ({
                        ...prev,
                        [group.groupId]: {
                          ...prev[group.groupId],
                          manualAnswer: {
                            id: group.groupId,
                            answer: prev[group.groupId]?.manualAnswer?.answer || "",
                            source: "Manual",
                            documentUrl: url
                          },
                          aiAnswers: prev[group.groupId]?.aiAnswers || []
                        }
                      }));
                    }}
                    disabled={!group?.groupId}
                    className={cn(
                      "w-full h-10 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent",
                      !group?.groupId ? "opacity-50 cursor-not-allowed" : "hover:border-teams-accent focus:border-teams-accent"
                    )}
                  />
                </div>
                <div className="flex justify-center mt-4">
                  <button
                    onClick={() => {
                      const url = (answers[group?.groupId]?.manualAnswer as Answer)?.documentUrl || "";
                      handleUrlSubmit(group?.groupId, url);
                    }}
                    disabled={!group?.groupId}
                    className={cn(
                      "w-[200px] h-10 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium flex items-center justify-center gap-2",
                      !group?.groupId ? "opacity-50 cursor-not-allowed" : ""
                    )}
                  >
                    Submit URL
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-12">
            {groups.map((g) => (
              <div
                key={g.groupId}
                ref={
                  g.groupId === group?.groupId ? selectedGroupRef : undefined
                }
                className={cn(
                  "pb-12 border-b border-teams-divider last:border-0"
                )}
              >
                <div className="mb-4">
                  <h3 className="text-lg font-medium">{g.name}</h3>
                  {g.description && (
                    <p className="text-muted-foreground mt-1">{g.description}</p>
                  )}
                </div>
                {g.questions && (
                  <>
                    <div className="space-y-6">
                      {g.questions.map((question, index) => (
                          <div key={question.questionId} className="pt-6 first:pt-0">
                            <div className="mb-3">
                              <div className="flex items-start gap-3">
                                <span className="text-sm font-medium text-muted-foreground">
                                  {index + 1}.
                                </span>
                                <div className="flex-1">
                                  <h4 className="text-sm font-medium mb-2">
                                    {question.question}
                                  </h4>
                                  {question.hint && (
                                    <p className="text-sm text-muted-foreground mb-3">
                                      {question.hint}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="relative pl-6">
                              {loadingAnswers[question.questionId] ? (
                                <div className="w-full min-h-[100px] p-3 rounded-md bg-teams-input flex items-center justify-center">
                                  <div className="flex items-center gap-2">
                                    <div 
                                    className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                                    <span className="text-sm text-muted-foreground">Loading answer...</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <textarea
                                    value={(answers[question.questionId]?.manualAnswer as Answer)?.answer || ""}
                                    onChange={(e) =>
                                      handleAnswerChange(
                                        question.questionId,
                                        e.target.value as string
                                      )
                                    }
                                    onBlur={(e) =>
                                      handleAnswerBlur(
                                        question.questionId,
                                        e.target.value as string
                                      )
                                    }
                                    placeholder="Enter your answer..."
                                    className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                                  />
                                  {answers[question.questionId]?.aiAnswers.map((aiAnswer, idx) => (
                                    <div key={aiAnswer.id} className="p-3 rounded-md bg-teams-input border border-teams-border">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-muted-foreground">
                                          Source: {(aiAnswer as Answer).source}
                                        </div>
                                        <div className="flex items-center gap-2 pr-3 mr-3">
                                          <button
                                            onClick={() => navigator.clipboard.writeText((aiAnswer as Answer).answer)}
                                            className="flex items-center gap-1 text-xs text-teams-accent hover:text-teams-accent-hover teams-transition"
                                          >
                                            <Copy className="w-3.5 h-3.5" />
                                          </button>
                                          <Sparkles className="w-4 h-4 text-teams-accent" />
                                        </div>
                                      </div>
                                      <div className="text-sm text-foreground">{(aiAnswer as Answer).answer}</div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      }
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
