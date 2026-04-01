import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { toast } from '@/hooks/use-toast';
import type { ReleaseNote, AppVersion } from '@/types';

interface ReleaseNoteDialogProps {
  mode: 'create' | 'edit';
  note?: ReleaseNote;
  onSuccess: () => void;
  onClose: () => void;
}

export default function ReleaseNoteDialog({
  mode,
  note,
  onSuccess,
  onClose,
}: ReleaseNoteDialogProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [appVersionId, setAppVersionId] = useState('');
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [errors, setErrors] = useState<{ title?: string; body?: string; appVersionId?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    releaseNotesApi.listVersions().then(data => setVersions(data.versions ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (mode === 'edit' && note) {
      setTitle(note.title);
      setBody(note.body);
      setAppVersionId(note.appVersionId);
    } else {
      setTitle('');
      setBody('');
      setAppVersionId('');
    }
    setErrors({});
  }, [mode, note]);

  const validate = () => {
    const errs: { title?: string; body?: string; appVersionId?: string } = {};
    if (!title.trim()) errs.title = 'Title is required';
    if (!body.trim()) errs.body = 'Body is required';
    if (mode === 'create' && !appVersionId) errs.appVersionId = 'Version is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      if (mode === 'create') {
        await releaseNotesApi.create({ title: title.trim(), body: body.trim(), appVersionId });
      } else if (note) {
        await releaseNotesApi.update(note.id, { title: title.trim(), body: body.trim() });
      }
      toast({ title: mode === 'create' ? 'Release note created' : 'Release note updated' });
      onSuccess();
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

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'New Release Note' : 'Edit Release Note'}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {/* Title */}
          <div className="flex flex-col gap-1">
            <Label htmlFor="rn-title">Title *</Label>
            <Input
              id="rn-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Version 2.5.0 Release"
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          {/* Body */}
          <div className="flex flex-col gap-1">
            <Label htmlFor="rn-body">Body * (markdown)</Label>
            <RichTextEditor
              value={body}
              onChange={setBody}
              placeholder="## What's New&#10;- Feature A&#10;- Feature B"
            />
            {errors.body && <p className="text-xs text-destructive">{errors.body}</p>}
          </div>

          {/* App Version — select in create, read-only in edit */}
          {mode === 'create' ? (
            <div className="flex flex-col gap-1">
              <Label htmlFor="rn-version">App Version *</Label>
              <Select value={appVersionId} onValueChange={setAppVersionId}>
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
              {errors.appVersionId && <p className="text-xs text-destructive">{errors.appVersionId}</p>}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <Label>App Version</Label>
              <p className="text-sm text-muted-foreground">
                {versions.find(v => v.id === appVersionId)?.version ?? note?.version ?? appVersionId}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSaving} className="bg-[#444791] text-white hover:bg-[#444791]/90">
            {isSaving ? 'Saving…' : mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
