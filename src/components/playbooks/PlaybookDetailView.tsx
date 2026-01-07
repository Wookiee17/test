import { useState, useEffect, useRef, useCallback } from "react";
import { PlaybookModel, PlaybookStage } from "@/types";
import { X, Save, Pencil, Plus, Loader2, BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { cn, API_BASE_URL } from "@/lib/utils";
import ChatHeader from "@/components/ChatHeader";

interface PlaybookDetailViewProps {
  selectedPlaybook: PlaybookModel | null;
  isEditing: boolean;
  onEdit: (playbook: PlaybookModel) => Promise<void>;
  onEditCancel: () => void;
  setSelectedSecondaryItem: (item: string | null) => void;
}

export function PlaybookDetailView({
  selectedPlaybook,
  isEditing,
  onEdit,
  onEditCancel,
  setSelectedSecondaryItem,
}: PlaybookDetailViewProps) {
  const [editedPlaybook, setEditedPlaybook] = useState<PlaybookModel | null>(selectedPlaybook ? { ...selectedPlaybook, headings: selectedPlaybook?.headings || [] } : null);
  const [isSaving, setIsSaving] = useState(false);
  const [availableStages, setAvailableStages] = useState<PlaybookStage[]>([]);
  const [isLoadingStages, setIsLoadingStages] = useState(false);
  const [collapsedStages, setCollapsedStages] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedPlaybook) {
      setEditedPlaybook({ ...selectedPlaybook, headings: selectedPlaybook?.headings || [] });
    } else {
      setEditedPlaybook(null);
    }
  }, [selectedPlaybook]);

  // Effect to scroll to bottom when headings are added
  useEffect(() => {
    // Only scroll if we're in edit mode and headings exist
    if (isEditing && editedPlaybook?.headings?.length > 0) {
      scrollToBottom();
    }
  }, [isEditing, editedPlaybook?.headings?.length]);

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
    } finally {
      setIsLoadingStages(false);
    }
  }, []);

  useEffect(() => {
    if (selectedPlaybook) {
      fetchPlaybookStages();
    }
  }, [selectedPlaybook, fetchPlaybookStages]);

  const scrollToBottom = () => {
    // First attempt immediate scroll
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
    
    // Then try with a short delay
    setTimeout(() => {
      if (contentRef.current) {
        contentRef.current.scrollTop = contentRef.current.scrollHeight;
      }
    }, 100);
    
    // Finally try with a longer delay to ensure DOM has updated
    setTimeout(() => {
      if (contentRef.current) {
        contentRef.current.scrollTo({
          top: contentRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 300);
  };

  const toggleStageCollapse = (stageId: string) => {
    setCollapsedStages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stageId)) {
        newSet.delete(stageId);
      } else {
        newSet.add(stageId);
      }
      return newSet;
    });
  };

  const addHeading = () => {
    setEditedPlaybook(prev => {
      const newHeadingSequence = (prev?.headings?.length || 0) + 1;
      return {
        ...prev,
        headings: [
          ...(prev?.headings || []),
          {
            id: crypto.randomUUID(),
            name: "",
            isActive: true,
            showSequence: newHeadingSequence,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            questions: []
          }
        ]
      };
    });
    
    // Scroll to bottom after adding a heading
    scrollToBottom();
  };

  const addQuestion = (headingId: string) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => {
        if (h.id === headingId) {
          return {
            ...h,
            questions: [
              ...h.questions,
              {
                id: crypto.randomUUID(),
                question: "",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isActive: true,
                showSequence: h.questions.length + 1,
                answer: "",
                isQuestionAsked: false,
                isAnswerFound: false
              }
            ]
          };
        }
        return h;
      })
    }));
  };

  const updateHeading = (headingId: string, headingName: string, sequence?: number) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => 
        h.id === headingId ? { 
          ...h, 
          name: headingName,
          ...(sequence !== undefined && { showSequence: sequence })
        } : h
      )
    }));
  };

  const deleteHeading = (headingId: string) => {
    setEditedPlaybook(prev => {
      const newHeadings = (prev?.headings || []).filter(h => h.id !== headingId);
      return {
        ...prev,
        headings: newHeadings.map((h, index) => ({
          ...h,
          showSequence: index + 1
        }))
      };
    });
  };

  const deleteQuestion = (headingId: string, questionId: string) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => {
        if (h.id === headingId) {
          const newQuestions = h.questions.filter(q => q.id !== questionId);
          return {
            ...h,
            questions: newQuestions.map((q, index) => ({
              ...q,
              showSequence: index + 1
            }))
          };
        }
        return h;
      })
    }));
  };

  const updateQuestion = (headingId: string, questionId: string, question: string, sequence?: number) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => {
        if (h.id === headingId) {
          return {
            ...h,
            questions: (h?.questions || []).map(q => 
              q.id === questionId ? { 
                ...q, 
                question,
                ...(sequence !== undefined && { showSequence: sequence })
              } : q
            )
          };
        }
        return h;
      })
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      if (editedPlaybook) {
        await onEdit(editedPlaybook);
        setSelectedSecondaryItem("details");
      }
    } catch (error) {
      console.error("Error saving playbook:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!selectedPlaybook) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Playbooks" />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-teams-hover rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8 text-primary/70" />
            </div>
            <h2 className="text-xl font-semibold mb-3">No Playbook Selected</h2>
            <p className="text-muted-foreground mb-6">
              Select a playbook from the list to view its details or create a new playbook to get started.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={selectedPlaybook?.name || "Playbook"}
        rightContent={
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={addHeading}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
                  disabled={isSaving}
                >
                  <Plus className="w-4 h-4" /> Add Heading
                </button>
                <button
                  onClick={onEditCancel}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : null}
                  Save
                </button>
              </>
            ) : (
              <button
                onClick={() => setSelectedSecondaryItem("edit")}
                className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
              >
                Edit
              </button>
            )}
          </div>
        }
      />
      <div ref={contentRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold">
            {isEditing ? (
              <input
                type="text"
                value={editedPlaybook?.name || ""}
                onChange={(e) =>
                  setEditedPlaybook((prev) =>
                    prev ? { ...prev, name: e.target.value } : null
                  )
                }
                className="bg-teams-input px-2 py-1 rounded-md text-xl font-semibold w-full focus:outline-none focus:ring-1 focus:ring-primary"
                disabled={isSaving}
              />
            ) : (
              selectedPlaybook?.name || "Untitled"
            )}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {(() => {
              const headings = selectedPlaybook?.headings || [];
              const stageIds = new Set(headings.filter((h) => h.stageId).map((h) => h.stageId));
              const stageCount = stageIds.size;
              const unstagedCount = headings.filter((h) => !h.stageId).length;

              if (stageCount === 0) {
                return `${headings.length} headings`;
              }

              const parts = [];
              if (stageCount > 0) {
                parts.push(`${stageCount} stage${stageCount !== 1 ? "s" : ""}`);
              }
              if (unstagedCount > 0) {
                parts.push(`${unstagedCount} ungrouped`);
              }

              return parts.join(", ");
            })()}
          </p>
        </div>
        {(() => {
          const currentPlaybook = isEditing ? editedPlaybook : selectedPlaybook;
          const headings = currentPlaybook?.headings || [];
          
          // Group headings by stage
          const stageGroups = new Map<string, typeof headings>();
          const unstagedHeadings: typeof headings = [];
          
          headings.forEach(heading => {
            if (heading.stageId) {
              const stageKey = heading.stageId;
              
              if (!stageGroups.has(stageKey)) {
                stageGroups.set(stageKey, []);
              }
              stageGroups.get(stageKey)!.push(heading);
            } else {
              unstagedHeadings.push(heading);
            }
          });

          // Sort stages by their sequence from availableStages
          const sortedStageEntries = Array.from(stageGroups.entries()).sort(([stageIdA], [stageIdB]) => {
            const stageA = availableStages.find(s => s.id === stageIdA);
            const stageB = availableStages.find(s => s.id === stageIdB);
            return (stageA?.showSequence || 0) - (stageB?.showSequence || 0);
          });

          return (
            <>
              {/* Render staged headings */}
              {sortedStageEntries.map(([stageId, stageHeadings]) => {
                // Find the stage name from availableStages
                const stage = availableStages.find(s => s.id === stageId);
                const stageName = stage?.stage || stageHeadings[0]?.stageName || 'Unknown Stage';
                const isCollapsed = collapsedStages.has(stageId);
                
                return (
                  <div key={stageId} className="bg-teams rounded-lg border border-teams-divider shadow-sm overflow-hidden">
                    <button
                      onClick={() => toggleStageCollapse(stageId)}
                      className="w-full flex items-center gap-3 p-4 bg-teams-hover hover:bg-teams-hover-darker transition-all duration-200 border-b border-teams-divider"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {isCollapsed ? (
                          <ChevronRight className="w-5 h-5 text-primary transition-transform duration-200" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-primary transition-transform duration-200" />
                        )}
                        <div className="w-3 h-3 bg-primary rounded-full shadow-sm"></div>
                        <h2 className="text-lg font-semibold text-foreground">{stageName}</h2>
                        <div className="px-2 py-1 bg-muted/20 rounded-full">
                          <span className="text-xs font-medium text-foreground">
                            {stageHeadings.length} heading{stageHeadings.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </button>
                    
                    <div className={cn(
                      "transition-all duration-300 ease-in-out overflow-hidden",
                      isCollapsed ? "max-h-0 opacity-0" : "max-h-[2000px] opacity-100"
                    )}>
                      <div className="p-4 space-y-4">
                        {stageHeadings.map((heading) => (
                          <div key={heading.id} className="bg-teams rounded-lg border border-teams-divider shadow-sm hover:shadow-md transition-shadow duration-200">
                            <div className="p-4 border-b border-teams-divider bg-teams-hover rounded-t-lg">
                              {isEditing ? (
                                <div className="flex gap-4 items-center">
                                  <div className="w-20">
                                    <input
                                      type="number"
                                      value={heading.showSequence}
                                      onChange={(e) => updateHeading(heading.id, heading.name, parseInt(e.target.value))}
                                      className="w-full h-9 px-3 rounded-md bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                      placeholder="Seq"
                                      min="1"
                                      required
                                      disabled={isSaving}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <input
                                      type="text"
                                      value={heading.name}
                                      onChange={(e) => updateHeading(heading.id, e.target.value)}
                                      className="w-full h-9 px-3 rounded-md bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                      placeholder="Enter heading name"
                                      required
                                      disabled={isSaving}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteHeading(heading.id)}
                                    className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker text-red-600 transition-colors duration-200"
                                    disabled={isSaving}
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <h3 className="text-base font-semibold text-foreground">{heading.name}</h3>
                              )}
                            </div>

                            <div className="p-4 space-y-3 bg-teams rounded-b-lg">
                              {heading.questions.map((question) => (
                                <div key={question.id} className="bg-teams-hover rounded-md p-3 border border-teams-divider">
                                  {isEditing ? (
                                    <div className="flex gap-3 items-center">
                                      <div className="w-16">
                                        <input
                                          type="number"
                                          value={question.showSequence}
                                          onChange={(e) => updateQuestion(heading.id, question.id, question.question, parseInt(e.target.value))}
                                          className="w-full h-8 px-2 rounded bg-teams-input border border-teams-divider text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                                          placeholder="Seq"
                                          min="1"
                                          required
                                          disabled={isSaving}
                                        />
                                      </div>
                                      <div className="flex-1">
                                        <input
                                          type="text"
                                          value={question.question}
                                          onChange={(e) => updateQuestion(heading.id, question.id, e.target.value)}
                                          className="w-full h-8 px-3 rounded bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                                          placeholder="Enter question"
                                          required
                                          disabled={isSaving}
                                        />
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => deleteQuestion(heading.id, question.id)}
                                        className="w-8 h-8 rounded flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker text-red-600 transition-colors duration-200"
                                        disabled={isSaving}
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-foreground leading-relaxed">{question.question}</p>
                                  )}
                                </div>
                              ))}
                              {isEditing && (
                                <button
                                  type="button"
                                  onClick={() => addQuestion(heading.id)}
                                  className="w-full mt-3 px-3 py-2 rounded-md bg-primary/10 hover:bg-primary/20 text-primary transition-colors duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                                  disabled={isSaving}
                                >
                                  <Plus className="w-4 h-4" /> Add Question
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Render unstaged headings */}
              {unstagedHeadings.length > 0 && (
                <div className="bg-teams rounded-lg border border-teams-divider shadow-sm overflow-hidden">
                  <div className="flex items-center gap-3 p-4 bg-teams-hover border-b border-teams-divider">
                    <div className="w-3 h-3 bg-muted-foreground rounded-full shadow-sm"></div>
                    <h2 className="text-lg font-semibold text-muted-foreground">Ungrouped</h2>
                    <div className="px-2 py-1 bg-muted/20 rounded-full">
                      <span className="text-xs font-medium text-muted-foreground">
                        {unstagedHeadings.length} heading{unstagedHeadings.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4 space-y-4">
                    {unstagedHeadings.map((heading) => (
                      <div key={heading.id} className="bg-teams rounded-lg border border-teams-divider shadow-sm hover:shadow-md transition-shadow duration-200">
                        <div className="p-4 border-b border-teams-divider bg-teams-hover rounded-t-lg">
                          {isEditing ? (
                            <div className="flex gap-4 items-center">
                              <div className="w-20">
                                <input
                                  type="number"
                                  value={heading.showSequence}
                                  onChange={(e) => updateHeading(heading.id, heading.name, parseInt(e.target.value))}
                                  className="w-full h-9 px-3 rounded-md bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                  placeholder="Seq"
                                  min="1"
                                  required
                                  disabled={isSaving}
                                />
                              </div>
                              <div className="flex-1">
                                <input
                                  type="text"
                                  value={heading.name}
                                  onChange={(e) => updateHeading(heading.id, e.target.value)}
                                  className="w-full h-9 px-3 rounded-md bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                  placeholder="Enter heading name"
                                  required
                                  disabled={isSaving}
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteHeading(heading.id)}
                                className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker text-red-600 transition-colors duration-200"
                                disabled={isSaving}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <h3 className="text-base font-semibold text-foreground">{heading.name}</h3>
                          )}
                        </div>

                        <div className="p-4 space-y-3 bg-teams rounded-b-lg">
                          {heading.questions.map((question) => (
                            <div key={question.id} className="bg-teams-hover rounded-md p-3 border border-teams-divider">
                              {isEditing ? (
                                <div className="flex gap-3 items-center">
                                  <div className="w-16">
                                    <input
                                      type="number"
                                      value={question.showSequence}
                                      onChange={(e) => updateQuestion(heading.id, question.id, question.question, parseInt(e.target.value))}
                                      className="w-full h-8 px-2 rounded bg-teams-input border border-teams-divider text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                                      placeholder="Seq"
                                      min="1"
                                      required
                                      disabled={isSaving}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <input
                                      type="text"
                                      value={question.question}
                                      onChange={(e) => updateQuestion(heading.id, question.id, e.target.value)}
                                      className="w-full h-8 px-3 rounded bg-teams-input border border-teams-divider text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                                      placeholder="Enter question"
                                      required
                                      disabled={isSaving}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteQuestion(heading.id, question.id)}
                                    className="w-8 h-8 rounded flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker text-red-600 transition-colors duration-200"
                                    disabled={isSaving}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <p className="text-sm text-foreground leading-relaxed">{question.question}</p>
                              )}
                            </div>
                          ))}
                          {isEditing && (
                            <button
                              type="button"
                              onClick={() => addQuestion(heading.id)}
                              className="w-full mt-3 px-3 py-2 rounded-md bg-primary/10 hover:bg-primary/20 text-primary transition-colors duration-200 flex items-center justify-center gap-2 text-sm font-medium"
                              disabled={isSaving}
                            >
                              <Plus className="w-4 h-4" /> Add Question
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}