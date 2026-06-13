import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { useActivityMutations } from "../hooks/useActivityMutations";

export interface DeletableActivity {
  activityId: string;
  label: string; // type label, e.g. "Call"
  snippet?: string; // short text describing the activity
}

interface Props {
  activity: DeletableActivity | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteActivityDialog({ activity, open, onClose, onSuccess }: Props) {
  const { deleteActivity } = useActivityMutations();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!activity) return;
    setIsDeleting(true);
    try {
      await deleteActivity(activity.activityId);
      toast({ title: "Activity deleted", description: activity.label });
      onSuccess();
    } catch {
      toast({
        title: "Failed to delete activity",
        description: "Please try again.",
        variant: "destructive",
      });
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  const displayName = activity?.snippet || activity?.label || "this activity";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="p-0 overflow-hidden max-w-[340px] gap-0 [&>button:last-child]:hidden"
        style={{ background: "#2e2e2e", border: "1px solid #474747", borderRadius: 8 }}
      >
        <DialogTitle className="sr-only">Delete activity</DialogTitle>

        <div style={{ padding: "18px 18px 16px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
            <div style={{ width: 30, height: 30, flexShrink: 0, borderRadius: "50%", background: "color-mix(in oklab, #d13438 20%, #2e2e2e)", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
              <Trash2 style={{ width: 14, height: 14, color: "color-mix(in oklab, #d13438 55%, #ffffff)" }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ font: "600 14px/19px var(--font-sans, sans-serif)", color: "#f5f5f5" }}>
                Delete this activity?
              </div>
              <div style={{ font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "#c7c7c7", marginTop: 4 }}>
                "{displayName}" will be removed from the timeline. This can't be undone.
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              style={{ font: "500 12.5px/17px var(--font-sans, sans-serif)", color: "#f5f5f5", border: "1px solid #474747", borderRadius: 4, padding: "5px 12px", cursor: isDeleting ? "not-allowed" : "pointer", background: "transparent", opacity: isDeleting ? 0.5 : 1 }}
              onMouseEnter={(e) => { if (!isDeleting) (e.currentTarget as HTMLButtonElement).style.background = "#3d3d3d"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              style={{ font: "500 12.5px/17px var(--font-sans, sans-serif)", color: "#ffffff", background: isDeleting ? "#9b2427" : "#d13438", border: "none", borderRadius: 4, padding: "5px 12px", cursor: isDeleting ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
              onMouseEnter={(e) => { if (!isDeleting) (e.currentTarget as HTMLButtonElement).style.background = "#b52e31"; }}
              onMouseLeave={(e) => { if (!isDeleting) (e.currentTarget as HTMLButtonElement).style.background = "#d13438"; }}
            >
              {isDeleting ? (
                <>
                  <Loader2 style={{ width: 12, height: 12, animation: "spin 1s linear infinite" }} />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
