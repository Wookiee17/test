import { useState } from "react";
import { ChevronLeft, Pencil, Loader2 } from "lucide-react";
import { trackEvent } from "@/utils/analytics";
import { cn } from "@/lib/utils";
import { SuccessModel } from "./SuccessList";
import { AddSuccessForm } from "./AddSuccessForm";

interface SuccessDetailViewProps {
  success: SuccessModel | null;
  onBack: () => void;
  onEdit: (success: SuccessModel) => void;
  onUpdate: (updatedSuccess: SuccessModel) => void;
  isEditing: boolean;
  isLoading?: boolean;
}

export function SuccessDetailView({
  success,
  onBack,
  onEdit,
  onUpdate,
  isEditing,
  isLoading = false,
}: SuccessDetailViewProps) {
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(
    success?.headings?.[0]?.id || null
  );

  if (!success) {
    return (
      <div className="flex-1 bg-teams-secondary p-6 flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading success story...</p>
          </div>
        ) : (
          <p className="text-muted-foreground">Select a success story to view details</p>
        )}
      </div>
    );
  }

  if (isEditing) {
    return (
      <AddSuccessForm
        onClose={onBack}
        onSubmit={(data) => {
          const updatedSuccess: SuccessModel = {
            ...success,
            name: data.successName,
            headings: data.headings,
            companyName: data.companyName,
            industry: data.industry,
            updatedAt: new Date().toISOString(),
          };
          onUpdate(updatedSuccess);
        }}
        initialData={{
          successName: success.name,
          headings: success.headings,
          companyName: success.companyName,
          industry: success.industry,
        }}
        isLoading={isLoading}
      />
    );
  }

  return (
    <div className="flex-1 bg-teams-secondary overflow-hidden flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h2 className="text-xl font-semibold truncate">{success.name}</h2>
        </div>
        <button
          onClick={() => {
            // Track edit click
            trackEvent('success_detail_edit_clicked', {
              success_id: success.id,
              success_name: success.name,
              timestamp: new Date().toISOString()
            });
            onEdit(success);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          disabled={isLoading}
        >
          <Pencil className="w-4 h-4 text-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Headings sidebar */}
        <div className="w-64 border-r border-teams-divider overflow-y-auto">
          {success.headings.map((heading) => (
            <button
              key={heading.id}
              className={cn(
                "w-full px-4 py-3 text-left teams-transition border-b border-teams-divider",
                activeHeadingId === heading.id
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
              onClick={() => {
                setActiveHeadingId(heading.id);
                // Track heading selection
                trackEvent('success_heading_selected', {
                  success_id: success.id,
                  heading_id: heading.id,
                  heading_name: heading.name,
                  timestamp: new Date().toISOString()
                });
              }}
            >
              <h3 className="text-sm font-medium truncate">{heading.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {heading.questions.length} questions
              </p>
            </button>
          ))}
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Company info */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-3">Company Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Company Name</p>
                <p className="text-sm">{success.companyName || "Not specified"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Industry</p>
                <p className="text-sm">{success.industry || "Not specified"}</p>
              </div>
            </div>
          </div>

          {/* Active heading content */}
          {activeHeadingId && (
            <div className="bg-teams p-4 rounded-md">
              <h3 className="text-lg font-medium mb-4">
                {success.headings.find((h) => h.id === activeHeadingId)?.name}
              </h3>
              <div className="space-y-6">
                {success.headings
                  .find((h) => h.id === activeHeadingId)
                  ?.questions.map((question) => (
                    <div key={question.id} className="space-y-2">
                      <p className="text-sm font-medium">{question.question}</p>
                      <div className="bg-teams-secondary p-3 rounded-md">
                        <p className="text-sm text-muted-foreground">
                          {question.answer || "No answer provided yet."}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
