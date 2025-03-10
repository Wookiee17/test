import { useState, useEffect, useRef, DragEvent } from "react";
import {
  GroupQuestionModel,
  KnowledgeGroupQuestionModel,
  Question,
} from "@/types";
import { API_BASE_URL } from "@/lib/utils";
import { Upload } from "lucide-react";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";
import ChatHeader from "../ChatHeader";

interface KnowledgeDetailViewProps {
  group: KnowledgeGroupQuestionModel | null;
  groups: KnowledgeGroupQuestionModel[];
  onToggleDetails: () => void;
  onNotify: (message: string) => void;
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
  onNotify,
}: KnowledgeDetailViewProps) => {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
        onNotify("Failed to load answers");
      } finally {
        setIsLoading(false);
      }
    };

    loadAnswers();
  }, [groups, onNotify]);

  useEffect(() => {
    if (selectedGroupRef.current) {
      selectedGroupRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [group?.groupId]);

  // Track if an API call is in progress and pending saves
  const saveInProgressRef = useRef(false);
  const pendingSaveRef = useRef<{ questionId: string; value: string } | null>(null);

  // Auto-save function with proper delay handling
  const saveAnswer = async (questionId: string, value: string) => {
    // Store this as the pending save
    pendingSaveRef.current = { questionId, value };

    // If a save is in progress, wait for it to complete
    if (saveInProgressRef.current) {
      return;
    }

    try {
      saveInProgressRef.current = true;

      // Keep saving as long as there are pending changes
      while (pendingSaveRef.current) {
        const { questionId, value } = pendingSaveRef.current;
        pendingSaveRef.current = null;

        const response = await fetch(`${API_BASE_URL}/BC4D00EC`, {
          method: "POST",
          headers: {
            authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            QuestionId: questionId,
            Answer: value,
            GroupId: group?.groupId,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to save answer");
        }

        // Wait for API response
        await response.json();
      }
    } catch (error) {
      console.error("Error saving answer:", error);
    } finally {
      saveInProgressRef.current = false;

      // If there's a new pending save that came in while we were saving, process it
      if (pendingSaveRef.current) {
        const { questionId, value } = pendingSaveRef.current;
        saveAnswer(questionId, value);
      }
    }
  };

  // Debounce the save function for typing
  const debouncedSaveAnswer = debounce((questionId: string, value: string) => {
    saveAnswer(questionId, value);
  }, 2000);

  const handleAnswerChange = (questionId: string, value: string) => {
    // Update answers state immediately
    setAnswers((prev) => {
      const existingAnswerIndex = prev.findIndex((a) => a.questionId === questionId);

      if (existingAnswerIndex >= 0) {
        const newAnswers = [...prev];
        newAnswers[existingAnswerIndex] = {
          ...newAnswers[existingAnswerIndex],
          answer: value,
        };
        return newAnswers;
      }
      return [...prev, { questionId, answer: value }];
    });

    // Queue up a save
    debouncedSaveAnswer(questionId, value);
  };

  // Handle final save when textarea loses focus
  const handleAnswerBlur = (questionId: string, value: string) => {
    // Cancel any pending debounced saves
    debouncedSaveAnswer.cancel();

    // Only save if there's actual content
    if (value.trim()) {
      // Save the final state
      saveAnswer(questionId, value);
    }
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

  const handleDrop = async (e: DragEvent, groupId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(groupId, e.dataTransfer.files);
    }
  };

  const handleUrlSubmit = async (groupId: string, url: string) => {
    if (!url.trim()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/F7A9B2C4`, {
        method: "POST",
        headers: {
          authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          groupId,
          url,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save URL");
      }

      const updatedAnswers = answers.map((a) =>
        a.questionId === groupId ? { ...a, documentUrl: url } : a
      );
      if (!updatedAnswers.some((a) => a.questionId === groupId)) {
        updatedAnswers.push({
          questionId: groupId,
          answer: "",
          documentUrl: url,
        });
      }
      setAnswers(updatedAnswers);
      onNotify("URL saved successfully");
    } catch (error) {
      console.error("Error saving URL:", error);
      onNotify("Failed to save URL");
    }
  };

  const handleFileUpload = async (groupId: string, files: FileList) => {
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      formData.append("groupId", groupId);

      const response = await fetch(`${API_BASE_URL}/D5E2F1A3`, {
        method: "POST",
        headers: {
          authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const data = await response.json();
      const updatedAnswers = answers.map((a) =>
        a.questionId === groupId ? { ...a, documentUrl: data.url } : a
      );
      if (!updatedAnswers.some((a) => a.questionId === groupId)) {
        updatedAnswers.push({
          questionId: groupId,
          answer: "",
          documentUrl: data.url,
        });
      }
      setAnswers(updatedAnswers);
      onNotify("File uploaded successfully");
    } catch (error) {
      console.error("Error uploading file:", error);
      onNotify("Failed to upload file");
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
          <div className="space-y-12">
            {groups.map((g) => (
              <div
                key={g.groupId}
                ref={g.groupId === group?.groupId ? selectedGroupRef : undefined}
                className={cn(
                  "pb-12 border-b border-teams-divider last:border-0"
                )}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold mb-2">{g.name}</h2>
                  <p className="text-muted-foreground">{g.description}</p>
                </div>

                <div className="space-y-8 mb-8">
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
                    <>
                      {g.questions.map((question, index) => (
                        <div key={question.questionId} className="space-y-4">
                          <div className="font-medium">
                            {index + 1}. {question.question}
                          </div>
                          {question.hint && (
                            <p className="text-sm text-muted-foreground">
                              Hint: {question.hint}
                            </p>
                          )}
                          <div className="relative">
                            <textarea
                              value={
                                answers.find((a) => a.questionId === question.questionId)
                                  ?.answer || ""
                              }
                              onChange={(e) =>
                                handleAnswerChange(question.questionId, e.target.value)
                              }
                              onBlur={(e) =>
                                handleAnswerBlur(question.questionId, e.target.value)
                              }
                              placeholder="Enter your answer..."
                              className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                            />
                          </div>
                        </div>
                      ))}
                      {group && g.groupId === group.groupId && (
                        <div className="pt-6 mt-8 border-t border-teams-divider">
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                "flex-1 p-4 border-2 border-dashed border-teams-border rounded-lg cursor-pointer teams-transition",
                                dragActive
                                  ? "border-primary bg-primary/5"
                                  : "hover:border-teams-accent"
                              )}
                              onClick={() => fileInputRef.current?.click()}
                              onDragOver={handleDragOver}
                              onDragLeave={handleDragLeave}
                              onDrop={(e) => handleDrop(e, g.groupId)}
                            >
                              <div className="flex flex-col items-center gap-2">
                                <Upload className="w-6 h-6 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {answers.find((a) => a.questionId === g.groupId)
                                    ?.documentUrl
                                    ? "File uploaded - Drop new file to replace"
                                    : "Drag & drop files here or click to browse"}
                                </span>
                              </div>
                              <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                onChange={(e) =>
                                  e.target.files &&
                                  handleFileUpload(g.groupId, e.target.files)
                                }
                              />
                            </div>
                            <div className="text-muted-foreground">or</div>
                            <div className="flex-1">
                              <input
                                type="url"
                                placeholder="Add documentation URL"
                                value={
                                  answers.find((a) => a.questionId === g.groupId)
                                    ?.documentUrl || ""
                                }
                                onChange={(e) =>
                                  handleUrlSubmit(g.groupId, e.target.value)
                                }
                                onBlur={(e) =>
                                  handleUrlSubmit(g.groupId, e.target.value)
                                }
                                className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
