import { useState, useEffect } from "react";
import { GroupQuestionModel, Question } from "@/types";
import { cn } from "@/lib/utils";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import ChatHeader from "@/components/ChatHeader";
import { toast } from "@/components/ui/use-toast";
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

interface GroupDetailViewProps {
  group: GroupQuestionModel | null;
  onToggleDetails: () => void;
  onUpdateQuestions: (groupId: string, questions: Question[]) => void;
  onRefetch?: () => void;
}

// Normalize API fields — the API may return id, Id, or questionId
const normalizeQuestions = (raw: any[]): Question[] =>
  (raw || []).map((q: any) => ({
    id: q.id || q.Id || q.questionId || q.QuestionId,
    groupId: q.groupId || q.GroupId,
    question: q.question || q.Question,
    hint: q.hint || q.Hint || "",
    isActive: q.isActive ?? q.IsActive ?? true,
    createdDate: q.createdDate || q.CreatedDate,
    modifiedDate: q.modifiedDate || q.ModifiedDate,
    showSequence: q.showSequence ?? q.ShowSequence ?? 0,
  }));

export const GroupDetailView = ({
  group,
  onToggleDetails,
  onUpdateQuestions,
  onRefetch,
}: GroupDetailViewProps) => {
  const [questions, setQuestions] = useState<Question[]>(normalizeQuestions(group?.questions || []));
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({ question: "", hint: "", showSequence: 1 });
  const [deleteQuestionId, setDeleteQuestionId] = useState<string | null>(null);

  // Update questions when group changes
  useEffect(() => {
    if (group) {
      const normalized = normalizeQuestions(group.questions || []);
      setQuestions(normalized);
      setEditingQuestion(null);
      setIsAddingQuestion(false);
      setDeleteQuestionId(null);
      setNewQuestion({ question: "", hint: "", showSequence: normalized.length + 1 });
    }
  }, [group]);

  if (!group) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Groups" />
        <div className="flex-1 p-8 flex items-center justify-center text-muted-foreground">
          Select a group to view details
        </div>
      </div>
    );
  }

  const handleAddQuestion = async () => {
    try {
      const utcNow = new Date("2025-03-08T10:45:25Z").toISOString();
      const response = await fetch(`${API_BASE_URL}/0C32DF0C`, {
        method: "POST",
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          Id: "00000000-0000-0000-0000-000000000000",
          GroupId: group.id,
          Question: newQuestion.question,
          Hint: newQuestion.hint,
          CreatedDate: utcNow,
          ModifiedDate: utcNow,
          IsActive: true,
          ShowSequence: newQuestion.showSequence
        })
      });

      if (!response.ok) {
        throw new Error("Failed to add question");
      }

      const addedQuestion = await response.json();
      if (!addedQuestion) {
        throw new Error("No question data received from server");
      }

      const newQuestionItem: Question = {
        id: addedQuestion.Id,
        groupId: addedQuestion.GroupId,
        question: addedQuestion.Question,
        hint: addedQuestion.Hint,
        isActive: addedQuestion.IsActive,
        createdDate: addedQuestion.CreatedDate,
        modifiedDate: addedQuestion.ModifiedDate,
        showSequence: addedQuestion.ShowSequence
      };

      const updatedQuestions = [...questions, newQuestionItem].sort((a, b) => a.showSequence - b.showSequence);
      setQuestions(updatedQuestions);
      onUpdateQuestions(group.id, updatedQuestions);
      setIsAddingQuestion(false);
      setNewQuestion({ question: "", hint: "", showSequence: updatedQuestions.length + 1 });
      toast({ title: "Question added" });
      onRefetch?.();
    } catch (error) {
      console.error("Error adding question:", error);
    }
  };

  const handleUpdateQuestion = async (questionId: string) => {
    if (!editingQuestion) return;

    try {
      const utcNow = new Date("2025-03-08T10:45:25Z").toISOString();
      const response = await fetch(`${API_BASE_URL}/E18837CA/${questionId}`, {
        method: "PUT",
        headers: {
          'accept': '*/*',
          'authToken': localStorage.getItem('authToken') || '',
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          Id: questionId,
          GroupId: group.id,
          Question: editingQuestion.question,
          Hint: editingQuestion.hint,
          CreatedDate: editingQuestion.createdDate,
          ModifiedDate: utcNow,
          IsActive: editingQuestion.isActive,
          ShowSequence: editingQuestion.showSequence
        })
      });

      if (!response.ok) {
        throw new Error("Failed to update question");
      }

      const updatedQuestions = questions.map(q => q.id === questionId ? {
        ...editingQuestion,
        modifiedDate: utcNow
      } : q).sort((a, b) => a.showSequence - b.showSequence);
      
      setQuestions(updatedQuestions);
      onUpdateQuestions(group.id, updatedQuestions);
      setEditingQuestion(null);
      toast({ title: "Question updated" });
    } catch (error) {
      console.error("Error updating question:", error);
      toast({ title: "Failed to update question", variant: "destructive" });
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deleteQuestionId) return;
    const questionId = deleteQuestionId;
    setDeleteQuestionId(null);
    setEditingQuestion(null);
    try {
      const response = await fetch(`${API_BASE_URL}/2A4B682E/${questionId}`, {
        method: "DELETE",
        headers: {
          'accept': '*/*',
          'authToken': localStorage.getItem('authToken') || '',
          'content-type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error("Failed to delete question");
      }

      const updatedQuestions = questions.filter(q => q.id !== questionId);
      setQuestions(updatedQuestions);
      onUpdateQuestions(group.id, updatedQuestions);
      toast({ title: "Question deleted" });
    } catch (error) {
      console.error("Error deleting question:", error);
      toast({ title: "Failed to delete question", variant: "destructive" });
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={group.name || "Group"}
        rightContent={
          <button
            onClick={() => setIsAddingQuestion(true)}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            Add Question
          </button>
        }
      />
      <div className="flex-1 overflow-y-auto bg-teams p-6">
        <div className="max-w-3xl mx-auto space-y-4">
            {isAddingQuestion && (
              <div className="p-4 rounded-lg border border-teams-divider">
                <input
                  type="text"
                  value={newQuestion.question}
                  onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                  placeholder="Enter question"
                  className="w-full p-2 mb-2 bg-teams-input rounded-md"
                />
                <input
                  type="text"
                  value={newQuestion.hint}
                  onChange={(e) => setNewQuestion({ ...newQuestion, hint: e.target.value })}
                  placeholder="Enter hint (optional)"
                  className="w-full p-2 mb-2 bg-teams-input rounded-md"
                />
                <input
                  type="number"
                  value={newQuestion.showSequence}
                  onChange={(e) => setNewQuestion({ ...newQuestion, showSequence: parseInt(e.target.value) || 0 })}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
                  required
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    onClick={() => setIsAddingQuestion(false)}
                    className="px-3 py-1 rounded-md hover:bg-teams-hover teams-transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddQuestion}
                    className="px-3 py-1 rounded-md bg-[#444791] text-white hover:bg-[#444791]/90 teams-transition"
                    disabled={!newQuestion.question.trim()}
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            {questions?.map((question, index) => (
              question && (
                <div
                  key={question.id}
                  className="p-4 rounded-lg border border-teams-divider"
                >
                  {editingQuestion !== null && editingQuestion?.id === question.id ? (
                    <div>
                      <input
                        type="text"
                        value={editingQuestion.question}
                        onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                        className="w-full p-2 mb-2 bg-teams-input rounded-md"
                      />
                      <input
                        type="text"
                        value={editingQuestion.hint}
                        onChange={(e) => setEditingQuestion({ ...editingQuestion, hint: e.target.value })}
                        className="w-full p-2 mb-2 bg-teams-input rounded-md"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingQuestion(null)}
                          className="px-3 py-1 rounded-md hover:bg-teams-hover teams-transition"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleUpdateQuestion(question.id)}
                          className="px-3 py-1 rounded-md bg-[#444791] text-white hover:bg-[#444791]/90 teams-transition"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="font-medium flex-1">
                          {index + 1}. {question.question}
                        </span>
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => setEditingQuestion(question)}
                            className="p-1 rounded-md hover:bg-teams-hover teams-transition"
                          >
                            <Pencil className="w-4 h-4 text-muted-foreground" />
                          </button>
                          <button
                            onClick={() => setDeleteQuestionId(question.id)}
                            className="p-1 rounded-md hover:bg-teams-hover teams-transition"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </div>
                      {question.hint && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Hint: {question.hint}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            ))}
        </div>
      </div>

      <AlertDialog open={!!deleteQuestionId} onOpenChange={(open) => { if (!open) setDeleteQuestionId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteQuestion} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
