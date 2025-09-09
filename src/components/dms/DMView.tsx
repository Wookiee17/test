import { DMTemplate } from "@/types";
import { X, Pencil, Calendar, Building2, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

interface DMViewProps {
  selectedDM: DMTemplate | null;
  onEdit: (dm: DMTemplate) => void;
  onClose: () => void;
}

export function DMView({
  selectedDM,
  onEdit,
  onClose,
}: DMViewProps) {
  if (!selectedDM) {
    return (
      <div className="flex-1 h-full bg-teams flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teams-hover flex items-center justify-center">
            <Building2 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No DM Template Selected</h3>
          <p className="text-sm text-muted-foreground">
            Select a DM template from the list to view its details
          </p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="flex-1 h-full bg-teams flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-teams-divider">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{selectedDM.title}</h2>
              <p className="text-sm text-muted-foreground">{selectedDM.industry}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(selectedDM)}
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            >
              <Pencil className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            >
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl space-y-6">
          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-teams-hover">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Industry</span>
              </div>
              <p className="text-sm text-foreground">{selectedDM.industry}</p>
            </div>
            
            <div className="p-4 rounded-lg bg-teams-hover">
              <div className="flex items-center gap-2 mb-2">
                <Hash className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Show Sequence</span>
              </div>
              <p className="text-sm text-foreground">{selectedDM.showSequence}</p>
            </div>

            <div className="p-4 rounded-lg bg-teams-hover">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Last Modified</span>
              </div>
              <p className="text-sm text-foreground">{formatDate(selectedDM.modifiedDate)}</p>
            </div>
          </div>

          {/* Content Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">Content</h3>
            </div>
            
            <div className="p-6 rounded-lg bg-teams-hover border border-teams-divider">
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {selectedDM.content}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-teams-divider">
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Created Date</h4>
              <p className="text-sm">{formatDate(selectedDM.createdDate)}</p>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  selectedDM.isActive ? "bg-green-500" : "bg-gray-400"
                )} />
                <span className="text-sm">
                  {selectedDM.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
