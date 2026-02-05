import { useState } from "react";
import { TemplateContentReturnModel } from "@/types";
import { Loader2 } from "lucide-react";

interface AddManageBattleCardViewProps {
  onSubmit: (data: {
    competitorName: string;
    competitorDomain: string;
    aka: string;
    showSequence: number;
    templateContentReturnModels: TemplateContentReturnModel[];
  }) => void;
  onCancel: () => void;
  templates: TemplateContentReturnModel[];
}

export function AddManageBattleCardView({
  onSubmit,
  onCancel,
  templates,
}: AddManageBattleCardViewProps) {
  const [formData, setFormData] = useState({
    competitorName: "",
    competitorDomain: "",
    aka: "",
    showSequence: 0,
    templateContentReturnModels: templates.filter((template) => template.isActive).map((template) => ({
      ...template,
      content: "",
    })),
  });
  const [isSaving, setIsSaving] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.competitorName.trim()) {
      newErrors.competitorName = "Competitor name is required";
    }

    if (!formData.competitorDomain.trim()) {
      newErrors.competitorDomain = "Competitor domain is required";
    }

    // AKA field is optional, so no validation required

    // Validate that at least one template has content
    if (
      !formData.templateContentReturnModels.some((template) =>
        template.content.trim()
      )
    ) {
      newErrors.templates = "At least one template content is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (validateForm()) {
        setIsSaving(true);
        onSubmit(formData);
      } else {
        setIsSaving(false);
      }
    } catch (error) {
      console.error("Error saving battle card:", error);
      setIsSaving(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-teams">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xs font-semibold">Add Battle Card</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <label
                htmlFor="competitorName"
                className="block text-sm font-medium mb-1"
              >
                Competitor Name
              </label>
              <input
                type="text"
                id="competitorName"
                value={formData.competitorName}
                onChange={(e) =>
                  setFormData({ ...formData, competitorName: e.target.value })
                }
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter competitor name"
              />
              {errors.competitorName && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.competitorName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="competitorDomain"
                className="block text-sm font-medium mb-1"
              >
                Competitor Domain
              </label>
              <input
                type="text"
                id="competitorDomain"
                value={formData.competitorDomain}
                onChange={(e) =>
                  setFormData({ ...formData, competitorDomain: e.target.value })
                }
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter competitor domain"
              />
              {errors.competitorDomain && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.competitorDomain}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="aka"
                className="block text-sm font-medium mb-1"
              >
                Competitor AKA
              </label>
              <input
                type="text"
                id="aka"
                value={formData.aka}
                onChange={(e) =>
                  setFormData({ ...formData, aka: e.target.value })
                }
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter competitor AKA"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs font-medium border-b border-teams-divider pb-2">
              Template Content
            </h4>
            {formData.templateContentReturnModels.map((template, index) => (
              <div
                key={template.templateId}
                className="bg-teams-hover rounded-lg p-4"
              >
                <label
                  htmlFor={`template-${template.templateId}`}
                  className="block text-sm font-medium mb-2"
                >
                  {template.templateName}
                </label>
                <div className="bg-teams rounded-lg">
                  <textarea
                    id={`template-${template.templateId}`}
                    value={template.content}
                    onChange={(e) => {
                      const updatedTemplates = [
                        ...formData.templateContentReturnModels,
                      ];
                      updatedTemplates[index] = {
                        ...template,
                        content: e.target.value,
                      };
                      setFormData({
                        ...formData,
                        templateContentReturnModels: updatedTemplates,
                      });
                    }}
                    className="w-full min-h-[200px] p-4 rounded-md bg-teams text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                    placeholder={`Enter content for ${template.templateName}`}
                  />
                </div>
              </div>
            ))}
            {errors.templates && (
              <p className="text-red-500 text-xs mt-1">{errors.templates}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-teams-divider mt-6">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition"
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
                "Add Battle Card"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

