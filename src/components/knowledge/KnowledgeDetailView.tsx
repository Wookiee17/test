import { useState, useEffect, useRef, DragEvent, useCallback } from "react";
import { API_BASE_URL, GoLang_API_BASE_URL2 } from "@/lib/utils";
import { Upload } from "lucide-react";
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
  questionId: string;
  answer: string;
  documentUrl?: string;
  files?: File[];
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
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadAnswers = async () => {
      if (!groups.length) return;

      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/E8C3A1B9`, {
          headers: {
            authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load answers");
        }

        const data = await response.json();
        setAnswers(
          data.map((item: AnswerResponse) => ({
            questionId: item.QuestionId,
            answer: item.Answer || "",
            documentUrl: item.DocumentUrl,
          }))
        );
      } catch (error) {
        console.error("Error loading answers:", error);
      } finally {
        setIsLoading(false);
      }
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
  const pendingSaveRef = useRef<{ questionId: string; value: string } | null>(null);

  // Auto-save function with proper delay handling
  const saveAnswer = useCallback(async (questionId: string, value: string) => {
    if (saveInProgressRef.current) {
      pendingSaveRef.current = { questionId, value };
      return;
    }

    saveInProgressRef.current = true;
    try {
      const response = await fetch(`${API_BASE_URL}/save-answer`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'authToken': 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        },
        body: JSON.stringify({
          questionId,
          answer: value
        })
      });

      if (!response.ok) {
        throw new Error("Failed to save answer");
      }

      // Process any pending saves
      if (pendingSaveRef.current) {
        const { questionId: pendingId, value: pendingValue } = pendingSaveRef.current;
        pendingSaveRef.current = null;
        await saveAnswer(pendingId, pendingValue);
      }
    } catch (error) {
      console.error("Error saving answer:", error);
    } finally {
      saveInProgressRef.current = false;
    }
  }, []);

  // Debounced answer change handler
  const debouncedSaveAnswer = useCallback(
    (questionId: string, value: string) => {
      const save = debounce((id: string, val: string) => {
        saveAnswer(id, val);
      }, 1000);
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
    const updatedAnswers = answers.map((a) =>
      a.questionId === questionId ? { ...a, answer: value } : a
    );
    if (!updatedAnswers.some((a) => a.questionId === questionId)) {
      updatedAnswers.push({
        questionId,
        answer: value,
      });
    }
    setAnswers(updatedAnswers);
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
    if (!group?.groupId) {
      return;
    }

    setIsUploading(true);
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
      const updatedAnswers = answers.map((a) =>
        a.questionId === group.groupId ? { ...a, documentUrl: data.url } : a
      );
      if (!updatedAnswers.some((a) => a.questionId === group.groupId)) {
        updatedAnswers.push({
          questionId: group.groupId,
          answer: "",
          documentUrl: data.url,
        });
      }
      setAnswers(updatedAnswers);
    } catch (error) {
      console.error("Error uploading file:", error);
    } finally {
      setIsUploading(false);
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

      const updatedAnswers = answers.map((a) =>
        a.questionId === questionId ? { ...a, documentUrl: url.trim() } : a
      );
      if (!updatedAnswers.some((a) => a.questionId === questionId)) {
        updatedAnswers.push({
          questionId,
          answer: "",
          documentUrl: url.trim()
        });
      }
      setAnswers(updatedAnswers);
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

  if (isLoading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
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
                        : answers.find((a) => a.questionId === group?.groupId)?.documentUrl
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
                    value={
                      answers.find((a) => a.questionId === group?.groupId)
                        ?.documentUrl || ""
                    }
                    onChange={(e) => {
                      if (!group?.groupId) return;
                      const url = e.target.value;
                      const updatedAnswers = answers.map((a) =>
                        a.questionId === group.groupId ? { ...a, documentUrl: url } : a
                      );
                      if (!updatedAnswers.some((a) => a.questionId === group.groupId)) {
                        updatedAnswers.push({
                          questionId: group.groupId,
                          answer: "",
                          documentUrl: url
                        });
                      }
                      setAnswers(updatedAnswers);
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
                      const url = answers.find((a) => a.questionId === group?.groupId)?.documentUrl || "";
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
                      {isLoading ? (
                        <div className="flex items-center justify-center p-8">
                          <div className="flex items-center gap-3">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                            <span className="text-sm text-muted-foreground">
                              Loading answers...
                            </span>
                          </div>
                        </div>
                      ) : (
                        g.questions.map((question, index) => (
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
                              <textarea
                                value={
                                  answers.find(
                                    (a) => a.questionId === question.questionId
                                  )?.answer || ""
                                }
                                onChange={(e) =>
                                  handleAnswerChange(
                                    question.questionId,
                                    e.target.value
                                  )
                                }
                                onBlur={(e) =>
                                  handleAnswerBlur(
                                    question.questionId,
                                    e.target.value
                                  )
                                }
                                placeholder="Enter your answer..."
                                className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                              />
                            </div>
                          </div>
                        ))
                      )}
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
