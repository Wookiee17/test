import { useState, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { PlaybookHeadingModel, SampleTemplateModel } from "@/types";

interface AddPlaybookFormProps {
  onClose: () => void;
  onSubmit: (playbookData: { playbookName: string; headings: PlaybookHeadingModel[] }) => Promise<void>;
  sampleTemplates: SampleTemplateModel[];
}

export function AddPlaybookForm({ onClose, onSubmit, sampleTemplates }: AddPlaybookFormProps) {
  const [playbookName, setPlaybookName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [headings, setHeadings] = useState<PlaybookHeadingModel[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Update headings when template changes
  useEffect(() => {
    if (selectedTemplate) {
      const template = sampleTemplates.find(t => t.templateName === selectedTemplate);
      if (template) {
        const newHeadings: PlaybookHeadingModel[] = template.sampleHeadingModels.map(h => ({
          headingId: crypto.randomUUID(),
          headingName: h.headingName,
          showSequence: h.showSequence,
          questions: h.sampleQuestionModels.map(q => ({
            questionId: crypto.randomUUID(),
            question: q.question,
            showSequence: q.showSequence
          }))
        }));
        setHeadings(newHeadings);
      }
    } else {
      setHeadings([]);
    }
  }, [selectedTemplate, sampleTemplates]);

  const addHeading = () => {
    const newHeading: PlaybookHeadingModel = {
      headingId: crypto.randomUUID(),
      headingName: "",
      showSequence: headings.length + 1,
      questions: []
    };
    setHeadings([...headings, newHeading]);
  };

  const addQuestion = (headingId: string) => {
    setHeadings(headings.map(heading => {
      if (heading.headingId === headingId) {
        return {
          ...heading,
          questions: [
            ...heading.questions,
            {
              questionId: crypto.randomUUID(),
              question: "",
              showSequence: heading.questions.length + 1
            }
          ]
        };
      }
      return heading;
    }));
  };

  const updateHeading = (headingId: string, headingName: string) => {
    setHeadings(headings.map(heading => 
      heading.headingId === headingId ? { ...heading, headingName } : heading
    ));
  };

  const updateQuestion = (headingId: string, questionId: string, question: string) => {
    setHeadings(headings.map(heading => {
      if (heading.headingId === headingId) {
        return {
          ...heading,
          questions: heading.questions.map(q => 
            q.questionId === questionId ? { ...q, question } : q
          )
        };
      }
      return heading;
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (headings.length === 0) {
      alert("Please add at least one heading");
      return;
    }

    try {
      setIsSaving(true);
      await onSubmit({ playbookName, headings });
    } catch (error) {
      console.error("Error saving playbook:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full h-full bg-teams p-6 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Add New Playbook</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          disabled={isSaving}
        >
          <X className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Playbook Name</label>
          <input
            type="text"
            value={playbookName}
            onChange={(e) => setPlaybookName(e.target.value)}
            className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Enter playbook name"
            required
            disabled={isSaving}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Choose Template</label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            disabled={isSaving}
          >
            <option value="">None</option>
            {sampleTemplates.map((template) => (
              <option key={template.templateName} value={template.templateName}>
                {template.templateName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-medium">Headings</h3>
            <button
              type="button"
              onClick={addHeading}
              className="px-3 py-1 rounded-md bg-teams-hover hover:bg-teams-hover-darker teams-transition flex items-center gap-1 text-sm"
              disabled={isSaving}
            >
              <Plus className="w-4 h-4" /> Add Heading
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {headings.map((heading, index) => (
              <div key={heading.headingId} className="bg-teams rounded-lg border border-teams-divider">
                <div className="p-4 border-b border-teams-divider bg-teams-hover">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Heading {index + 1}</span>
                      <span className="text-xs text-muted-foreground">({heading.questions.length} questions)</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={heading.headingName}
                    onChange={(e) => updateHeading(heading.headingId, e.target.value)}
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Enter heading name"
                    required
                    disabled={isSaving}
                  />
                </div>

                <div className="p-4 space-y-4">
                  {heading.questions.map((question, qIndex) => (
                    <div key={question.questionId} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Question {qIndex + 1}</span>
                      </div>
                      <input
                        type="text"
                        value={question.question}
                        onChange={(e) => updateQuestion(heading.headingId, question.questionId, e.target.value)}
                        className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Enter question"
                        required
                        disabled={isSaving}
                      />
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addQuestion(heading.headingId)}
                    className="w-full mt-4 px-3 py-2 rounded-md bg-teams-hover hover:bg-teams-hover-darker teams-transition flex items-center justify-center gap-1 text-sm"
                    disabled={isSaving}
                  >
                    <Plus className="w-4 h-4" /> Add Question
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md hover:bg-teams-hover teams-transition text-sm"
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary hover:bg-primary/90 teams-transition text-sm text-white flex items-center gap-2"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Playbook'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}