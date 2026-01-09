import { useState } from "react";
import { BattleCardTemplateModel } from "@/types";
import ChatHeader from "@/components/ChatHeader";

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
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName="Edit Template"
        rightContent={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="battle-card-template-edit-form"
              className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
            >
              Save
            </button>
          </div>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-3xl mx-auto">

        <form id="battle-card-template-edit-form" onSubmit={handleSubmit} className="space-y-6">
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
        </form>
      </div>
    </div>
    </div>
  );
}
