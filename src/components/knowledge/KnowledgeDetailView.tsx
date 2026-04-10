import { useState, useEffect, useRef, DragEvent, useCallback } from "react";
import mammoth from "mammoth";
import { API_BASE_URL, GoLang_API_BASE_URL2 } from "@/lib/utils";
import { Upload, Sparkles, Copy, PenLine, ChevronUp, ChevronDown, Check, Trash2, Loader2, LinkIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/use-toast";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";
import ChatHeader from "../ChatHeader";
import { KnowledgeGroupQuestionModel } from "@/types/index";

interface KnowledgeDetailViewProps {
  group: KnowledgeGroupQuestionModel | null;
  groups: KnowledgeGroupQuestionModel[];
  onToggleDetails: () => void;
  onGroupsUpdated?: (groupId: string, questions: KnowledgeGroupQuestionModel["questions"]) => void;
  onQuestionsUpdated?: () => void;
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
  onGroupsUpdated,
  onQuestionsUpdated,
}: KnowledgeDetailViewProps) => {
  const [answers, setAnswers] = useState<Record<string, AnswerWithSource>>({});
  const [loadingAnswers, setLoadingAnswers] = useState<Record<string, boolean>>({});
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});
  const [hoveredSource, setHoveredSource] = useState<{ id: string; url: string } | null>(null);
  const [previewContent, setPreviewContent] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingUrl, setIsSubmittingUrl] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadedUrls, setUploadedUrls] = useState<{ id: string; url: string; title?: string }[]>([]);
  const [isLoadingUrls, setIsLoadingUrls] = useState(false);
  const [deletingUrlId, setDeletingUrlId] = useState<string | null>(null);
  const [urlToDelete, setUrlToDelete] = useState<{ id: string; url: string; title?: string } | null>(null);

  const fetchFilePreview = async (id: string, url: string) => {
    if (previewContent[id] !== undefined) return;
    setPreviewContent(prev => ({ ...prev, [id]: '' }));
    try {
      const isDocx = /\.(doc|docx)(\?|$)/i.test(url);
      const res = await fetch(url);
      if (isDocx) {
        const arrayBuffer = await res.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPreviewContent(prev => ({ ...prev, [id]: '__html__' + result.value }));
      } else if (/\.(xls|xlsx|ppt|pptx|pdf)(\?|$)/i.test(url)) {
        setPreviewContent(prev => ({ ...prev, [id]: '__unsupported__' }));
      } else {
        const text = await res.text();
        setPreviewContent(prev => ({ ...prev, [id]: text.slice(0, 800) }));
      }
    } catch {
      setPreviewContent(prev => ({ ...prev, [id]: 'Unable to load preview.' }));
    }
  };

  const formatSource = (source: string): string => {
    try {
      const url = new URL(source);
      const raw = url.pathname.split('/').filter(Boolean).pop() || url.hostname;
      // Decode URL encoding, then strip leading UUID prefix (e.g. "cd3f4282-...-Saleslife.ai%20-%20...")
      const decoded = decodeURIComponent(raw);
      // Remove UUID prefix pattern at start: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx-
      const withoutUuid = decoded.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[-_]?/i, '');
      return withoutUuid || decoded;
    } catch {
      return source.split(/[/\\]/).pop() || source;
    }
  };

  const toggleQuestion = (questionId: string) => {
    setExpandedQuestions(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedGroupRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const refreshAnswers = useCallback(async () => {
    if (!groups.length) return;

    const savedScrollTop = scrollContainerRef.current?.scrollTop ?? 0;

    // Initialize loading states for all questions
    const initialLoadingStates: Record<string, boolean> = {};
    groups.forEach(group => {
      group.questions.forEach(question => {
        initialLoadingStates[question.questionId] = true;
      });
    });
    setLoadingAnswers(initialLoadingStates);

    try {
      // Single bulk fetch for all answers at once
      const response = await fetch(`${GoLang_API_BASE_URL2}/F1E2D3C4`, {
        headers: {
          authtoken: localStorage.getItem('authToken') || '',
        },
      });

      if (!response.ok) {
        console.error('Failed to load knowledge base answers');
        return;
      }

      const data = await response.json();
      // Response shape: { org_id, questions: [{ id, text, group_id, answers: [{id, answer, source}] }] }
      const allAnswers: any[] = data?.questions ?? [];

      const newAnswers: Record<string, { manualAnswer: any; aiAnswers: any[] }> = {};
      const newExpanded: Record<string, boolean> = {};

      allAnswers.forEach(item => {
        const questionId = item.id;
        if (!questionId) return;
        const answers: any[] = Array.isArray(item.answers) ? item.answers : [];
        const manualAnswer = answers.find(a => a.source === "Manual");
        const aiAnswers = answers.filter(a => a.source !== "Manual");

        newAnswers[questionId] = {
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
        };

        if (manualAnswer?.answer) {
          newExpanded[questionId] = true;
        }
      });

      setAnswers(newAnswers);
      setExpandedQuestions(prev => ({ ...prev, ...newExpanded }));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = savedScrollTop;
          }
        });
      });
    } catch (error) {
      console.error('Error loading knowledge base answers:', error);
    } finally {
      setLoadingAnswers({});
    }
  }, [groups]);

  useEffect(() => {
    refreshAnswers();
  }, [groups]);

  const fetchUploadedUrls = useCallback(async () => {
    setIsLoadingUrls(true);
    try {
      const response = await fetch(`${GoLang_API_BASE_URL2}/A2C4E6F8`, {
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUploadedUrls(Array.isArray(data) ? data : data.items || []);
      }
    } catch (error) {
      console.error("Error fetching uploaded URLs:", error);
    } finally {
      setIsLoadingUrls(false);
    }
  }, []);

  useEffect(() => {
    fetchUploadedUrls();
  }, [fetchUploadedUrls]);

  const handleDeleteUrl = async (urlId: string) => {
    setDeletingUrlId(urlId);
    try {
      const response = await fetch(`${GoLang_API_BASE_URL2}/B3D5F7A9/${urlId}`, {
        method: "DELETE",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });
      if (response.ok) {
        toast({
          title: "URL deleted",
          description: "URL removed successfully.",
          duration: 3000,
        });
        fetchUploadedUrls();
        refreshAnswers();
      } else {
        throw new Error("Delete failed");
      }
    } catch (error) {
      console.error("Error deleting URL:", error);
      toast({
        title: "Failed to delete URL",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingUrlId(null);
    }
  };

  // Scroll to selected group when sidebar selection changes (#2508)
  useEffect(() => {
    if (!group) return;
    requestAnimationFrame(() => {
      selectedGroupRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [group?.groupId]);

  // Track if an API call is in progress and pending saves
  const saveInProgressRef = useRef(false);
  const pendingSaveRef = useRef<{ id: string; value: string } | null>(null);

  // Stable debounce ref — created once, resets timer on each call (fixes #347)
  const debouncedSaveRef = useRef(
    debounce((id: string, val: string, fn: (id: string, val: string) => Promise<void>) => {
      void fn(id, val);
    }, 1000)
  );

  // Auto-save function with proper delay handling
  const saveAnswer = useCallback(async (questionId: string, value: string) => {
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

      const response = await fetch(`${GoLang_API_BASE_URL2}/C9D0E1F2/${question.questionId}`, {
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
    } finally {
      saveInProgressRef.current = false;
    }
  }, [groups]);

  // Cleanup stable debounce ref on unmount (fixes #347)
  useEffect(() => {
    const debounced = debouncedSaveRef.current;
    return () => { debounced.cancel(); };
  }, []);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        manualAnswer: {
          id: questionId,
          answer: value,
          source: "Manual",
          documentUrl: prev[questionId]?.manualAnswer?.documentUrl || ""
        },
        aiAnswers: prev[questionId]?.aiAnswers || []
      }
    }));
    debouncedSaveRef.current(questionId, value, saveAnswer);
  };

  const handleAnswerBlur = (questionId: string, value: string) => {
    if (value.trim() === "") return;
    saveAnswer(questionId, value);
  };

  // Save question sequence for reorder (#333)
  const saveQuestionSequence = async (questionId: string, groupId: string, question: string, hint: string, showSequence: number) => {
    await fetch(`${API_BASE_URL}/E18837CA/${questionId}`, {
      method: "PUT",
      headers: {
        'authToken': localStorage.getItem('authToken') || '',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Id: questionId,
        GroupId: groupId,
        Question: question,
        Hint: hint || "",
        ShowSequence: showSequence,
        IsActive: true,
        CreatedDate: new Date().toISOString(),
        ModifiedDate: new Date().toISOString()
      })
    });
  };

  // Move question up/down (#333)
  const handleMoveQuestion = async (groupId: string, questionIndex: number, direction: 'up' | 'down') => {
    const targetGroup = groups.find(g => g.groupId === groupId);
    if (!targetGroup) return;
    const questions = [...targetGroup.questions];
    const swapIndex = direction === 'up' ? questionIndex - 1 : questionIndex + 1;
    if (swapIndex < 0 || swapIndex >= questions.length) return;

    const tempSeq = questions[questionIndex].showSequence;
    const updatedQuestions = questions.map((q, i) => {
      if (i === questionIndex) return { ...q, showSequence: questions[swapIndex].showSequence };
      if (i === swapIndex) return { ...q, showSequence: tempSeq };
      return q;
    });
    const sorted = [...updatedQuestions].sort((a, b) => a.showSequence - b.showSequence);
    onGroupsUpdated?.(groupId, sorted);

    try {
      await Promise.all([
        saveQuestionSequence(
          updatedQuestions[questionIndex].questionId,
          groupId,
          updatedQuestions[questionIndex].question,
          updatedQuestions[questionIndex].hint,
          updatedQuestions[questionIndex].showSequence
        ),
        saveQuestionSequence(
          updatedQuestions[swapIndex].questionId,
          groupId,
          updatedQuestions[swapIndex].question,
          updatedQuestions[swapIndex].hint,
          updatedQuestions[swapIndex].showSequence
        )
      ]);
    } catch (error) {
      console.error("Error saving question sequence:", error);
      toast({ title: "Failed to save order", description: "Please try again.", variant: "destructive", duration: 3000 });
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
    const { dismiss } = toast({
      title: "Processing your data...",
      description: "Your file is being uploaded.",
      duration: Infinity,
    });
    try {
      const formData = new FormData();
      formData.append("company_id", localStorage.getItem("orgId") || "");
      formData.append("file", files[0]);

      const response = await fetch(`${GoLang_API_BASE_URL2}/A1B2C3D4`, {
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

      dismiss();
      toast({
        title: "Processing completed",
        description: "Your file has been uploaded successfully.",
        duration: 3000,
      });
      refreshAnswers();
    } catch (error) {
      console.error("Error uploading file:", error);
      dismiss();
      toast({
        title: "Upload failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlSubmit = async (questionId: string | undefined, url: string) => {
    if (!questionId || !url.trim()) {
      return;
    }

    setIsSubmittingUrl(true);
    const { dismiss } = toast({
      title: "Processing your data...",
      description: "Your URL is being saved.",
      duration: Infinity,
    });

    try {
      const formData = new URLSearchParams();
      formData.append("company_id", "stringa");
      formData.append("url", url.trim());

      const response = await fetch(`${GoLang_API_BASE_URL2}/E5F6A7B8`, {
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

      dismiss();
      toast({
        title: "Processing completed",
        description: "Your URL has been saved successfully.",
        duration: 3000,
      });
      fetchUploadedUrls();
      refreshAnswers();
    } catch (error) {
      console.error("Error saving URL:", error);
      dismiss();
      toast({
        title: "Failed to save URL",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingUrl(false);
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
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="pb-8 border-b border-teams-divider mb-8">
            <h3 className="text-xs font-medium mb-6">Documentation</h3>
            <div className="flex items-start gap-6">
              {/* Left side: File upload */}
              <div className="flex-1 space-y-4">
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
                    <span className="text-xs text-center text-muted-foreground">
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
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.md,.txt"
                    disabled={!group?.groupId}
                  />
                </div>
                <div className="flex justify-center">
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

              {/* Right side: URL input + Uploaded URLs list */}
              <div className="flex-1 space-y-4">
                <div>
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
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      const url = (answers[group?.groupId]?.manualAnswer as Answer)?.documentUrl || "";
                      handleUrlSubmit(group?.groupId, url);
                    }}
                    disabled={!group?.groupId || isSubmittingUrl}
                    className={cn(
                      "w-[200px] h-10 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium flex items-center justify-center gap-2",
                      !group?.groupId || isSubmittingUrl ? "opacity-50 cursor-not-allowed" : ""
                    )}
                  >
                    {isSubmittingUrl ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit URL</span>
                    )}
                  </button>
                </div>

                {/* Uploaded URLs list */}
                {isLoadingUrls ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : uploadedUrls.length > 0 && (
                  <div className="pt-2">
                    <h4 className="text-xs font-medium mb-3">Uploaded URLs</h4>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {uploadedUrls.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-2 p-2 rounded-md bg-teams-hover/30 border border-teams-border"
                        >
                          <LinkIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-teams-accent hover:underline truncate flex-1"
                            title={item.url}
                          >
                            {item.title || item.url}
                          </a>
                          <button
                            onClick={() => setUrlToDelete(item)}
                            disabled={deletingUrlId === item.id}
                            className="shrink-0 p-1 rounded hover:bg-red-500/20 text-muted-foreground hover:text-red-400 teams-transition"
                            title="Delete URL"
                          >
                            {deletingUrlId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-medium">{g.name}</h3>
                    {g.description && (
                      <p className="text-muted-foreground mt-1">{g.description}</p>
                    )}
                  </div>
                </div>
                {g.questions && (
                  <>
                    <div className="space-y-6">
                      {g.questions.map((question, index) => (
                          <div key={question.questionId} className="pt-6 first:pt-0">
                            <div className="mb-3">
                              <div className="flex items-start gap-3">
                                <div className="flex flex-col gap-0.5 pt-0.5">
                                  <button
                                    onClick={() => handleMoveQuestion(g.groupId, index, 'up')}
                                    disabled={index === 0}
                                    className={cn("p-0.5 rounded teams-transition", index === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-teams-hover text-muted-foreground hover:text-foreground")}
                                    title="Move question up"
                                  >
                                    <ChevronUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleMoveQuestion(g.groupId, index, 'down')}
                                    disabled={index === g.questions.length - 1}
                                    className={cn("p-0.5 rounded teams-transition", index === g.questions.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-teams-hover text-muted-foreground hover:text-foreground")}
                                    title="Move question down"
                                  >
                                    <ChevronDown className="w-3 h-3" />
                                  </button>
                                </div>
                                <span className="text-xs font-medium text-muted-foreground pt-0.5">
                                  {index + 1}.
                                </span>
                                <div className="flex-1">
                                  <div className="flex items-start justify-between gap-2 mb-2">
                                    <h4 className="text-xs font-medium">
                                      {question.question}
                                    </h4>
                                    <button
                                      onClick={() => toggleQuestion(question.questionId)}
                                      className={cn(
                                        "flex-shrink-0 p-1 rounded teams-transition",
                                        expandedQuestions[question.questionId]
                                          ? "text-teams-accent"
                                          : "text-muted-foreground hover:text-foreground"
                                      )}
                                      title={expandedQuestions[question.questionId] ? "Collapse answer" : "Add your answer"}
                                    >
                                      <PenLine className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  {question.hint && (
                                    <p className="text-xs text-muted-foreground mb-3">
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
                                    <span className="text-xs text-muted-foreground">Loading answer...</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  {answers[question.questionId]?.aiAnswers.map((aiAnswer) => (
                                    <div key={aiAnswer.id} className="p-3 rounded-md bg-teams-input border border-teams-border">
                                      <div className="text-xs text-foreground mb-2">{(aiAnswer as Answer).answer}</div>
                                      <div className="flex items-center justify-between">
                                        <div
                                          className="relative flex items-center gap-1.5 min-w-0 cursor-pointer"
                                          onMouseEnter={() => {
                                            setHoveredSource({ id: aiAnswer.id, url: (aiAnswer as Answer).source });
                                            fetchFilePreview(aiAnswer.id, (aiAnswer as Answer).source);
                                          }}
                                          onMouseLeave={() => setHoveredSource(null)}
                                        >
                                          <div className="w-3 h-3 rounded-sm bg-teams-accent opacity-70 flex-shrink-0" />
                                          <span className="text-xs text-muted-foreground truncate max-w-[200px] hover:text-foreground teams-transition">
                                            {formatSource((aiAnswer as Answer).source)}
                                          </span>
                                          {hoveredSource?.id === aiAnswer.id && (() => {
                                            const src = (aiAnswer as Answer).source;
                                            const isWebUrl = /^https?:\/\//i.test(src) && !/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|md|txt)(\?|$)/i.test(src);
                                            const content = previewContent[aiAnswer.id];
                                            const isHtml = typeof content === 'string' && content.startsWith('__html__');
                                            return (
                                              <div className="absolute left-0 top-0 z-50 pt-5 w-80">
                                                <div className="rounded-lg border border-teams-border bg-teams shadow-xl overflow-hidden">
                                                  <div className="flex items-center gap-2 px-3 py-2 border-b border-teams-border bg-teams-input">
                                                    <div className="w-2.5 h-2.5 rounded-sm bg-teams-accent opacity-70 flex-shrink-0" />
                                                    <span className="text-xs text-muted-foreground truncate flex-1">
                                                      {formatSource(src)}
                                                    </span>
                                                    <a
                                                      href={src}
                                                      target="_blank"
                                                      rel="noopener noreferrer"
                                                      className="text-xs text-teams-accent hover:underline flex-shrink-0"
                                                    >
                                                      Open ↗
                                                    </a>
                                                  </div>
                                                  {isWebUrl ? (
                                                    <iframe
                                                      src={src}
                                                      className="w-full h-48 border-0 bg-white"
                                                      sandbox="allow-scripts allow-same-origin"
                                                      title={formatSource(src)}
                                                    />
                                                  ) : (
                                                    <div className="h-48 overflow-y-auto p-3 bg-teams-input">
                                                      {content === undefined ? (
                                                        <div className="flex items-center justify-center h-full gap-2">
                                                          <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent text-muted-foreground" />
                                                          <span className="text-xs text-muted-foreground">Loading...</span>
                                                        </div>
                                                      ) : content === '' ? (
                                                        <div className="flex items-center justify-center h-full">
                                                          <span className="text-xs text-muted-foreground">Loading...</span>
                                                        </div>
                                                      ) : content === '__unsupported__' ? (
                                                        <div className="flex items-center justify-center h-full">
                                                          <span className="text-xs text-muted-foreground">Preview not available for this file type.</span>
                                                        </div>
                                                      ) : isHtml ? (
                                                        <div
                                                          className="text-[11px] text-foreground leading-relaxed prose prose-sm max-w-none"
                                                          dangerouslySetInnerHTML={{ __html: content.slice('__html__'.length) }}
                                                        />
                                                      ) : (
                                                        <pre className="text-[11px] text-muted-foreground whitespace-pre-wrap break-words leading-relaxed font-mono">
                                                          {content}
                                                        </pre>
                                                      )}
                                                    </div>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })()}
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() => {
                                              const id = (aiAnswer as Answer).id;
                                              navigator.clipboard.writeText((aiAnswer as Answer).answer);
                                              setCopiedId(id);
                                              setTimeout(() => setCopiedId(null), 2000);
                                            }}
                                            className="flex items-center gap-1 text-xs text-teams-accent hover:text-teams-accent-hover teams-transition"
                                          >
                                            {copiedId === (aiAnswer as Answer).id
                                              ? <Check className="w-3.5 h-3.5 text-green-500" />
                                              : <Copy className="w-3.5 h-3.5" />
                                            }
                                          </button>
                                          <Sparkles className="w-4 h-4 text-teams-accent" />
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                  {expandedQuestions[question.questionId] && (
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
                                      autoFocus
                                      className="w-full min-h-[100px] p-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                                    />
                                  )}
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

      {/* Delete URL confirmation dialog */}
      <AlertDialog open={!!urlToDelete} onOpenChange={(open) => !open && setUrlToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete URL?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this URL? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUrlToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 text-white hover:bg-red-600"
              onClick={() => {
                if (urlToDelete) {
                  handleDeleteUrl(urlToDelete.id);
                  setUrlToDelete(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

