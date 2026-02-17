import { BattleCardTemplateModel } from "@/types";
import { format } from "date-fns";
import ChatHeader from "@/components/ChatHeader";
import { getStatusBadgeClasses } from "@/lib/colors";

interface BattleCardTemplateViewProps {
  template: BattleCardTemplateModel | null;
  onEdit: () => void;
}

export default function BattleCardTemplateView({ template, onEdit }: BattleCardTemplateViewProps) {
  // If no template is selected, show a message
  if (!template) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Templates" />
        <div className="flex-1 p-6 bg-background flex items-center justify-center">
          <div className="text-center p-8 max-w-md bg-card rounded-lg shadow-sm border border-border">
            <h2 className="text-xs font-semibold mb-3 text-foreground">No Template Selected</h2>
            <p className="text-muted-foreground mb-6">
              Please select a battle card template from the list to view its details.
            </p>
            <div className="flex justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-muted-foreground/50"
              >
                <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
                <line x1="9" y1="9" x2="10" y2="9" />
                <line x1="9" y1="13" x2="15" y2="13" />
                <line x1="9" y1="17" x2="15" y2="17" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If template is selected, show the template details
  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={template.templateName}
        rightContent={
          <button
            onClick={onEdit}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            Edit
          </button>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-6">
            <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
              <h2 className="text-xs font-medium mb-4">Template Details</h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Template Name</dt>
                  <dd className="mt-1 text-sm">{template.templateName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Status</dt>
                  <dd className="mt-1 text-sm">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        template.isActive
                          ? getStatusBadgeClasses('success')
                          : getStatusBadgeClasses('error')
                      }`}
                    >
                      {template.isActive ? "Active" : "Inactive"}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Sequence Number</dt>
                  <dd className="mt-1 text-sm">{template.showSequence}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Created Date</dt>
                  <dd className="mt-1 text-sm">
                    {format(new Date(template.createdDate), "MMM d, yyyy h:mm a")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Last Modified</dt>
                  <dd className="mt-1 text-sm">
                    {format(new Date(template.modifiedDate), "MMM d, yyyy h:mm a")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
