import { useState, useEffect, useCallback } from 'react';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { toast } from '@/hooks/use-toast';
import ReleaseNoteList from './ReleaseNoteList';
import ReleaseNoteDetail from './ReleaseNoteDetail';
import ReleaseNoteDeleteDialog from './ReleaseNoteDeleteDialog';
import type { ReleaseNote, AppVersion } from '@/types';

type PanelMode = 'view' | 'add' | 'edit';

export default function ReleaseNotesPage() {
  // Data
  const [notes, setNotes] = useState<ReleaseNote[]>([]);
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Panel
  const [selectedNote, setSelectedNote] = useState<ReleaseNote | null>(null);
  const [panelMode, setPanelMode] = useState<PanelMode>('view');

  // List search
  const [search, setSearch] = useState('');

  // Delete dialog
  const [deletingNote, setDeletingNote] = useState<ReleaseNote | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formVersionId, setFormVersionId] = useState('');
  const [formErrors, setFormErrors] = useState<{ title?: string; body?: string; appVersionId?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  // ── Fetch ──────────────────────────────────────────────────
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
    releaseNotesApi.listVersions().then(d => setVersions(d.versions ?? [])).catch(() => {});
  }, [fetchNotes]);

  // ── List handlers ──────────────────────────────────────────
  const handleSelectNote = (note: ReleaseNote) => {
    setSelectedNote(note);
    setPanelMode('view');
  };

  const handleAdd = () => {
    setSelectedNote(null);
    setFormTitle('');
    setFormBody('');
    setFormVersionId('');
    setFormErrors({});
    setPanelMode('add');
  };

  const handleEdit = (note: ReleaseNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNote(note);
    setFormTitle(note.title);
    setFormBody(note.body);
    setFormVersionId(note.appVersionId);
    setFormErrors({});
    setPanelMode('edit');
  };

  const handleDelete = (note: ReleaseNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingNote(note);
  };

  // ── Detail panel handlers ──────────────────────────────────
  const handleCancel = () => {
    setFormErrors({});
    if (selectedNote) {
      setPanelMode('view');
    } else {
      setPanelMode('view');
      setSelectedNote(null);
    }
  };

  const handleSave = async () => {
    const errs: { title?: string; body?: string; appVersionId?: string } = {};
    if (!formTitle.trim()) errs.title = 'Title is required';
    if (!formBody.trim()) errs.body = 'Body is required';
    if (panelMode === 'add' && !formVersionId) errs.appVersionId = 'Version is required';
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSaving(true);
    try {
      let saved: ReleaseNote;
      if (panelMode === 'add') {
        saved = await releaseNotesApi.create({ title: formTitle.trim(), body: formBody.trim(), appVersionId: formVersionId });
      } else {
        saved = await releaseNotesApi.update(selectedNote!.id, { title: formTitle.trim(), body: formBody.trim() });
      }
      toast({ title: panelMode === 'add' ? 'Release note created' : 'Release note updated' });
      await fetchNotes();
      setSelectedNote(saved);
      setPanelMode('view');
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Delete success ─────────────────────────────────────────
  const handleDeleteSuccess = () => {
    if (deletingNote && selectedNote?.id === deletingNote.id) {
      setSelectedNote(null);
      setPanelMode('view');
    }
    setDeletingNote(null);
    fetchNotes();
  };

  return (
    <div className="flex flex-1 flex-row h-full w-full overflow-hidden">
      {/* Left — list */}
      <ReleaseNoteList
        notes={notes}
        isLoading={isLoading}
        selectedNote={selectedNote}
        search={search}
        onSearchChange={setSearch}
        onSelectNote={handleSelectNote}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Right — detail / form */}
      <ReleaseNoteDetail
        panelMode={panelMode}
        selectedNote={selectedNote}
        versions={versions}
        formTitle={formTitle}
        formBody={formBody}
        formVersionId={formVersionId}
        formErrors={formErrors}
        isSaving={isSaving}
        onFormTitleChange={setFormTitle}
        onFormBodyChange={setFormBody}
        onFormVersionChange={setFormVersionId}
        onSave={handleSave}
        onCancel={handleCancel}
        onEdit={() => selectedNote && handleEdit(selectedNote, { stopPropagation: () => {} } as React.MouseEvent)}
      />

      {/* Delete confirmation */}
      {deletingNote && (
        <ReleaseNoteDeleteDialog
          note={deletingNote}
          onSuccess={handleDeleteSuccess}
          onClose={() => setDeletingNote(null)}
        />
      )}
    </div>
  );
}
