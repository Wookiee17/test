import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { toast } from '@/hooks/use-toast';
import ReleaseNoteDialog from './ReleaseNoteDialog';
import ReleaseNoteDeleteDialog from './ReleaseNoteDeleteDialog';
import type { ReleaseNote } from '@/types';

export default function ReleaseNotesPage() {
  const [notes, setNotes] = useState<ReleaseNote[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingNote, setEditingNote] = useState<ReleaseNote | null>(null);
  const [deletingNote, setDeletingNote] = useState<ReleaseNote | null>(null);

  const fetchNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await releaseNotesApi.list(1, 200);
      setNotes(data.releaseNotes ?? []);
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to load release notes',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSuccess = () => {
    setShowCreateDialog(false);
    setEditingNote(null);
    setDeletingNote(null);
    fetchNotes();
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Release Notes</h1>
        <Button onClick={() => setShowCreateDialog(true)} size="sm" className="bg-[#444791] text-white hover:bg-[#444791]/90">
          <Plus className="w-4 h-4 mr-1" />
          New Release Note
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-12 w-full rounded" />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <p className="text-sm text-muted-foreground">
            No release notes yet. Click "New Release Note" to create one.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {notes.map(note => (
              <TableRow key={note.id}>
                <TableCell className="font-medium">{note.title}</TableCell>
                <TableCell>
                  {note.version && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {note.version}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(note.createdDate)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingNote(note)}
                      className="p-1 rounded hover:bg-teams-hover teams-transition"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => setDeletingNote(note)}
                      className="p-1 rounded hover:bg-teams-hover teams-transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Create / Edit dialog */}
      {(showCreateDialog || editingNote) && (
        <ReleaseNoteDialog
          mode={editingNote ? 'edit' : 'create'}
          note={editingNote ?? undefined}
          onSuccess={handleSuccess}
          onClose={() => {
            setShowCreateDialog(false);
            setEditingNote(null);
          }}
        />
      )}

      {/* Delete dialog */}
      {deletingNote && (
        <ReleaseNoteDeleteDialog
          note={deletingNote}
          onSuccess={handleSuccess}
          onClose={() => setDeletingNote(null)}
        />
      )}
    </div>
  );
}
