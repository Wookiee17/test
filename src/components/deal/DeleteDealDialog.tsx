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
import { toast } from "@/components/ui/use-toast";
import { Deal } from "@/types";
import { useDealMutations } from "./hooks/useDealMutations";

interface Props {
  deal: Deal | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (id: string) => void;
}

export default function DeleteDealDialog({ deal, open, onClose, onSuccess }: Props) {
  const { deleteDeal } = useDealMutations();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!deal) return;
    setIsDeleting(true);
    try {
      await deleteDeal(deal.id);
      toast({ title: "Deal deleted", description: deal.name });
      onSuccess(deal.id);
    } catch {
      toast({
        title: "Failed to delete deal",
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
          <AlertDialogTitle>Delete Deal</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">{deal?.name}</span>? This action cannot
            be undone.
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
