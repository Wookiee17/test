import { useState, useEffect } from "react";
import { PlaybookModel } from "@/types";
import { X, Save, Pencil } from "lucide-react";

interface PlaybookDetailViewProps {
  selectedPlaybook: PlaybookModel;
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
  const [editedPlaybook, setEditedPlaybook] = useState<PlaybookModel>({ ...selectedPlaybook, headings: selectedPlaybook?.headings || [] });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEditedPlaybook({ ...selectedPlaybook, headings: selectedPlaybook?.headings || [] });
  }, [selectedPlaybook]);

  const updateHeading = (headingId: string, headingName: string) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => 
        h.id === headingId ? { ...h, name: headingName } : h
      )
    }));
  };

  const updateQuestion = (headingId: string, questionId: string, question: string) => {
    setEditedPlaybook(prev => ({
      ...prev,
      headings: (prev?.headings || []).map(h => {
        if (h.id === headingId) {
          return {
            ...h,
            questions: (h?.questions || []).map(q => 
              q.id === questionId ? { ...q, question } : q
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
      await onEdit(editedPlaybook);
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error saving playbook:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 h-full bg-teams overflow-hidden flex flex-col">
      <div className="flex justify-between items-center p-4 border-b border-teams-divider">
        <div>
          <h2 className="text-xl font-semibold">
            {isEditing ? (
              <input
                type="text"
                value={editedPlaybook?.name || ''}
                onChange={(e) => setEditedPlaybook(prev => ({ ...prev, name: e.target.value }))}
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
                onClick={onEditCancel}
                className="p-2 rounded-md bg-teams-hover teams-transition"
                disabled={isSaving}
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={handleSave}
                className="p-2 rounded-md bg-teams-hover teams-transition"
                disabled={isSaving}
              >
                <Save className="w-5 h-5 text-teams-icon-hover" />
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

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {((isEditing ? editedPlaybook : selectedPlaybook)?.headings || []).map((heading, index) => (
          <div key={heading.id} className="bg-teams rounded-lg border border-teams-divider">
            <div className="p-4 border-b border-teams-divider bg-teams-hover">
              {isEditing ? (
                <input
                  type="text"
                  value={heading.name}
                  onChange={(e) => updateHeading(heading.id, e.target.value)}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Enter heading name"
                  required
                  disabled={isSaving}
                />
              ) : (
                <h3 className="text-base font-medium">{heading.name}</h3>
              )}
            </div>

            <div className="p-4 space-y-4">
              {heading.questions.map((question, qIndex) => (
                <div key={question.id} className="space-y-2">
                  {isEditing ? (
                    <input
                      type="text"
                      value={question.question}
                      onChange={(e) => updateQuestion(heading.id, question.id, e.target.value)}
                      className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="Enter question"
                      required
                      disabled={isSaving}
                    />
                  ) : (
                    <p className="text-sm">{question.question}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}