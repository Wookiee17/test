import { useState } from "react";
import { X, Plus, Minus, Loader2 } from "lucide-react";
import { trackEvent } from "@/utils/analytics";
import { SuccessHeadingModel } from "./SuccessList";

interface AddSuccessFormProps {
  onClose: () => void;
  onSubmit: (data: {
    successName: string;
    headings: SuccessHeadingModel[];
    companyName?: string;
    industry?: string;
  }) => void;
  initialData?: {
    successName: string;
    headings: SuccessHeadingModel[];
    companyName?: string;
    industry?: string;
  };
  isLoading?: boolean;
}

export function AddSuccessForm({
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}: AddSuccessFormProps) {
  const [successName, setSuccessName] = useState(initialData?.successName || "");
  const [companyName, setCompanyName] = useState(initialData?.companyName || "");
  const [industry, setIndustry] = useState(initialData?.industry || "");
  const [headings, setHeadings] = useState<
    { id: string; name: string; questions: { id: string; question: string }[] }[]
  >(initialData?.headings || [
    {
      id: `heading-${Date.now()}`,
      name: "",
      questions: [{ id: `question-${Date.now()}`, question: "" }],
    },
  ]);

  const addHeading = () => {
    setHeadings([
      ...headings,
      {
        id: `heading-${Date.now()}`,
        name: "",
        questions: [{ id: `question-${Date.now()}`, question: "" }],
      },
    ]);
    // Track adding a new heading
    trackEvent('success_heading_added', {
      headings_count: headings.length + 1,
      timestamp: new Date().toISOString()
    });
  };

  const removeHeading = (index: number) => {
    const newHeadings = [...headings];
    newHeadings.splice(index, 1);
    setHeadings(newHeadings);
    // Track removing a heading
    trackEvent('success_heading_removed', {
      headings_count: headings.length - 1,
      timestamp: new Date().toISOString()
    });
  };

  const updateHeadingName = (index: number, name: string) => {
    const newHeadings = [...headings];
    newHeadings[index].name = name;
    setHeadings(newHeadings);
  };

  const addQuestion = (headingIndex: number) => {
    const newHeadings = [...headings];
    newHeadings[headingIndex].questions.push({
      id: `question-${Date.now()}`,
      question: "",
    });
    setHeadings(newHeadings);
    // Track adding a new question
    trackEvent('success_question_added', {
      heading_index: headingIndex,
      questions_count: newHeadings[headingIndex].questions.length,
      timestamp: new Date().toISOString()
    });
  };

  const removeQuestion = (headingIndex: number, questionIndex: number) => {
    const newHeadings = [...headings];
    newHeadings[headingIndex].questions.splice(questionIndex, 1);
    setHeadings(newHeadings);
    // Track removing a question
    trackEvent('success_question_removed', {
      heading_index: headingIndex,
      questions_count: newHeadings[headingIndex].questions.length,
      timestamp: new Date().toISOString()
    });
  };

  const updateQuestion = (
    headingIndex: number,
    questionIndex: number,
    question: string
  ) => {
    const newHeadings = [...headings];
    newHeadings[headingIndex].questions[questionIndex].question = question;
    setHeadings(newHeadings);
  };

  const handleSubmit = () => {
    // Track form submission
    trackEvent('success_form_submitted', {
      success_name: successName,
      company_name: companyName,
      industry: industry,
      headings_count: headings.length,
      total_questions_count: headings.reduce((acc, heading) => acc + heading.questions.length, 0),
      timestamp: new Date().toISOString()
    });
    
    onSubmit({
      successName,
      headings: headings.map((heading) => ({
        id: heading.id,
        name: heading.name,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        showSequence: 0,
        questions: heading.questions.map((question, index) => ({
          id: question.id,
          question: question.question,
          showSequence: index,
          answer: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
        })),
      })),
      companyName,
      industry,
    });
  };

  return (
    <div className="flex-1 bg-teams-secondary p-6 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          {initialData ? "Edit Success Story" : "Add Success Story"}
        </h2>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          disabled={isLoading}
        >
          <X className="w-5 h-5 text-foreground" />
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <label
            htmlFor="successName"
            className="block text-sm font-medium mb-2"
          >
            Success Story Name
          </label>
          <input
            id="successName"
            type="text"
            value={successName}
            onChange={(e) => setSuccessName(e.target.value)}
            className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Enter success story name"
            disabled={isLoading}
          />
        </div>

        <div>
          <label
            htmlFor="companyName"
            className="block text-sm font-medium mb-2"
          >
            Company Name
          </label>
          <input
            id="companyName"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Enter company name"
            disabled={isLoading}
          />
        </div>

        <div>
          <label
            htmlFor="industry"
            className="block text-sm font-medium mb-2"
          >
            Industry
          </label>
          <input
            id="industry"
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Enter industry"
            disabled={isLoading}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">Sections</label>
            <button
              onClick={addHeading}
              className="text-xs text-primary flex items-center gap-1"
              disabled={isLoading}
            >
              <Plus className="w-3 h-3" /> Add Section
            </button>
          </div>

          <div className="space-y-4">
            {headings.map((heading, headingIndex) => (
              <div
                key={heading.id}
                className="bg-teams p-4 rounded-md space-y-3"
              >
                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={heading.name}
                    onChange={(e) =>
                      updateHeadingName(headingIndex, e.target.value)
                    }
                    className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Section name"
                    disabled={isLoading}
                  />
                  <button
                    onClick={() => removeHeading(headingIndex)}
                    className="ml-2 w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                    disabled={isLoading || headings.length === 1}
                  >
                    <Minus className="w-4 h-4 text-foreground" />
                  </button>
                </div>

                <div className="space-y-3">
                  {heading.questions.map((question, questionIndex) => (
                    <div
                      key={question.id}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={question.question}
                        onChange={(e) =>
                          updateQuestion(
                            headingIndex,
                            questionIndex,
                            e.target.value
                          )
                        }
                        className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Question"
                        disabled={isLoading}
                      />
                      <button
                        onClick={() =>
                          removeQuestion(headingIndex, questionIndex)
                        }
                        className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                        disabled={isLoading || heading.questions.length === 1}
                      >
                        <Minus className="w-4 h-4 text-foreground" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => addQuestion(headingIndex)}
                  className="text-xs text-primary flex items-center gap-1"
                  disabled={isLoading}
                >
                  <Plus className="w-3 h-3" /> Add Question
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            className="px-4 h-10 bg-primary text-primary-foreground rounded-md flex items-center justify-center teams-transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={
              isLoading ||
              !successName ||
              headings.some((h) => !h.name) ||
              headings.some((h) => h.questions.some((q) => !q.question))
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : initialData ? (
              "Update Success Story"
            ) : (
              "Create Success Story"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
