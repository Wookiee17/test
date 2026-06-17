import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CREATE_ACTIVITY_TABS, type CreateActivityTab, type ContactActivity, activityApi } from '@/api/activityApi';
import { toast } from '@/hooks/use-toast';
import { CallTabForm } from './CallTabForm';
import { EmailTabForm } from './EmailTabForm';
import { MeetingTabForm } from './MeetingTabForm';
import { SimpleTabForm } from './SimpleTabForm';
import { NoteTabForm } from './NoteTabForm';
import { TaskTabForm } from './TaskTabForm';
import {
  type ActivityForms,
  emptyForms,
  formsFromActivity,
  tabForActivityType,
  buildCreatePayload,
  buildEditPatch,
  isTabValid,
  mergeActivity,
} from './activityFormMapping';
import { useActivityMutations } from '../hooks/useActivityMutations';
import { Phone, Mail, Users, MessageSquare, StickyNote, CheckSquare, Info } from 'lucide-react';

interface LogActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  onSuccess: () => void;
  contactName?: string;
  contactEmail?: string;
  contactAvatarUrl?: string;
  /** SAL-600: "create" (default) or "edit" an existing activity. */
  mode?: 'create' | 'edit';
  /** Required when mode === "edit": the activity to pre-fill and patch. */
  activity?: ContactActivity | null;
}

const TAB_META: Record<CreateActivityTab, { label: string; Icon: typeof Phone }> = {
  CALL: { label: 'Call', Icon: Phone },
  EMAIL: { label: 'Email', Icon: Mail },
  MEETING: { label: 'Meeting', Icon: Users },
  DM: { label: 'DM', Icon: MessageSquare },
  NOTE: { label: 'Note', Icon: StickyNote },
  TASK: { label: 'Task', Icon: CheckSquare },
};

const WONT_SEND_ALERTS: Partial<Record<CreateActivityTab, string>> = {
  EMAIL: 'This will not send the email. It only records it on the contact timeline.',
  MEETING: "This will not send a meeting invite. Attendees won't be notified — it only records the meeting on the timeline.",
  DM: 'This will not send the DM. It only records the message on the contact timeline.',
};

// Session-scoped tab memory for create mode.
let lastSelectedTab: CreateActivityTab = 'CALL';

export default function LogActivityDialog({
  open,
  onOpenChange,
  contactId,
  onSuccess,
  contactName,
  contactEmail,
  contactAvatarUrl,
  mode = 'create',
  activity,
}: LogActivityDialogProps) {
  const isEdit = mode === 'edit' && !!activity;
  const lockedTab = isEdit ? tabForActivityType(activity!.activityType) : undefined;

  const [activeTab, setActiveTab] = useState<CreateActivityTab>(lockedTab ?? lastSelectedTab);
  const [forms, setForms] = useState<ActivityForms>(() =>
    isEdit ? formsFromActivity(activity!) : emptyForms(contactEmail)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingFull, setIsFetchingFull] = useState(false);
  const { updateActivity } = useActivityMutations();

  // Re-seed form state whenever the dialog opens or the target activity changes.
  // Always fetch full activity from C3D4E5F6 on every open — the timeline payload
  // only has activityText and no type-specific fields (dueDate, callOutcome, etc.).
  useEffect(() => {
    if (!open) return;
    if (isEdit && activity) {
      const activityId = activity.activityId;
      setActiveTab(tabForActivityType(activity.activityType));
      setForms(formsFromActivity(activity)); // seed immediately with what we have
      if (activityId) {
        setIsFetchingFull(true);
        activityApi.getActivity(activityId)
          // Merge over the (now-rich) list payload so fields the list provides
          // (e.g. subject) survive when C3D4E5F6 returns them empty/absent.
          .then((full) => setForms(formsFromActivity(mergeActivity(activity, full))))
          .catch(() => { /* keep the seed form on failure */ })
          .finally(() => setIsFetchingFull(false));
      }
    } else {
      setForms(emptyForms(contactEmail));
      setActiveTab(lastSelectedTab);
    }
    setIsSubmitting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isEdit, activity?.activityId]);

  const updateTab = useCallback(<K extends CreateActivityTab>(tab: K, data: ActivityForms[K]) => {
    setForms((prev) => ({ ...prev, [tab]: data }));
  }, []);

  function handleTabChange(tab: string) {
    if (isEdit) return; // type is immutable on edit
    setActiveTab(tab as CreateActivityTab);
    lastSelectedTab = tab as CreateActivityTab;
  }

  function handleClose() {
    onOpenChange(false);
  }

  const canSubmit = isTabValid(activeTab, forms) && !isSubmitting;

  async function handleSubmit() {
    if (!contactId && !isEdit) {
      toast({ title: 'Error', description: 'Contact not found — cannot log activity', variant: 'destructive' });
      return;
    }
    if (!isTabValid(activeTab, forms)) return;

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await updateActivity(activity!.activityId, buildEditPatch(activeTab, forms, contactName, contactEmail));
        toast({ title: 'Activity updated' });
      } else {
        await activityApi.logActivity(buildCreatePayload(activeTab, forms, contactId, contactEmail, contactName));
        toast({ title: 'Activity logged successfully' });
      }
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : `Failed to ${isEdit ? 'update' : 'log'} activity`,
        variant: 'destructive',
      });
      setIsSubmitting(false);
    }
  }

  const visibleTabs: readonly CreateActivityTab[] = isEdit && lockedTab ? [lockedTab] : CREATE_ACTIVITY_TABS;

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) handleClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Activity' : 'Log Activity'}</DialogTitle>
        </DialogHeader>

        {!isEdit && WONT_SEND_ALERTS[activeTab] && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8, margin: "4px 0 -2px", background: "color-mix(in oklab, #ca5010 16%, var(--card, #2e2e2e))", border: "1px solid color-mix(in oklab, #ca5010 38%, var(--card, #2e2e2e))", borderRadius: 6, padding: "9px 11px" }}>
            <Info style={{ width: 14, height: 14, color: "#ca5010", flexShrink: 0, marginTop: 1 }} />
            <span style={{ font: "400 12px/17px var(--font-sans, sans-serif)", color: "#f0d8cb" }}>{WONT_SEND_ALERTS[activeTab]}</span>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          {!isEdit && (
            <TabsList className="w-full grid grid-cols-3 h-auto">
              {CREATE_ACTIVITY_TABS.map((t) => {
                const { label, Icon } = TAB_META[t];
                return (
                  <TabsTrigger key={t} value={t} className="flex items-center gap-1.5 text-xs">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          )}

          {visibleTabs.includes('CALL') && (
            <TabsContent value="CALL" forceMount className={activeTab !== 'CALL' ? 'hidden' : 'pt-4'}>
              <CallTabForm data={forms.CALL} onChange={(d) => updateTab('CALL', d)} contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} />
            </TabsContent>
          )}
          {visibleTabs.includes('EMAIL') && (
            <TabsContent value="EMAIL" forceMount className={activeTab !== 'EMAIL' ? 'hidden' : 'pt-4'}>
              <EmailTabForm data={forms.EMAIL} onChange={(d) => updateTab('EMAIL', d)} contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} />
            </TabsContent>
          )}
          {visibleTabs.includes('MEETING') && (
            <TabsContent value="MEETING" forceMount className={activeTab !== 'MEETING' ? 'hidden' : 'pt-4'}>
              <MeetingTabForm data={forms.MEETING} onChange={(d) => updateTab('MEETING', d)} contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} isEdit={isEdit} />
            </TabsContent>
          )}
          {visibleTabs.includes('DM') && (
            <TabsContent value="DM" forceMount className={activeTab !== 'DM' ? 'hidden' : 'pt-4'}>
              <SimpleTabForm data={forms.DM} onChange={(d) => updateTab('DM', d)} contactName={contactName} contactEmail={contactEmail} contactAvatarUrl={contactAvatarUrl} placeholder="Start typing to log a DM..." />
            </TabsContent>
          )}
          {visibleTabs.includes('NOTE') && (
            <TabsContent value="NOTE" forceMount className={activeTab !== 'NOTE' ? 'hidden' : 'pt-4'}>
              <NoteTabForm data={forms.NOTE} onChange={(d) => updateTab('NOTE', d)} />
            </TabsContent>
          )}
          {visibleTabs.includes('TASK') && (
            <TabsContent value="TASK" forceMount className={activeTab !== 'TASK' ? 'hidden' : 'pt-4'}>
              <TaskTabForm data={forms.TASK} onChange={(d) => updateTab('TASK', d)} />
            </TabsContent>
          )}
        </Tabs>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting || isFetchingFull}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit || isFetchingFull} style={{ backgroundColor: '#444791', borderColor: '#444791' }}>
            {isFetchingFull ? 'Loading…' : isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Log Activity'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
