import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';
import type { ReleaseNote } from '@/types';

interface ReleaseNoteDeleteDialogProps {
  note: ReleaseNote;
  onSuccess: () => void;
  onClose: () => void;
}

export default function ReleaseNoteDeleteDialog({
  note,
  onSuccess,
  onClose,
}: ReleaseNoteDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await releaseNotesApi.delete(note.id);
      toast({ title: 'Release note deleted' });
      onSuccess();
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Something went wrong',
        variant: 'destructive',
      });
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Release Note?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>"{note.title}"</strong>? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isDeleting}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting} className="bg-[#444791] text-white hover:bg-[#444791]/90">
            {isDeleting ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
