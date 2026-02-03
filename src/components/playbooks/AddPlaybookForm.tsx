import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  GripVertical,
} from "lucide-react";
import {
  PlaybookHeadingModel,
  SampleTemplateModel,
  PlaybookStage,
  PlaybookModel,
} from "@/types";
import { API_BASE_URL } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface PlaybookStageWithHeadings extends PlaybookStage {
  headings: PlaybookHeadingModel[];
}

interface AddPlaybookFormProps {
  onClose: () => void;
  onSubmit: (playbookData: {
    playbookName: string;
    stages: PlaybookStageWithHeadings[];
  }) => Promise<void>;
  editingPlaybook?: PlaybookModel | null;
  isEditing?: boolean;
}

export function AddPlaybookForm({
  onClose,
  onSubmit,
  editingPlaybook = null,
  isEditing = false,
}: AddPlaybookFormProps) {
  const [playbookName, setPlaybookName] = useState("");
  const [stages, setStages] = useState<PlaybookStageWithHeadings[]>([]);
  const [availableStages, setAvailableStages] = useState<PlaybookStage[]>([]);
  const [sampleTemplates, setSampleTemplates] = useState<SampleTemplateModel[]>(
    []
  );
  const [isLoadingStages, setIsLoadingStages] = useState(false);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set());
  const [selectedTemplate, setSelectedTemplate] =
    useState<SampleTemplateModel | null>(null);
  const [draggedItem, setDraggedItem] = useState<{
    type: "question" | "template";
    question?: string;
    headingName?: string;
    template?: SampleTemplateModel;
  } | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [dragOverHeading, setDragOverHeading] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch playbook stages
  const fetchPlaybookStages = useCallback(async () => {
    setIsLoadingStages(true);
    try {
      const response = await fetch(`${API_BASE_URL}/2C093C0F`, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch playbook stages: ${response.status}`);
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setAvailableStages(
          data
            .filter((stage: PlaybookStage) => stage.isActive)
            .sort(
              (a: PlaybookStage, b: PlaybookStage) =>
                a.showSequence - b.showSequence
            )
        );
      }
    } catch (error) {
      console.error("Error fetching playbook stages:", error);
      toast({
        variant: "destructive",
        title: "Failed to load playbook stages",
        description: "Please refresh the page or try again later.",
      });
    } finally {
      setIsLoadingStages(false);
    }
  }, [toast]);

  // Fetch sample playbook templates
  const fetchSampleTemplates = useCallback(async () => {
    setIsLoadingTemplates(true);
    try {
      const response = await fetch(`${API_BASE_URL}/5B4E530E`, {
        method: "POST",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch sample templates: ${response.status}`);
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setSampleTemplates(data);
      }
    } catch (error) {
      console.error("Error fetching sample templates:", error);
      toast({
        variant: "destructive",
        title: "Failed to load sample templates",
        description: "Please refresh the page or try again later.",
      });
    } finally {
      setIsLoadingTemplates(false);
    }
  }, [toast]);

  // Initialize form with editing data
  useEffect(() => {
    if (isEditing && editingPlaybook && availableStages.length > 0) {
      setPlaybookName(editingPlaybook.name);

      // Group headings by stage ID
      const headingsByStage = new Map<string, PlaybookHeadingModel[]>();
      const stageInfo = new Map<string, { name: string; showSequence: number }>();

      // First, collect all headings and group them by stage
      (editingPlaybook.headings || []).forEach((heading) => {
        const stageId = heading.stageId || "default-stage";
        const stageName = heading.stageName || "General";
        
        if (!headingsByStage.has(stageId)) {
          headingsByStage.set(stageId, []);
        }
        headingsByStage.get(stageId)!.push(heading);
        
        // Store stage info
        if (!stageInfo.has(stageId)) {
          // Try to find the stage in available stages, otherwise use default info
          const availableStage = availableStages.find(s => s.id === stageId);
          stageInfo.set(stageId, {
            name: availableStage?.stage || stageName,
            showSequence: availableStage?.showSequence || 999
          });
        }
      });

      // Create stage objects with their headings
      const stagesList: PlaybookStageWithHeadings[] = [];
      const expandedStageIds = new Set<string>();

      headingsByStage.forEach((headings, stageId) => {
        const info = stageInfo.get(stageId)!;
        const availableStage = availableStages.find(s => s.id === stageId);
        
        const stage: PlaybookStageWithHeadings = {
          id: stageId,
          stage: info.name,
          isActive: availableStage?.isActive ?? true,
          showSequence: info.showSequence,
          headings: headings.sort((a, b) => a.showSequence - b.showSequence)
        };
        
        stagesList.push(stage);
        expandedStageIds.add(stageId);
      });

      // Sort stages by their show sequence
      stagesList.sort((a, b) => a.showSequence - b.showSequence);

      setStages(stagesList);
      setExpandedStages(expandedStageIds);
    } else if (!isEditing) {
      // Reset form for add mode
      setPlaybookName("");
      setStages([]);
      setExpandedStages(new Set());
    }
  }, [isEditing, editingPlaybook, availableStages]);

  useEffect(() => {
    fetchPlaybookStages();
    fetchSampleTemplates();
  }, [fetchPlaybookStages, fetchSampleTemplates]);

  const addStage = () => {
    if (!selectedStageId) {
      toast({
        variant: "destructive",
        title: "Please select a stage",
        description: "Choose a stage from the dropdown before adding.",
      });
      return;
    }

    const selectedStage = availableStages.find((s) => s.id === selectedStageId);
    if (!selectedStage) return;

    // Check if stage already exists
    if (stages.some((s) => s.id === selectedStageId)) {
      toast({
        variant: "destructive",
        title: "Stage already added",
        description: "This stage has already been added to the playbook.",
      });
      return;
    }

    const newStage: PlaybookStageWithHeadings = {
      ...selectedStage,
      headings: [],
    };

    setStages([...stages, newStage]);
    setExpandedStages((prev) => new Set([...prev, selectedStage.id]));
    setSelectedStageId("");
  };

  const deleteStage = (stageId: string) => {
    setStages(stages.filter((s) => s.id !== stageId));
    setExpandedStages((prev) => {
      const newSet = new Set(prev);
      newSet.delete(stageId);
      return newSet;
    });
  };

  const toggleStageExpansion = (stageId: string) => {
    setExpandedStages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stageId)) {
        newSet.delete(stageId);
      } else {
        newSet.add(stageId);
      }
      return newSet;
    });
  };

  const addHeadingToStage = (stageId: string) => {
    const stage = stages.find(s => s.id === stageId);
    const newHeading: PlaybookHeadingModel = {
      id: crypto.randomUUID(),
      name: "",
      isActive: true,
      showSequence: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      questions: [],
      stageId: stageId === "default-stage" ? null : stageId,
      stageName: stage?.stage || null,
      description: null,
    };

    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          return {
            ...stage,
            headings: [
              ...stage.headings,
              { ...newHeading, showSequence: stage.headings.length + 1 },
            ],
          };
        }
        return stage;
      })
    );
  };

  const updateHeading = (
    stageId: string,
    headingId: string,
    headingName: string
  ) => {
    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          return {
            ...stage,
            headings: stage.headings.map((heading) =>
              heading.id === headingId
                ? { ...heading, name: headingName }
                : heading
            ),
          };
        }
        return stage;
      })
    );
  };

  const deleteHeading = (stageId: string, headingId: string) => {
    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          const newHeadings = stage.headings.filter((h) => h.id !== headingId);
          return {
            ...stage,
            headings: newHeadings.map((h, index) => ({
              ...h,
              showSequence: index + 1,
            })),
          };
        }
        return stage;
      })
    );
  };

  const addQuestionToHeading = (stageId: string, headingId: string) => {
    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          return {
            ...stage,
            headings: stage.headings.map((heading) => {
              if (heading.id === headingId) {
                const newQuestion = {
                  id: crypto.randomUUID(),
                  question: "",
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  isActive: true,
                  showSequence: heading.questions.length + 1,
                  answer: "",
                  isQuestionAsked: false,
                  isAnswerFound: false,
                };
                return {
                  ...heading,
                  questions: [...heading.questions, newQuestion],
                };
              }
              return heading;
            }),
          };
        }
        return stage;
      })
    );
  };

  const updateQuestion = (
    stageId: string,
    headingId: string,
    questionId: string,
    question: string
  ) => {
    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          return {
            ...stage,
            headings: stage.headings.map((heading) => {
              if (heading.id === headingId) {
                return {
                  ...heading,
                  questions: heading.questions.map((q) =>
                    q.id === questionId ? { ...q, question } : q
                  ),
                };
              }
              return heading;
            }),
          };
        }
        return stage;
      })
    );
  };

  const deleteQuestion = (
    stageId: string,
    headingId: string,
    questionId: string
  ) => {
    setStages(
      stages.map((stage) => {
        if (stage.id === stageId) {
          return {
            ...stage,
            headings: stage.headings.map((heading) => {
              if (heading.id === headingId) {
                const newQuestions = heading.questions.filter(
                  (q) => q.id !== questionId
                );
                return {
                  ...heading,
                  questions: newQuestions.map((q, index) => ({
                    ...q,
                    showSequence: index + 1,
                  })),
                };
              }
              return heading;
            }),
          };
        }
        return stage;
      })
    );
  };

  const handleQuestionDragStart = (question: string, headingName: string) => {
    setDraggedItem({ type: "question", question, headingName });
  };

  const handleTemplateDragStart = (template: SampleTemplateModel) => {
    setDraggedItem({ type: "template", template });
  };

  const handleDragOver = (e: React.DragEvent, stageId?: string) => {
    e.preventDefault();
    if (stageId && draggedItem && !dragOverHeading) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    // Only clear drag over if we're leaving the stage container
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverStage(null);
    }
  };

  const handleDrop = (
    e: React.DragEvent,
    stageId: string,
    headingId?: string
  ) => {
    e.preventDefault();
    if (!draggedItem) return;

    if (
      draggedItem.type === "question" &&
      draggedItem.question &&
      draggedItem.headingName
    ) {
      if (headingId) {
        // Drop question into existing heading
        const newQuestion = {
          id: crypto.randomUUID(),
          question: draggedItem.question,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
          showSequence: 1,
          answer: "",
          isQuestionAsked: false,
          isAnswerFound: false,
        };

        setStages(
          stages.map((stage) => {
            if (stage.id === stageId) {
              return {
                ...stage,
                headings: stage.headings.map((heading) => {
                  if (heading.id === headingId) {
                    return {
                      ...heading,
                      questions: [
                        ...heading.questions,
                        {
                          ...newQuestion,
                          showSequence: heading.questions.length + 1,
                        },
                      ],
                    };
                  }
                  return heading;
                }),
              };
            }
            return stage;
          })
        );

        toast({
          title: "Question Added",
          description: `Question has been added to the heading.`,
        });
      } else {
        // Don't allow dropping individual questions directly into stages
        // Show a message to guide the user
        toast({
          variant: "destructive",
          title: "Cannot drop question here",
          description: "Please drop questions into existing headings or drag the entire template instead.",
        });
        return;
      }
    } else if (draggedItem.type === "template" && draggedItem.template) {
      // Drop complete template into stage
      const template = draggedItem.template;
      const targetStage = stages.find(s => s.id === stageId);
      const newHeadings: PlaybookHeadingModel[] =
        template.sampleHeadingModels.map((heading, headingIndex) => ({
          id: crypto.randomUUID(),
          name: heading.headingName,
          isActive: true,
          showSequence: headingIndex + 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          stageId: stageId === "default-stage" ? null : stageId,
          stageName: targetStage?.stage || null,
          description: null,
          questions: heading.sampleQuestionModels.map(
            (question, questionIndex) => ({
              id: crypto.randomUUID(),
              question: question.question,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              isActive: true,
              showSequence: questionIndex + 1,
              answer: "",
              isQuestionAsked: false,
              isAnswerFound: false,
            })
          ),
        }));

      setStages(
        stages.map((stage) => {
          if (stage.id === stageId) {
            const updatedHeadings = [...stage.headings];
            newHeadings.forEach((newHeading, index) => {
              updatedHeadings.push({
                ...newHeading,
                showSequence: stage.headings.length + index + 1,
              });
            });

            return {
              ...stage,
              headings: updatedHeadings,
            };
          }
          return stage;
        })
      );

      toast({
        title: "Template Added",
        description: `"${
          template.templateName
        }" has been added to the stage with ${newHeadings.length} heading${
          newHeadings.length !== 1 ? "s" : ""
        }.`,
      });
    }

    setDraggedItem(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!playbookName.trim()) {
      toast({
        variant: "destructive",
        title: "Playbook name is required",
        description: "Please enter a name for the playbook.",
      });
      return;
    }

    if (stages.length === 0) {
      toast({
        variant: "destructive",
        title: "At least one stage is required",
        description: "Please add at least one stage to the playbook.",
      });
      return;
    }

    // Clean up stages and headings
    const cleanedStages = stages.map((stage) => ({
      ...stage,
      headings: stage.headings
        .map((heading) => ({
          ...heading,
          questions: heading.questions.filter((q) => q.question.trim() !== ""),
        }))
        .filter(
          (heading) =>
            heading.name.trim() !== "" || heading.questions.length > 0
        ),
    }));

    try {
      setIsSaving(true);
      await onSubmit({
        playbookName: playbookName.trim(),
        stages: cleanedStages,
      });
      toast({
        title: isEditing ? "Playbook Updated" : "Playbook Created",
        description: `${playbookName} has been ${
          isEditing ? "updated" : "created"
        } successfully.`,
      });
    } catch (error) {
      console.error("Error saving playbook:", error);
      toast({
        variant: "destructive",
        title: `Failed to ${isEditing ? "update" : "create"} playbook`,
        description: "Please try again later.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 h-full bg-teams overflow-y-auto">
      <div className="mx-auto w-full max-w-7xl">
        <div className="p-6 border-b border-teams-divider flex items-center justify-between">
          <h2 className="text-xs font-semibold">
            {isEditing ? "Edit Playbook" : "Add New Playbook"}
          </h2>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition disabled:opacity-50"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex flex-col xl:flex-row gap-6">
            {/* Left: Main form */}
            <div className="flex-1 space-y-6 min-w-0">
              {/* Playbook Name */}
              <div className="space-y-2">
                <label htmlFor="playbookName" className="text-xs font-medium">
                  Playbook Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="playbookName"
                  type="text"
                  value={playbookName}
                  onChange={(e) => setPlaybookName(e.target.value)}
                  placeholder="Enter playbook name..."
                  disabled={isSaving}
                  className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>

              {/* Add Stage Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-xs font-medium mb-2 block">
                      Add Stage
                    </label>
                    <select
                      value={selectedStageId}
                      onChange={(e) => setSelectedStageId(e.target.value)}
                      disabled={isSaving || isLoadingStages}
                      className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                    >
                      <option value="">Select a stage...</option>
                      {availableStages
                        .filter(
                          (stage) => !stages.some((s) => s.id === stage.id)
                        )
                        .map((stage) => (
                          <option key={stage.id} value={stage.id}>
                            {stage.stage}
                          </option>
                        ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addStage}
                    disabled={isSaving || !selectedStageId}
                    className="mt-6 px-4 py-2 rounded-md bg-teams-icon-hover text-primary-foreground teams-transition hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Stage
                  </button>
                </div>
              </div>

              {/* Stages */}
              <div className="space-y-4">
                {stages.map((stage) => (
                  <div
                    key={stage.id}
                    className={`bg-teams rounded-lg border transition-colors ${
                      dragOverStage === stage.id && draggedItem?.type === "template"
                        ? "border-primary bg-primary/5"
                        : dragOverStage === stage.id && draggedItem?.type === "question"
                        ? "border-red-500 bg-red-50"
                        : "border-teams-divider"
                    }`}
                    onDragOver={(e) => handleDragOver(e, stage.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => {
                      handleDrop(e, stage.id);
                      setDragOverStage(null);
                    }}
                  >
                    <div className="p-4 border-b border-teams-divider bg-teams-hover">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleStageExpansion(stage.id)}
                            className="p-1 rounded hover:bg-teams-hover-darker teams-transition"
                          >
                            {expandedStages.has(stage.id) ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          <h3 className="font-medium">{stage.stage}</h3>
                          <span className="text-xs text-muted-foreground">
                            ({stage.headings.length} heading
                            {stage.headings.length !== 1 ? "s" : ""})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addHeadingToStage(stage.id)}
                            className="px-3 py-1.5 rounded-md bg-teams-hover teams-transition flex items-center gap-1.5 text-sm hover:bg-teams-hover-darker"
                            disabled={isSaving}
                          >
                            <Plus className="w-4 h-4" /> Add Heading
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteStage(stage.id)}
                            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                            disabled={isSaving}
                          >
                            <X className="w-4 h-4 text-foreground" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {expandedStages.has(stage.id) && (
                      <div className="p-4 space-y-4">
                        {stage.headings.map((heading) => (
                          <div
                            key={heading.id}
                            className={`bg-teams-hover rounded-lg border transition-colors ${
                              dragOverHeading === heading.id && draggedItem?.type === "question"
                                ? "border-primary bg-primary/10" 
                                : draggedItem?.type === "question" 
                                ? "border-primary/50 hover:border-primary hover:bg-primary/5" 
                                : "border-teams-divider"
                            }`}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (draggedItem?.type === "question") {
                                setDragOverHeading(heading.id);
                              }
                            }}
                            onDragLeave={(e) => {
                              e.preventDefault();
                              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                setDragOverHeading(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDrop(e, stage.id, heading.id);
                              setDragOverHeading(null);
                            }}
                          >
                            <div className="p-3 border-b border-teams-divider">
                              <div className="flex gap-3 items-center">
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={heading.name}
                                    onChange={(e) =>
                                      updateHeading(
                                        stage.id,
                                        heading.id,
                                        e.target.value
                                      )
                                    }
                                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Enter heading name"
                                    disabled={isSaving}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    addQuestionToHeading(stage.id, heading.id)
                                  }
                                  className="px-2 py-1 rounded text-xs bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                                  disabled={isSaving}
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteHeading(stage.id, heading.id)
                                  }
                                  className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                                  disabled={isSaving}
                                >
                                  <X className="w-4 h-4 text-foreground" />
                                </button>
                              </div>
                            </div>

                            <div className={`p-3 space-y-2 ${
                              dragOverHeading === heading.id && draggedItem?.type === "question"
                                ? "bg-primary/5 border-t border-primary/20"
                                : ""
                            }`}>
                              {heading.questions.map((question) => (
                                <div
                                  key={question.id}
                                  className="flex gap-3 items-center"
                                >
                                  <div className="flex-1">
                                    <input
                                      type="text"
                                      value={question.question}
                                      onChange={(e) =>
                                        updateQuestion(
                                          stage.id,
                                          heading.id,
                                          question.id,
                                          e.target.value
                                        )
                                      }
                                      className="w-full h-8 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                                      placeholder="Enter question"
                                      disabled={isSaving}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteQuestion(
                                        stage.id,
                                        heading.id,
                                        question.id
                                      )
                                    }
                                    className="w-7 h-7 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                                    disabled={isSaving}
                                  >
                                    <X className="w-3 h-3 text-foreground" />
                                  </button>
                                </div>
                              ))}
                              
                              {dragOverHeading === heading.id && draggedItem?.type === "question" && (
                                <div className="text-center py-2 text-primary text-xs font-medium border border-primary/30 bg-primary/10 rounded">
                                  Drop question here
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        {stage.headings.length === 0 && (
                          <div
                            className={`text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg transition-colors ${
                              dragOverStage === stage.id &&
                              draggedItem?.type === "template"
                                ? "border-primary bg-primary/5"
                                : dragOverStage === stage.id &&
                                  draggedItem?.type === "question"
                                ? "border-red-500 bg-red-50"
                                : "border-teams-divider"
                            }`}
                          >
                            <p className="text-xs">
                              Drop complete templates here
                            </p>
                            <p className="text-xs mt-1">
                              Individual questions must be dropped into existing headings
                            </p>
                            <p className="text-xs mt-1">
                              You can also add headings manually
                            </p>
                            {dragOverStage === stage.id &&
                              draggedItem?.type === "template" &&
                              draggedItem.template && (
                                <p className="text-xs mt-2 text-primary font-medium">
                                  Will add{" "}
                                  {
                                    draggedItem.template.sampleHeadingModels
                                      .length
                                  }{" "}
                                  heading
                                  {draggedItem.template.sampleHeadingModels
                                    .length !== 1
                                    ? "s"
                                    : ""}{" "}
                                  from "{draggedItem.template.templateName}"
                                </p>
                              )}
                            {dragOverStage === stage.id &&
                              draggedItem?.type === "question" && (
                                <p className="text-xs mt-2 text-red-600 font-medium">
                                  Cannot drop individual questions here. Please drop into an existing heading.
                                </p>
                              )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {stages.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-xs">
                      No stages added yet. Select a stage from the dropdown
                      above to get started.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-teams-icon-hover text-primary-foreground rounded-md teams-transition hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving
                    ? "Saving..."
                    : isEditing
                    ? "Update Playbook"
                    : "Save Playbook"}
                </button>
              </div>
            </div>

            {/* Right: Templates sidebar */}
            <div className="w-full xl:w-96 shrink-0">
              <div className="xl:sticky xl:top-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium">
                    Sample Templates
                  </label>
                  <div className="rounded-md border border-teams-divider bg-teams p-3 max-h-96 overflow-y-auto">
                    {isLoadingTemplates ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading
                        templates...
                      </div>
                    ) : sampleTemplates.length === 0 ? (
                      <div className="text-xs text-muted-foreground">
                        No templates available.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {sampleTemplates.map((template) => (
                          <div
                            key={template.templateName}
                            className={`p-3 rounded-lg border cursor-pointer teams-transition relative ${
                              selectedTemplate?.templateName ===
                              template.templateName
                                ? "border-primary bg-primary/10"
                                : "border-teams-divider bg-teams-hover hover:bg-teams-hover-darker"
                            }`}
                            onClick={() =>
                              setSelectedTemplate(
                                selectedTemplate?.templateName ===
                                  template.templateName
                                  ? null
                                  : template
                              )
                            }
                          >
                            <div
                              className="font-medium text-sm mb-2 flex items-center gap-2 cursor-move"
                              draggable
                              onDragStart={(e) => {
                                e.stopPropagation();
                                handleTemplateDragStart(template);
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <GripVertical className="w-4 h-4 text-muted-foreground" />
                              {template.templateName}
                              <span className="text-xs text-muted-foreground ml-auto">
                                Drag entire template
                              </span>
                            </div>
                            <div className="space-y-2">
                              {template.sampleHeadingModels.map((heading) => (
                                <div
                                  key={heading.headingName}
                                  className="text-xs"
                                >
                                  <div className="font-medium text-muted-foreground mb-1">
                                    {heading.headingName}
                                  </div>
                                  <div className="space-y-1 ml-2">
                                    {heading.sampleQuestionModels.map(
                                      (question) => (
                                        <div
                                          key={question.question}
                                          className="p-2 bg-teams rounded text-xs cursor-move hover:bg-teams-hover teams-transition"
                                          draggable
                                          onDragStart={(e) => {
                                            e.stopPropagation();
                                            handleQuestionDragStart(
                                              question.question,
                                              heading.headingName
                                            );
                                          }}
                                        >
                                          <GripVertical className="w-3 h-3 inline mr-1 text-muted-foreground" />
                                          {question.question}
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p className="font-medium">Tip:</p>
                  <p>
                    â€¢ Drag the template name to add the entire template to a
                    stage
                  </p>
                  <p>
                    â€¢ Drag individual questions into existing headings only
                  </p>
                  <p>
                    â€¢ You can also add custom headings and questions manually
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

