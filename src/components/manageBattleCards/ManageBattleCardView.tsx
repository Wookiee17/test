import { useEffect, useRef } from "react";
import { BattleCardModel } from "@/types";
import { cn } from "@/lib/utils";

interface ManageBattleCardViewProps {
  selectedBattleCard: BattleCardModel | null;
  className?: string;
}

export function ManageBattleCardView({
  selectedBattleCard,
  className,
}: ManageBattleCardViewProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected group when it changes
  useEffect(() => {
    if (selectedBattleCard && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedBattleCard]);

  if (!selectedBattleCard) {
    return (
      <div className={cn("flex-1 p-8 flex items-center justify-center", className)}>
        <p className="text-muted-foreground">Select a battle card to view its details</p>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 p-8 overflow-y-auto", className)}>
      <div ref={contentRef}>
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold">{selectedBattleCard.name}</h1>
            <p className="text-muted-foreground">{selectedBattleCard.description}</p>
          </div>

          {/* Competitor Info */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Competitor Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <p className="text-muted-foreground">{selectedBattleCard.compititorName}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Domain</label>
                <p className="text-muted-foreground">{selectedBattleCard.compititorDomain}</p>
              </div>
            </div>
          </div>

          {/* Template Content */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Battle Card Content</h2>
            {selectedBattleCard.templateContentReturnModels.map((template) => (
              <div key={template.templateId} className="space-y-4 border-b border-teams-divider pb-6 last:border-b-0">
                <h3 className="text-lg font-medium">{template.templateName}</h3>
                <div className="prose prose-sm max-w-none prose-teams">
                  {template.content}
                </div>
              </div>
            ))}
          </div>

          {/* File Upload Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Supporting Documents</h2>
            <div className="border-2 border-dashed border-teams-divider rounded-lg p-6 text-center">
              <input
                type="file"
                id="file-upload"
                className="hidden"
                multiple
                onChange={(e) => {
                  // Handle file upload
                  console.log("Files:", e.target.files);
                }}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer text-primary hover:text-primary/90"
              >
                Click to upload
              </label>
              <span className="text-muted-foreground mx-2">or drag and drop</span>
              <p className="text-sm text-muted-foreground mt-2">
                PDF, DOC, DOCX, XLS, XLSX up to 10MB
              </p>
            </div>
          </div>

          {/* Documentation URL Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Documentation Links</h2>
            <div className="flex gap-4">
              <input
                type="url"
                placeholder="Enter documentation URL"
                className="flex-1 h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button className="px-4 py-2 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary/90 teams-transition">
                Add Link
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}