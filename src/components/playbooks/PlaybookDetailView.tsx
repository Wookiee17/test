import { useState, useEffect, useRef } from "react";
import { PlaybookModel } from "@/types";
import { X, Save, Pencil, Plus, Loader2, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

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
      <div className="flex-1 h-full bg-teams flex flex-col items-center justify-center p-8">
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
    );
  }

  return (
    <div ref={containerRef} className="flex-1 h-full bg-teams overflow-y-auto flex flex-col">
      <div className="flex justify-between items-center p-4 border-b border-teams-divider">
        <div>
          <h2 className="text-xl font-semibold">
            {isEditing ? (
              <input
                type="text"
                value={editedPlaybook?.name || ''}
                onChange={(e) => setEditedPlaybook(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                className="bg-teams-input px-2 py-1 rounded-md text-xl font-semibold w-full focus:outline-none focus:ring-1 focus:ring-primary"
                disabled={isSaving}
              />
            ) : (
              selectedPlaybook?.name || 'Untitled'
            )}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedPlaybook?.headings?.length || 0} headings
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={addHeading}
                className="px-3 py-1.5 rounded-md bg-teams-hover teams-transition flex items-center gap-1.5 text-sm hover:bg-teams-hover-darker"
                disabled={isSaving}
              >
                <Plus className="w-4 h-4" /> Add Heading
              </button>
              <button
                onClick={onEditCancel}
                className="p-2 rounded-md bg-teams-hover teams-transition"
                disabled={isSaving}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={handleSave}
                className="p-2 rounded-md bg-teams-hover teams-transition flex items-center gap-1"
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin text-teams-icon-hover" />
                ) : (
                  <Save className="w-5 h-5 text-teams-icon-hover" />
                )}
              </button>
            </>
          ) : (
            <button
              onClick={() => setSelectedSecondaryItem("edit")}
              className="p-2 rounded-md bg-teams-hover teams-transition"
            >
              <Pencil className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div ref={contentRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {((isEditing ? editedPlaybook : selectedPlaybook)?.headings || []).map((heading, index) => (
          <div key={heading.id} className="bg-teams rounded-lg border border-teams-divider">
            <div className="p-4 border-b border-teams-divider bg-teams-hover">
              {isEditing ? (
                <div className="flex gap-4 items-center">
                  <div className="w-20">
                    <input
                      type="number"
                      value={heading.showSequence}
                      onChange={(e) => updateHeading(heading.id, heading.name, parseInt(e.target.value))}
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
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
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter heading name"
                      required
                      disabled={isSaving}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteHeading(heading.id)}
                    className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                    disabled={isSaving}
                  >
                    <X className="w-5 h-5 text-foreground" />
                  </button>
                </div>
              ) : (
                <h3 className="text-base font-medium">{heading.name}</h3>
              )}
            </div>

            <div className="p-4 space-y-4">
              {heading.questions.map((question, qIndex) => (
                <div key={question.id} className="space-y-2">
                  {isEditing ? (
                    <div className="flex gap-4 items-center">
                      <div className="w-20">
                        <input
                          type="number"
                          value={question.showSequence}
                          onChange={(e) => updateQuestion(heading.id, question.id, question.question, parseInt(e.target.value))}
                          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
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
                          className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                          placeholder="Enter question"
                          required
                          disabled={isSaving}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteQuestion(heading.id, question.id)}
                        className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                        disabled={isSaving}
                      >
                        <X className="w-5 h-5 text-foreground" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm">{question.question}</p>
                  )}
                </div>
              ))}
              {isEditing && (
                <button
                  type="button"
                  onClick={() => addQuestion(heading.id)}
                  className="w-full mt-4 px-3 py-2 rounded-md bg-teams-hover teams-transition flex items-center justify-center gap-1 text-sm hover:bg-teams-hover-darker"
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
  );
}