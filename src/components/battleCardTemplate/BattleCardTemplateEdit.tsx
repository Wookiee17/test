import { useState } from "react";
import { BattleCardTemplateModel } from "@/types";

interface BattleCardTemplateEditProps {
  template: BattleCardTemplateModel;
  onSave: (updatedTemplate: BattleCardTemplateModel) => void;
  onCancel: () => void;
}

export default function BattleCardTemplateEdit({
  template,
  onSave,
  onCancel,
}: BattleCardTemplateEditProps) {
  const [formData, setFormData] = useState({
    templateName: template.templateName,
    showSequence: template.showSequence,
    isActive: template.isActive,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...template,
      ...formData,
    });
  };

  return (
    <div className="flex-1 p-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Edit Template</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground">
                  Template Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.templateName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, templateName: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <label htmlFor="sequence" className="block text-sm font-medium text-foreground">
                  Sequence Number
                </label>
                <input
                  type="number"
                  id="sequence"
                  value={formData.showSequence}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      showSequence: parseInt(e.target.value, 10),
                    }))
                  }
                  className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="status"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="status" className="ml-2 block text-sm text-foreground">
                  Active
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-input bg-background text-foreground rounded-md hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teams-primary text-white rounded-md hover:bg-teams-primary/90 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
