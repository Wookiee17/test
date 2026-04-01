import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Newspaper, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RichTextEditor } from '@/components/common/RichTextEditor';
import { RELEASE_NOTES_CALENDLY_URL } from './releaseNotes.constants';
import type { ReleaseNote, AppVersion } from '@/types';

interface FormErrors {
  title?: string;
  body?: string;
  appVersionId?: string;
}

interface ReleaseNoteDetailProps {
  panelMode: 'view' | 'add' | 'edit';
  selectedNote: ReleaseNote | null;
  versions: AppVersion[];
  formTitle: string;
  formBody: string;
  formVersionId: string;
  formErrors: FormErrors;
  isSaving: boolean;
  onFormTitleChange: (v: string) => void;
  onFormBodyChange: (v: string) => void;
  onFormVersionChange: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onEdit: () => void;
}

export default function ReleaseNoteDetail({
  panelMode,
  selectedNote,
  versions,
  formTitle,
  formBody,
  formVersionId,
  formErrors,
  isSaving,
  onFormTitleChange,
  onFormBodyChange,
  onFormVersionChange,
  onSave,
  onCancel,
  onEdit,
}: ReleaseNoteDetailProps) {

  // ── Header ──────────────────────────────────────────────────
  const renderHeader = () => {
    const icon = (
      <div className="w-8 h-8 bg-[#444791] flex items-center justify-center rounded-md shrink-0">
        <Newspaper className="w-4 h-4 text-white" />
      </div>
    );

    if (panelMode === 'add') {
      return (
        <div className="h-14 border-b border-teams-divider px-4 flex items-center bg-teams">
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="font-semibold text-[15px]">New Release Note</h2>
          </div>
        </div>
      );
    }

    if (panelMode === 'edit') {
      return (
        <div className="h-14 border-b border-teams-divider px-4 flex items-center bg-teams">
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="font-semibold text-[15px]">Edit Release Note</h2>
          </div>
        </div>
      );
    }

    if (!selectedNote) {
      return (
        <div className="h-14 border-b border-teams-divider px-4 flex items-center bg-teams">
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="font-semibold text-muted-foreground">Select a release note</h2>
          </div>
        </div>
      );
    }

    // View mode
    return (
      <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
        <div className="flex items-center gap-3 min-w-0">
          {icon}
          <h2 className="font-semibold text-[15px] truncate max-w-[280px]" title={selectedNote.title}>
            {selectedNote.title}
          </h2>
          {selectedNote.version && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full shrink-0">
              {selectedNote.version}
            </span>
          )}
        </div>
        <button
          onClick={onEdit}
          className="w-8 h-8 rounded-md flex items-center justify-center teams-transition bg-teams-hover hover:bg-[#444791] hover:text-white shrink-0"
          title="Edit"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </div>
    );
  };

  // ── Content ──────────────────────────────────────────────────
  const renderContent = () => {
    // Empty state
    if (panelMode === 'view' && !selectedNote) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <Newspaper className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-base font-medium mb-1">No release note selected</h3>
          <p className="text-sm text-muted-foreground">
            Select one from the list or click + to create a new one.
          </p>
        </div>
      );
    }

    // Add / Edit form
    if (panelMode === 'add' || panelMode === 'edit') {
      return (
        <div className="flex-1 overflow-y-auto bg-teams p-6">
          <div className="max-w-2xl flex flex-col gap-5">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rn-title">Title *</Label>
              <Input
                id="rn-title"
                value={formTitle}
                onChange={e => onFormTitleChange(e.target.value)}
                placeholder="v2.5.0 Release"
              />
              {formErrors.title && <p className="text-xs text-destructive">{formErrors.title}</p>}
            </div>

            {/* Body */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rn-body">Body * (markdown)</Label>
              <RichTextEditor
                value={formBody}
                onChange={onFormBodyChange}
                placeholder={"## What's New\n- Feature A\n- Feature B"}
              />
              {formErrors.body && <p className="text-xs text-destructive">{formErrors.body}</p>}
            </div>

            {/* Version */}
            {panelMode === 'add' ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rn-version">App Version *</Label>
                <Select value={formVersionId} onValueChange={onFormVersionChange}>
                  <SelectTrigger id="rn-version">
                    <SelectValue placeholder="Select a version" />
                  </SelectTrigger>
                  <SelectContent>
                    {versions.map(v => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.version}{v.isLive ? ' (live)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.appVersionId && <p className="text-xs text-destructive">{formErrors.appVersionId}</p>}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Label>App Version</Label>
                <p className="text-sm text-muted-foreground">
                  {versions.find(v => v.id === formVersionId)?.version ?? selectedNote?.version ?? formVersionId}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2">
              <Button
                onClick={onSave}
                disabled={isSaving}
                className="bg-[#444791] text-white hover:bg-[#444791]/90"
              >
                {isSaving ? 'Saving…' : panelMode === 'add' ? 'Create' : 'Save'}
              </Button>
              <Button variant="outline" onClick={onCancel} disabled={isSaving}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      );
    }

    // View / detail
    if (!selectedNote) return null;
    return (
      <div className="flex-1 overflow-y-auto bg-teams p-6">
        <div className="max-w-2xl">
          {/* Meta */}
          <div className="flex items-center gap-3 mb-4">
            {selectedNote.version && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                {selectedNote.version}
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {new Date(selectedNote.createdDate).toLocaleDateString(undefined, {
                year: 'numeric', month: 'long', day: 'numeric'
              })}
            </span>
          </div>

          {/* Body */}
          <div className="text-sm text-muted-foreground markdown-content prose prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{selectedNote.body}</ReactMarkdown>
          </div>

          {/* CTA */}
          <div className="mt-6 pt-4 border-t border-teams-divider">
            <a
              href={RELEASE_NOTES_CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Talk to Success Team →
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {renderHeader()}
      {renderContent()}
    </div>
  );
}
