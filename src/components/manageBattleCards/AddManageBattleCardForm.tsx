import { useState } from "react";
import { X } from "lucide-react";
import { TemplateContentReturnModel } from "@/types";

interface AddManageBattleCardFormProps {
  onClose: () => void;
  onSubmit: (data: { 
    compititorName: string; 
    compititorDomain: string;
    showSequence: number;
    templateContentReturnModels: TemplateContentReturnModel[];
  }) => void;
  templates: TemplateContentReturnModel[];
}

export function AddManageBattleCardForm({ onClose, onSubmit, templates }: AddManageBattleCardFormProps) {
  const [formData, setFormData] = useState({
    compititorName: "",
    compititorDomain: "",
    showSequence: 0,
    templateContentReturnModels: templates.map(template => ({
      ...template,
      content: ""
    }))
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.compititorName.trim()) {
      newErrors.compititorName = "Competitor name is required";
    }
    
    if (!formData.compititorDomain.trim()) {
      newErrors.compititorDomain = "Competitor domain is required";
    }

    // Validate that at least one template has content
    if (!formData.templateContentReturnModels.some(template => template.content.trim())) {
      newErrors.templates = "At least one template content is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-teams w-full max-w-2xl rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h3 className="text-lg font-semibold">Add Battle Card</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="compititorName" className="block text-sm font-medium mb-1">
                Competitor Name
              </label>
              <input
                type="text"
                id="compititorName"
                value={formData.compititorName}
                onChange={(e) => setFormData({ ...formData, compititorName: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter competitor name"
              />
              {errors.compititorName && (
                <p className="text-red-500 text-xs mt-1">{errors.compititorName}</p>
              )}
            </div>

            <div>
              <label htmlFor="compititorDomain" className="block text-sm font-medium mb-1">
                Competitor Domain
              </label>
              <input
                type="text"
                id="compititorDomain"
                value={formData.compititorDomain}
                onChange={(e) => setFormData({ ...formData, compititorDomain: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter competitor domain"
              />
              {errors.compititorDomain && (
                <p className="text-red-500 text-xs mt-1">{errors.compititorDomain}</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="showSequence" className="block text-sm font-medium mb-1">
              Show Sequence
            </label>
            <input
              type="number"
              id="showSequence"
              value={formData.showSequence}
              onChange={(e) => setFormData({ ...formData, showSequence: parseInt(e.target.value) || 0 })}
              className="w-32 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              min="0"
            />
          </div>

          <div className="space-y-6">
            <h4 className="text-lg font-medium border-b border-teams-divider pb-2">Template Content</h4>
            {formData.templateContentReturnModels.map((template, index) => (
              <div key={template.templateId} className="bg-teams-hover rounded-lg p-4">
                <label htmlFor={`template-${template.templateId}`} className="block text-sm font-medium mb-2">
                  {template.templateName}
                </label>
                <div className="bg-teams rounded-lg">
                  <textarea
                    id={`template-${template.templateId}`}
                    value={template.content}
                    onChange={(e) => {
                      const updatedTemplates = [...formData.templateContentReturnModels];
                      updatedTemplates[index] = {
                        ...template,
                        content: e.target.value
                      };
                      setFormData({ ...formData, templateContentReturnModels: updatedTemplates });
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
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary/90 teams-transition"
            >
              Add Battle Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}