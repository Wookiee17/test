import { useMemo, useState } from "react";
import { Search, Plus, Pencil, Trash } from "lucide-react";
import { SyncLoader } from "react-spinners";
import { cn } from "@/lib/utils";
import { EmailTemplate } from "@/types";

interface EmailTemplateListProps {
  selectedTemplate: EmailTemplate | null;
  templates: EmailTemplate[];
  isLoading?: boolean;
  onSelect: (template: EmailTemplate) => void;
  onAdd: () => void;
  onEdit: (template: EmailTemplate) => void;
  onDelete: (template: EmailTemplate) => void;
}

export function EmailTemplateList({
  selectedTemplate,
  templates,
  isLoading = false,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
}: EmailTemplateListProps) {
  const [searchValue, setSearchValue] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<EmailTemplate | null>(null);

  const filtered = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter((t) => {
      return (
        (t?.name || "").toLowerCase().includes(q) ||
        (t?.subject || "").toLowerCase().includes(q) ||
        (t?.template || "").toLowerCase().includes(q)
      );
    });
  }, [templates, searchValue]);

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider relative">
        <h2 className="text-[20px] font-semibold">Email Templates</h2>
        <div className="flex gap-2">
          <button
            onClick={onAdd}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            aria-label="Add Email Template"
            title="Add Email Template"
          >
            <Plus className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search email templates..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <SyncLoader
              color="#4F46E5"
              size={10}
              margin={2}
            />
            <p className="text-xs text-muted-foreground mt-2">Loading email templates...</p>
          </div>
        ) : filtered.length > 0 ? (
          filtered.map((t) => {
            const selected = selectedTemplate?.id === t.id;
            const canEdit = !!t.canEdit;
            const canDelete = !!t.canDelete;
            const emailTypeLabel =
              (t as unknown as { emailTypeName?: string })?.emailTypeName ||
              (t as unknown as { emailType?: { name?: string } })?.emailType?.name ||
              t.emailTypeId ||
              "Email Type";

            return (
              <div
                key={t.id}
                className={cn(
                  "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
                  selected ? "bg-teams-hover" : "hover:bg-teams-hover"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex-1 min-w-0"
                    onClick={() => onSelect(t)}
                  >
                    <h3 className="text-[20px] font-medium truncate">{t.name}</h3>
                    <p className="text-xs text-muted-foreground truncate mt-1">{t.subject}</p>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {!canDelete && (
                        <span className="inline-flex items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] text-foreground">
                          Saleslife
                        </span>
                      )}
                      {typeof t.LiveVersionNumber === "number" && (
                        <span className="inline-flex items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] text-foreground">
                          Live v{t.LiveVersionNumber}
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] text-foreground">
                        {emailTypeLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canEdit) onEdit(t);
                      }}
                      disabled={!canEdit}
                      title={canEdit ? "Edit" : "No permission"}
                      className={cn(
                        "w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition",
                        !canEdit && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canDelete) setDeleteConfirm(t);
                      }}
                      disabled={!canDelete}
                      title={canDelete ? "Delete" : "No permission"}
                      className={cn(
                        "w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition",
                        !canDelete && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <Trash className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-64 py-8">
            <p className="text-xs text-muted-foreground">
              {searchValue ? "No email templates found matching your search" : "No email templates found"}
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirm(null)} />
          <div className="relative z-10 w-full max-w-md rounded-lg border border-teams-divider bg-teams p-6 shadow-xl">
            <h2 className="text-[20px] font-semibold mb-2">Delete Email Template</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 h-9 rounded-md bg-teams-hover teams-transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(deleteConfirm);
                  setDeleteConfirm(null);
                }}
                className="px-4 h-9 rounded-md bg-red-600/80 hover:bg-red-600 text-white teams-transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

