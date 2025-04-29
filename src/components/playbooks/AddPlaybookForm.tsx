import { useState, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { PlaybookHeadingModel, SampleTemplateModel } from "@/types";

interface AddPlaybookFormProps {
  onClose: () => void;
  onSubmit: (playbookData: {
    playbookName: string;
    headings: PlaybookHeadingModel[];
  }) => Promise<void>;
  sampleTemplates: SampleTemplateModel[];
}

export function AddPlaybookForm({
  onClose,
  onSubmit,
  sampleTemplates,
}: AddPlaybookFormProps) {
  const [playbookName, setPlaybookName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [headings, setHeadings] = useState<PlaybookHeadingModel[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Update headings when template changes
  useEffect(() => {
    if (selectedTemplate) {
      const template = sampleTemplates.find(
        (t) => t.templateName === selectedTemplate
      );
      if (template) {
        const newHeadings: PlaybookHeadingModel[] =
          template.sampleHeadingModels.map((h, index) => ({
            id: crypto.randomUUID(),
            name: h.headingName,
            isActive: true,
            showSequence: index + 1, // Set sequential number starting from 1
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            questions: h.sampleQuestionModels.map((q) => ({
              id: crypto.randomUUID(),
              question: q.question,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              isActive: true,
              showSequence: q.showSequence,
              answer: "",
              isAnswerFound: false,
              isQuestionAsked: false,
            })),
          }));
        setHeadings(newHeadings);
      }
    } else {
      setHeadings([]);
    }
  }, [selectedTemplate, sampleTemplates]);

  const addHeading = () => {
    const newHeading: PlaybookHeadingModel = {
      id: crypto.randomUUID(),
      name: "",
      isActive: true,
      showSequence: headings.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      questions: [],
    };
    setHeadings([...headings, newHeading]);
  };

  const addQuestion = (headingId: string) => {
    setHeadings(
      headings.map((heading) => {
        if (heading.id === headingId) {
          return {
            ...heading,
            questions: [
              ...heading.questions,
              {
                id: crypto.randomUUID(),
                question: "",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isActive: true,
                showSequence: heading.questions.length + 1,
                answer: "",
                isQuestionAsked: false,
                isAnswerFound: false,
              },
            ],
          };
        }
        return heading;
      })
    );
  };

  const updateHeading = (
    headingId: string,
    headingName: string,
    sequence?: number
  ) => {
    setHeadings(
      headings.map((heading) =>
        heading.id === headingId
          ? {
              ...heading,
              name: headingName,
              ...(sequence !== undefined && { showSequence: sequence }),
            }
          : heading
      )
    );
  };

  const updateQuestion = (
    headingId: string,
    questionId: string,
    question: string,
    sequence?: number
  ) => {
    setHeadings(
      headings.map((heading) => {
        if (heading.id === headingId) {
          return {
            ...heading,
            questions: heading.questions.map((q) =>
              q.id === questionId
                ? {
                    ...q,
                    question,
                    ...(sequence !== undefined && { showSequence: sequence }),
                  }
                : q
            ),
          };
        }
        return heading;
      })
    );
  };

  const deleteHeading = (headingId: string) => {
    setHeadings((prevHeadings) => {
      const newHeadings = prevHeadings.filter((h) => h.id !== headingId);
      return newHeadings.map((h, index) => ({
        ...h,
        showSequence: index + 1,
      }));
    });
  };

  const deleteQuestion = (headingId: string, questionId: string) => {
    setHeadings(
      headings.map((heading) => {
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
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (headings.length === 0) {
      alert("Please add at least one heading");
      return;
    }

    // Filter out empty questions from each heading
    const cleanedHeadings = headings.map(heading => ({
      ...heading,
      questions: heading.questions.filter(q => q.question.trim() !== "")
    }));

    try {
      setIsSaving(true);
      await onSubmit({ playbookName, headings: cleanedHeadings });
    } catch (error) {
      console.error("Error saving playbook:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full h-full bg-teams overflow-hidden flex flex-col">
      <div className="flex justify-between items-center p-4 border-b border-teams-divider bg-teams">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold">Add New Playbook</h2>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={addHeading}
            className="px-3 py-1.5 rounded-md bg-teams-hover teams-transition flex items-center gap-1.5 text-sm hover:bg-teams-hover-darker"
            disabled={isSaving}
          >
            <Plus className="w-4 h-4" /> Add Heading
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-hover-darker"
            disabled={isSaving}
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Playbook Name
            </label>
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
            <label className="block text-sm font-medium mb-2">
              Choose Template
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              disabled={isSaving}
            >
              <option value="">None</option>
              {sampleTemplates.map((template) => (
                <option
                  key={template.templateName}
                  value={template.templateName}
                >
                  {template.templateName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-6">
              {headings.map((heading, index) => (
                <div
                  key={heading.id}
                  className="bg-teams rounded-lg border border-teams-divider"
                >
                  <div className="p-4 border-b border-teams-divider bg-teams-hover">
                    <div className="flex gap-4 items-center">
                      <div className="w-20">
                        <input
                          type="number"
                          value={heading.showSequence}
                          onChange={(e) =>
                            updateHeading(
                              heading.id,
                              heading.name,
                              parseInt(e.target.value)
                            )
                          }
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
                          onChange={(e) =>
                            updateHeading(heading.id, e.target.value)
                          }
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
                  </div>

                  <div className="p-4 space-y-4">
                    {heading.questions.map((question, qIndex) => (
                      <div
                        key={question.id}
                        className="flex gap-4 items-center"
                      >
                        <div className="w-20">
                          <input
                            type="number"
                            value={question.showSequence}
                            onChange={(e) =>
                              updateQuestion(
                                heading.id,
                                question.id,
                                question.question,
                                parseInt(e.target.value)
                              )
                            }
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
                            onChange={(e) =>
                              updateQuestion(
                                heading.id,
                                question.id,
                                e.target.value
                              )
                            }
                            className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                            placeholder="Enter question"
                            required
                            disabled={isSaving}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            deleteQuestion(heading.id, question.id)
                          }
                          className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
                          disabled={isSaving}
                        >
                          <X className="w-5 h-5 text-foreground" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addQuestion(heading.id)}
                      className="w-full mt-4 px-3 py-2 rounded-md bg-teams-hover teams-transition flex items-center justify-center gap-1 text-sm"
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
              className="px-4 py-2 rounded-md bg-teams-hover teams-transition text-sm"
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-teams-icon-hover teams-transition text-sm text-white flex items-center gap-2"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Playbook"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
