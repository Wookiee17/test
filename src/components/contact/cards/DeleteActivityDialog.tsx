import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {activity?.label ?? "Activity"}</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this {activity?.label?.toLowerCase() ?? "activity"}
            {activity?.snippet ? (
              <>
                {" "}— <span className="font-medium text-foreground">{activity.snippet}</span>
              </>
            ) : null}
            ? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
