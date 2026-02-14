import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { BattleCardModel } from "@/types";
import { cn } from "@/lib/utils";

interface ManageBattleCardEditProps {
  battleCard: BattleCardModel;
  onClose: () => void;
  onSave: (updatedBattleCard: BattleCardModel) => void;
  className?: string;
}

export function ManageBattleCardEdit({
  battleCard,
  onClose,
  onSave,
  className,
}: ManageBattleCardEditProps) {
  const [formData, setFormData] = useState<BattleCardModel>(battleCard);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form data when battle card changes
  useEffect(() => {
    setFormData(battleCard);
  }, [battleCard]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.compititorName.trim()) {
      newErrors.compititorName = "Competitor name is required";
    }

    if (!formData.compititorDomain.trim()) {
      newErrors.compititorDomain = "Competitor domain is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSave(formData);
    }
  };

  return (
    <div className={cn("fixed inset-0 bg-black/50 flex items-center justify-center z-50", className)}>
      <div className="bg-teams w-full max-w-2xl rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h3 className="text-xs font-semibold">Edit Battle Card</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          {/* <div className="space-y-4">
            <h4 className="text-xs font-medium">Basic Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label htmlFor="showSequence" className="block text-sm font-medium mb-1">
                  Show Sequence
                </label>
                <input
                  type="number"
                  id="showSequence"
                  value={formData.showSequence}
                  onChange={(e) => setFormData({ ...formData, showSequence: parseInt(e.target.value) || 0 })}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  min="0"
                />
              </div>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
              {errors.description && (
                <p className="text-red-500 text-xs mt-1">{errors.description}</p>
              )}
            </div>
          </div> */}

          {/* Competitor Information */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium">Competitor Information</h4>
            <div className="grid grid-cols-3 gap-4">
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
                />
                {errors.compititorDomain && (
                  <p className="text-red-500 text-xs mt-1">{errors.compititorDomain}</p>
                )}
              </div>
              <div>
                <label htmlFor="aka" className="block text-sm font-medium mb-1">
                  Competitor AKA
                </label>
                <input
                  type="text"
                  id="aka"
                  value={formData.aka || ""}
                  onChange={(e) => setFormData({ ...formData, aka: e.target.value })}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Template Content */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium">Template Content</h4>
            {formData.templateContentReturnModels.map((template, index) => (
              <div key={template.templateId} className="space-y-2">
                <label className="block text-sm font-medium">
                  {template.templateName}
                </label>
                <textarea
                  value={template.content}
                  onChange={(e) => {
                    const updatedTemplates = [...formData.templateContentReturnModels];
                    updatedTemplates[index] = {
                      ...template,
                      content: e.target.value,
                    };
                    setFormData({
                      ...formData,
                      templateContentReturnModels: updatedTemplates,
                    });
                  }}
                  className="w-full h-32 px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-teams-divider">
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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
