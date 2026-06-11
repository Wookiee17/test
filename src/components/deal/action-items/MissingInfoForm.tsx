import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ActionItem } from "./types";
import { Check } from "lucide-react";

interface MissingInfoFormProps {
  item: ActionItem;
  onSave: (id: string, updatedMetadata: any) => void;
  onCancel: () => void;
}

export const MissingInfoForm: React.FC<MissingInfoFormProps> = ({ item, onSave, onCancel }) => {
  const missingFields = item.metadata?.missing_fields || [];
  
  // Initialize state for each missing field
  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    missingFields.forEach(field => {
      initial[field] = "";
    });
    return initial;
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // Basic validation
    if (missingFields.some(field => !formData[field])) {
      return; // Or show error
    }

    const updatedMetadata = { ...item.metadata, ...formData, missing_fields: [] };
    onSave(item.id, updatedMetadata);
  };

  const formatFieldName = (field: string) => {
    return field.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-lg p-4 mt-2">
      <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-300 mb-2">Missing Information Required</h4>
      <p className="text-xs text-orange-700/80 dark:text-orange-400/80 mb-4">Please provide the following details to proceed.</p>
      
      <div className="space-y-3">
        {missingFields.map((field) => (
          <div key={field} className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">{formatFieldName(field)}</label>
            <Input 
              type={field.includes('time') || field.includes('date') ? "datetime-local" : "text"}
              value={formData[field]}
              onChange={(e) => handleChange(field, e.target.value)}
              placeholder={`Enter ${formatFieldName(field).toLowerCase()}...`}
              className="h-8 text-xs bg-background"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <Button size="sm" onClick={handleSave} className="h-8 text-xs">
          <Check className="w-3.5 h-3.5 mr-1" /> Save & Re-evaluate
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="h-8 text-xs">
          Cancel
        </Button>
      </div>
    </div>
  );
};
