import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { activityApi, INTERACTION_TYPES } from "@/api/activityApi";

interface LogInteractionDialogProps {
  contactId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired after a successful log — wire to a timeline refresh. */
  onSuccess?: () => void;
}

/**
 * Type-only quick-log modal opened from the contact stage control.
 * Pick one of the predefined interaction types; the selected GUID is POSTed
 * to /F3A1B290 as `activityTypeId` (see activityApi.logInteraction).
 */
export default function LogInteractionDialog({
  contactId,
  open,
  onOpenChange,
  onSuccess,
}: LogInteractionDialogProps) {
  const [typeId, setTypeId] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  const handleLog = async () => {
    if (!typeId) return;
    setIsSaving(true);
    try {
      await activityApi.logInteraction(contactId, typeId);
      const label = INTERACTION_TYPES.find((t) => t.id === typeId)?.label ?? "Interaction";
      toast({ title: "Interaction logged", description: label });
      // Nudge any mounted timeline feed for this contact to refetch immediately.
      window.dispatchEvent(
        new CustomEvent("contact-activity-logged", { detail: { contactId } })
      );
      setTypeId("");
      onOpenChange(false);
      onSuccess?.();
    } catch {
      toast({
        title: "Failed to log interaction",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!isSaving) onOpenChange(o); }}>
      <DialogContent className="max-w-sm" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Log Interaction</DialogTitle>
          <DialogDescription>
            Choose the type of interaction to log for this contact.
          </DialogDescription>
        </DialogHeader>

        <Select value={typeId} onValueChange={setTypeId}>
          <SelectTrigger aria-label="Interaction type">
            <SelectValue placeholder="Select interaction type" />
          </SelectTrigger>
          <SelectContent>
            {INTERACTION_TYPES.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleLog} disabled={!typeId || isSaving} style={{ backgroundColor: "#444791", borderColor: "#444791" }}>
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Logging…
              </>
            ) : (
              "Log"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
