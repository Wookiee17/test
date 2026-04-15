import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { activityApi, ACTIVITY_TYPES } from '@/api/activityApi';
import type { ActivityType } from '@/api/activityApi';
import { toast } from '@/hooks/use-toast';

interface LogActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  onSuccess: () => void;
}

function getCurrentTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export default function LogActivityDialog({
  open,
  onOpenChange,
  contactId,
  onSuccess,
}: LogActivityDialogProps) {
  const [activityType, setActivityType] = useState<ActivityType>('CALL');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [timeValue, setTimeValue] = useState(getCurrentTime);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subjectError, setSubjectError] = useState('');

  function resetForm() {
    setActivityType('CALL');
    setSubject('');
    setBody('');
    setTimeValue(getCurrentTime());
    setIsSubmitting(false);
    setSubjectError('');
  }

  function handleClose() {
    resetForm();
    onOpenChange(false);
  }

  async function handleSubmit() {
    if (subject.trim() === '') {
      setSubjectError('Subject is required');
      return;
    }
    if (!contactId) {
      toast({ title: 'Error', description: 'Contact not found — cannot log activity', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const occurredAt = timeValue
        ? `${getTodayDate()}T${timeValue}:00Z`
        : undefined;

      await activityApi.logActivity({
        contactId,
        activityType,
        subject: subject.trim(),
        body: body.trim() || undefined,
        occurredAt,
      });

      toast({ title: 'Activity logged successfully' });
      onSuccess();
      resetForm();
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to log activity',
        variant: 'destructive',
      });
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) handleClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Activity</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {/* Activity Type */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Activity Type</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as ActivityType)}
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {ACTIVITY_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">
              Subject <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setSubjectError(''); }}
              placeholder="e.g. Spoke to John about proposal"
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {subjectError && (
              <p className="text-destructive text-xs">{subjectError}</p>
            )}
          </div>

          {/* Body */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Notes <span className="text-muted-foreground text-xs">(optional)</span></label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Additional details..."
              rows={3}
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Time (today only) */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Time <span className="text-muted-foreground text-xs">(optional, today only)</span></label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{getTodayDate()}</span>
              <input
                type="time"
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} style={{ backgroundColor: '#444791', borderColor: '#444791' }}>
            {isSubmitting ? 'Saving...' : 'Log Activity'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
