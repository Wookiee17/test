import { useState, useEffect, useRef, DragEvent } from "react";
import { GroupQuestionModel, Question } from "@/types";
import { API_BASE_URL } from "@/lib/utils";
import { Upload } from "lucide-react";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";

interface KnowledgeDetailViewProps {
  group: GroupQuestionModel | null;
  groups: GroupQuestionModel[];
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
    // Load existing answers when groups change
    const loadAnswers = async () => {
      if (!groups.length) return;

      setIsLoading(true);
      try {
        const allAnswers = await Promise.all(
          groups.map(async (group) => {
            const response = await fetch(
              `${API_BASE_URL}/knowledge/answers/${group.id}`,
              {
                headers: {
                  authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
                },
              }
            );

            if (!response.ok) {
              throw new Error("Failed to load answers");
            }

            const data = await response.json();
            return data.map((item: AnswerResponse) => ({
              questionId: item.QuestionId,
              answer: item.Answer || "",
              documentUrl: item.DocumentUrl,
            }));
          })
        );

        setAnswers(allAnswers.flat());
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
    if (group && selectedGroupRef.current) {
      selectedGroupRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [group]);

  // Auto-save debounced function
  const saveAnswer = debounce(async (answer: Answer) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/knowledge/answers/${answer.questionId}`,
        {
          method: "PUT",
          headers: {
            authtoken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            QuestionId: answer.questionId,
            Answer: answer.answer,
            DocumentUrl: answer.documentUrl,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save answer");
      }

      onNotify("Answer saved successfully");
    } catch (error) {
      console.error("Error saving answer:", error);
      onNotify("Failed to save answer");
    }
  }, 1000);

  const handleAnswerChange = (questionId: string, value: string) => {
    const updatedAnswers = answers.map((a) =>
      a.questionId === questionId ? { ...a, answer: value } : a
    );
    if (!updatedAnswers.some((a) => a.questionId === questionId)) {
      updatedAnswers.push({ questionId, answer: value });
    }
    setAnswers(updatedAnswers);

    const answer = updatedAnswers.find((a) => a.questionId === questionId);
    if (answer) {
      saveAnswer(answer);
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

  const handleDrop = async (e: DragEvent, questionId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(questionId, e.dataTransfer.files);
    }
  };

  const handleUrlSubmit = async (questionId: string, url: string) => {
    if (!url.trim()) return;

    const updatedAnswers = answers.map((a) =>
      a.questionId === questionId ? { ...a, documentUrl: url } : a
    );
    if (!updatedAnswers.some((a) => a.questionId === questionId)) {
      updatedAnswers.push({ questionId, answer: "", documentUrl: url });
    }
    setAnswers(updatedAnswers);

    const answer = updatedAnswers.find((a) => a.questionId === questionId);
    if (answer) {
      saveAnswer(answer);
    }
  };

  const handleFileUpload = async (questionId: string, files: FileList) => {
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      formData.append("questionId", questionId);

      const response = await fetch(`${API_BASE_URL}/knowledge/upload`, {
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
        a.questionId === questionId ? { ...a, documentUrl: data.url } : a
      );
      if (!updatedAnswers.some((a) => a.questionId === questionId)) {
        updatedAnswers.push({ questionId, answer: "", documentUrl: data.url });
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
    <div className="flex-1 h-full bg-teams overflow-y-auto">
      <div className="p-8">
        <div className="space-y-12">
          {groups.map((g) => (
            <div
              key={g.id}
              ref={g.id === group?.id ? selectedGroupRef : undefined}
              className={cn(
                "pb-12 border-b border-teams-divider last:border-0"
              )}
            >
              <div className="mb-6">
                <h2 className="text-2xl font-semibold mb-2">{g.name}</h2>
                <p className="text-muted-foreground">{g.description}</p>
              </div>

              <div className="space-y-8 mb-8">
                {g.questions.map((question, index) => (
                  <div key={question.id} className="space-y-4">
                    <div className="font-medium">
                      {index + 1}. {question.question}
                    </div>
                    {question.hint && (
                      <p className="text-sm text-muted-foreground">
                        Hint: {question.hint}
                      </p>
                    )}
                    <textarea
                      value={
                        answers.find((a) => a.questionId === question.id)
                          ?.answer || ""
                      }
                      onChange={(e) =>
                        handleAnswerChange(question.id, e.target.value)
                      }
                      onBlur={(e) =>
                        handleAnswerChange(question.id, e.target.value)
                      }
                      placeholder="Enter your answer..."
                      className={cn(
                        "w-full min-h-[100px] p-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                      )}
                    />
                    {group && g.id === group.id && (
                      <div className="pt-4 border-t border-teams-divider">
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
                            onDrop={(e) => handleDrop(e, question.id)}
                          >
                            <div className="flex flex-col items-center gap-2">
                              <Upload className="w-6 h-6 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {answers.find((a) => a.questionId === question.id)?.documentUrl
                                  ? "File uploaded - Drop new file to replace"
                                  : "Drag & drop files here or click to browse"}
                              </span>
                            </div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              className="hidden"
                              onChange={(e) =>
                                e.target.files && handleFileUpload(question.id, e.target.files)
                              }
                            />
                          </div>
                          <div className="text-muted-foreground">or</div>
                          <div className="flex-1">
                            <input
                              type="url"
                              placeholder="Add documentation URL"
                              value={
                                answers.find((a) => a.questionId === question.id)
                                  ?.documentUrl || ""
                              }
                              onChange={(e) => handleUrlSubmit(question.id, e.target.value)}
                              onBlur={(e) => handleUrlSubmit(question.id, e.target.value)}
                              className={cn(
                                "w-full h-10 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
