import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { activityApi } from '@/api/activityApi';
import type { ActivityType, LogActivityRequest } from '@/api/activityApi';
import { toast } from '@/hooks/use-toast';
import { CallTabForm, type CallFormData } from './CallTabForm';
import { EmailTabForm, type EmailFormData } from './EmailTabForm';
import { MeetingTabForm, type MeetingFormData } from './MeetingTabForm';
// TEMPORARILY DISABLED: DM & Message tabs - will be re-enabled in future iteration
// import { SimpleTabForm, type SimpleFormData } from './SimpleTabForm';
// TEMPORARILY DISABLED: DM & Message tabs - will be re-enabled in future iteration
// import { Phone, Mail, Users, MessageSquare, MessageCircle } from 'lucide-react';
import { Phone, Mail, Users } from 'lucide-react';

interface LogActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  onSuccess: () => void;
  contactName?: string;
  contactEmail?: string;
}

function getLocalDatetime(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

// Session-scoped tab memory
// TEMPORARILY DISABLED: DM tab - fallback to CALL if DM was remembered
let lastSelectedTab: ActivityType = 'CALL';
function getValidTab(tab: ActivityType): ActivityType {
  return (tab === 'DM' || tab === 'MESSAGE') ? 'CALL' : tab;
}

const initialCallData = (): CallFormData => ({
  callOutcome: '',
  callDirection: '',
  callNotes: '',
  occurredAt: getLocalDatetime(),
});

const initialEmailData = (): EmailFormData => ({
  emailBody: '',
  emailDirection: '',
  occurredAt: getLocalDatetime(),
});

const initialMeetingData = (): MeetingFormData => ({
  meetingOutcome: '',
  meetingStartTime: getLocalDatetime(),
  meetingNotes: '',
  attendees: '',
});

const initialSimpleData = (): SimpleFormData => ({
  subject: '',
  body: '',
  occurredAt: getLocalDatetime(),
});

export default function LogActivityDialog({
  open,
  onOpenChange,
  contactId,
  onSuccess,
  contactName,
  contactEmail,
}: LogActivityDialogProps) {
  const [activeTab, setActiveTab] = useState<string>(getValidTab(lastSelectedTab));
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Per-tab form state
  const [callData, setCallData] = useState<CallFormData>(initialCallData);
  const [emailData, setEmailData] = useState<EmailFormData>(initialEmailData);
  const [meetingData, setMeetingData] = useState<MeetingFormData>(initialMeetingData);
  // TEMPORARILY DISABLED: DM & Message tabs - will be re-enabled in future iteration
  // const [dmData, setDmData] = useState<SimpleFormData>(initialSimpleData);
  // const [messageData, setMessageData] = useState<SimpleFormData>(initialSimpleData);

  const resetAllForms = useCallback(() => {
    setCallData(initialCallData());
    setEmailData(initialEmailData());
    setMeetingData(initialMeetingData());
    // TEMPORARILY DISABLED: DM & Message tabs - will be re-enabled in future iteration
    // setDmData(initialSimpleData());
    // setMessageData(initialSimpleData());
    setIsSubmitting(false);
  }, []);

  function handleTabChange(tab: string) {
    setActiveTab(tab);
    lastSelectedTab = tab as ActivityType;
  }

  function handleClose() {
    resetAllForms();
    onOpenChange(false);
  }

  function buildPayload(): LogActivityRequest {
    const base: LogActivityRequest = {
      contactId,
      activityType: activeTab as ActivityType,
    };

    switch (activeTab) {
      case 'CALL': {
        const d = callData;
        return {
          ...base,
          occurredAt: d.occurredAt ? new Date(d.occurredAt).toISOString() : undefined,
          callOutcome: d.callOutcome || undefined,
          callDirection: d.callDirection || undefined,
          // TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
          // callNotes: d.callNotes.trim() || undefined,
        };
      }
      case 'EMAIL': {
        const d = emailData;
        return {
          ...base,
          occurredAt: d.occurredAt ? new Date(d.occurredAt).toISOString() : undefined,
          // TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
          // emailBody: d.emailBody.trim() || undefined,
          emailDirection: d.emailDirection || undefined,
        };
      }
      case 'MEETING': {
        const d = meetingData;
        const attendeeList = d.attendees
          ? d.attendees.split(',').map((a) => a.trim()).filter(Boolean)
          : contactEmail
            ? [contactEmail]
            : [];
        return {
          ...base,
          meetingStartTime: d.meetingStartTime ? new Date(d.meetingStartTime).toISOString() : undefined,
          meetingOutcome: d.meetingOutcome || undefined,
          // TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
          // meetingNotes: d.meetingNotes.trim() || undefined,
          attendees: attendeeList.length > 0 ? attendeeList : undefined,
        };
      }
      // TEMPORARILY DISABLED: DM tab - will be re-enabled in future iteration
      // case 'DM': {
      //   const d = dmData;
      //   return {
      //     ...base,
      //     occurredAt: d.occurredAt ? new Date(d.occurredAt).toISOString() : undefined,
      //     subject: d.subject.trim() || undefined,
      //     body: d.body.trim() || undefined,
      //   };
      // }
      // TEMPORARILY DISABLED: Message tab - will be re-enabled in future iteration
      // case 'MESSAGE': {
      //   const d = messageData;
      //   return {
      //     ...base,
      //     occurredAt: d.occurredAt ? new Date(d.occurredAt).toISOString() : undefined,
      //     subject: d.subject.trim() || undefined,
      //     body: d.body.trim() || undefined,
      //   };
      // }
      default:
        return base;
    }
  }

  async function handleSubmit() {
    // TEMPORARILY DISABLED: DM & Message tabs - was: activeTab === 'DM' || activeTab === 'MESSAGE'
    // if (activeTab === 'MESSAGE') {
    //   const d = messageData;
    //   if (!d.subject.trim()) {
    //     toast({ title: 'Subject is required', variant: 'destructive' });
    //     return;
    //   }
    // }

    if (!contactId) {
      toast({ title: 'Error', description: 'Contact not found — cannot log activity', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildPayload();
      await activityApi.logActivity(payload);

      toast({ title: 'Activity logged successfully' });
      onSuccess();
      resetAllForms();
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
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log Activity</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="CALL" className="flex items-center gap-1.5 text-xs">
              <Phone className="w-3.5 h-3.5" />
              Call
            </TabsTrigger>
            <TabsTrigger value="EMAIL" className="flex items-center gap-1.5 text-xs">
              <Mail className="w-3.5 h-3.5" />
              Email
            </TabsTrigger>
            <TabsTrigger value="MEETING" className="flex items-center gap-1.5 text-xs">
              <Users className="w-3.5 h-3.5" />
              Meeting
            </TabsTrigger>
            {/* TEMPORARILY DISABLED: DM tab - will be re-enabled in future iteration
            <TabsTrigger value="DM" className="flex items-center gap-1.5 text-xs">
              <MessageSquare className="w-3.5 h-3.5" />
              DM
            </TabsTrigger>
            */}
            {/* TEMPORARILY DISABLED: Message tab - will be re-enabled in future iteration
            <TabsTrigger value="MESSAGE" className="flex items-center gap-1.5 text-xs">
              <MessageCircle className="w-3.5 h-3.5" />
              Message
            </TabsTrigger>
            */}
          </TabsList>

          <TabsContent value="CALL" forceMount className={activeTab !== 'CALL' ? 'hidden' : 'pt-4'}>
            <CallTabForm data={callData} onChange={setCallData} contactName={contactName} />
          </TabsContent>

          <TabsContent value="EMAIL" forceMount className={activeTab !== 'EMAIL' ? 'hidden' : 'pt-4'}>
            <EmailTabForm data={emailData} onChange={setEmailData} contactName={contactName} />
          </TabsContent>

          <TabsContent value="MEETING" forceMount className={activeTab !== 'MEETING' ? 'hidden' : 'pt-4'}>
            <MeetingTabForm data={meetingData} onChange={setMeetingData} contactName={contactName} />
          </TabsContent>

          {/* TEMPORARILY DISABLED: DM tab - will be re-enabled in future iteration
          <TabsContent value="DM" forceMount className={activeTab !== 'DM' ? 'hidden' : 'pt-4'}>
            <SimpleTabForm data={dmData} onChange={setDmData} contactName={contactName} placeholder="Start typing to log a DM..." />
          </TabsContent>
          */}

          {/* TEMPORARILY DISABLED: Message tab - will be re-enabled in future iteration
          <TabsContent value="MESSAGE" forceMount className={activeTab !== 'MESSAGE' ? 'hidden' : 'pt-4'}>
            <SimpleTabForm data={messageData} onChange={setMessageData} contactName={contactName} placeholder="Start typing to log a message..." />
          </TabsContent>
          */}
        </Tabs>

        <DialogFooter className="gap-2 pt-2">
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
