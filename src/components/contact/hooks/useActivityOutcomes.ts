import { useState, useEffect } from 'react';
import { activityApi, CALL_OUTCOMES, MEETING_OUTCOMES } from '@/api/activityApi';

export interface OutcomeOption {
  value: string;
  label: string;
}

function toOptions(values: string[]): OutcomeOption[] {
  return values.map((v) => ({
    value: v,
    label: v.split('_').map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(' '),
  }));
}

const FALLBACK_CALL = CALL_OUTCOMES.map((o) => ({ value: o.value, label: o.label }));
const FALLBACK_MEETING = MEETING_OUTCOMES.map((o) => ({ value: o.value, label: o.label }));

// Module-level cache — fetched once per session, shared across all form instances.
let cachedCall: OutcomeOption[] | null = null;
let cachedMeeting: OutcomeOption[] | null = null;
let pending: Promise<void> | null = null;

export function useActivityOutcomes() {
  const [callOutcomes, setCallOutcomes] = useState<OutcomeOption[]>(cachedCall ?? FALLBACK_CALL);
  const [meetingOutcomes, setMeetingOutcomes] = useState<OutcomeOption[]>(cachedMeeting ?? FALLBACK_MEETING);
  const [isLoading, setIsLoading] = useState(!cachedCall);

  useEffect(() => {
    if (cachedCall) return;

    if (!pending) {
      pending = activityApi.getOutcomes()
        .then((data) => {
          cachedCall = data.call?.length ? toOptions(data.call) : FALLBACK_CALL;
          cachedMeeting = data.meeting?.length ? toOptions(data.meeting) : FALLBACK_MEETING;
        })
        .catch(() => {
          cachedCall = FALLBACK_CALL;
          cachedMeeting = FALLBACK_MEETING;
        });
    }

    pending.then(() => {
      setCallOutcomes(cachedCall!);
      setMeetingOutcomes(cachedMeeting!);
      setIsLoading(false);
    });
  }, []);

  return { callOutcomes, meetingOutcomes, isLoading };
}
