import { BattleCardTemplateModel } from "@/types";
import { format } from "date-fns";

interface BattleCardTemplateViewProps {
  template: BattleCardTemplateModel;
  onEdit: () => void;
}

export default function BattleCardTemplateView({ template, onEdit }: BattleCardTemplateViewProps) {
  return (
    <div className="flex-1 p-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">{template.templateName}</h1>
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-teams-primary text-white rounded-md hover:bg-teams-primary/90 transition-colors"
          >
            Edit Template
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="text-lg font-medium mb-4">Template Details</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Template Name</dt>
                <dd className="mt-1 text-sm">{template.templateName}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Status</dt>
                <dd className="mt-1 text-sm">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    template.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {template.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Sequence Number</dt>
                <dd className="mt-1 text-sm">{template.showSequence}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Created Date</dt>
                <dd className="mt-1 text-sm">
                  {format(new Date(template.createdDate), 'MMM d, yyyy h:mm a')}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Last Modified</dt>
                <dd className="mt-1 text-sm">
                  {format(new Date(template.modifiedDate), 'MMM d, yyyy h:mm a')}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}