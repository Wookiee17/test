import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { toast } from '@/hooks/use-toast';
import ReleaseNoteList from './ReleaseNoteList';
import ReleaseNoteDetail from './ReleaseNoteDetail';
import ReleaseNoteDeleteDialog from './ReleaseNoteDeleteDialog';
import type { ReleaseNote, AppVersion } from '@/types';

type PanelMode = 'view' | 'add' | 'edit';

export default function ReleaseNotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Data
  const [notes, setNotes] = useState<ReleaseNote[]>([]);
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Panel — selectedNote is derived from URL noteId after notes load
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

  // ── URL helpers ────────────────────────────────────────────
  const setNoteIdInUrl = useCallback((id: string | null) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (id) {
        next.set('noteId', id);
      } else {
        next.delete('noteId');
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // ── Fetch ──────────────────────────────────────────────────
  const fetchNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await releaseNotesApi.list(1, 200);
      const loaded = data.releaseNotes ?? [];
      setNotes(loaded);
      return loaded;
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to load release notes',
        variant: 'destructive',
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // On mount: fetch notes + restore selected note from URL
  useEffect(() => {
    const noteIdFromUrl = searchParams.get('noteId');
    fetchNotes().then(loaded => {
      if (noteIdFromUrl) {
        const match = loaded.find(n => n.id === noteIdFromUrl);
        if (match) {
          setSelectedNote(match);
          setPanelMode('view');
        }
      }
    });
    releaseNotesApi.listVersions().then(d => setVersions(d.versions ?? [])).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── List handlers ──────────────────────────────────────────
  const handleSelectNote = (note: ReleaseNote) => {
    setSelectedNote(note);
    setPanelMode('view');
    setNoteIdInUrl(note.id);
  };

  const handleAdd = () => {
    setSelectedNote(null);
    setFormTitle('');
    setFormBody('');
    setFormVersionId('');
    setFormErrors({});
    setPanelMode('add');
    setNoteIdInUrl(null);
  };

  const handleEdit = (note: ReleaseNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNote(note);
    setFormTitle(note.title);
    setFormBody(note.body);
    setFormVersionId(note.appVersionId);
    setFormErrors({});
    setPanelMode('edit');
    setNoteIdInUrl(note.id);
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
      setNoteIdInUrl(null);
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
      setNoteIdInUrl(saved.id);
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
      setNoteIdInUrl(null);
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
