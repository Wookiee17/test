/**
 * Returns true if the meeting's end time is strictly in the past.
 * Fail-safe: returns false (keep visible) if end is missing or unparseable.
 */
export function isPastMeeting(end: string | undefined): boolean {
  if (!end) return false;
  const endTime = new Date(end).getTime();
  if (isNaN(endTime)) return false;
  return endTime < Date.now();
}

/**
 * Returns true if the current time is within 5 minutes before the meeting start
 * or during the meeting (now <= end). Used to show the Join Meeting button.
 */
export function isNearOrActiveMeeting(
  start: string | undefined,
  end: string | undefined
): boolean {
  if (!start || !end) return false;
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  if (isNaN(startTime) || isNaN(endTime)) return false;
  const now = Date.now();
  return now >= startTime - 5 * 60 * 1000 && now <= endTime;
}

/**
 * Returns true if the current time is within the 15-minute join window
 * (15 min before start through end of meeting).
 * When false, the Join button should be shown in a disabled/greyed state.
 */
export function isWithin15MinWindow(
  start: string | undefined,
  end: string | undefined
): boolean {
  if (!start || !end) return false;
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  if (isNaN(startTime) || isNaN(endTime)) return false;
  const now = Date.now();
  return now >= startTime - 15 * 60 * 1000 && now <= endTime;
}

/**
 * Returns a formatted "Available at HH:MM AM/PM" tooltip string for the
 * disabled Join button — 15 minutes before the meeting start time.
 */
export function getJoinAvailableTooltip(start: string | undefined): string {
  if (!start) return 'Available 15 min before start';
  const startTime = new Date(start).getTime();
  if (isNaN(startTime)) return 'Available 15 min before start';
  const availableAt = new Date(startTime - 15 * 60 * 1000);
  const timeStr = availableAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `Available from ${timeStr}`;
}

/**
 * Returns true if at least one meeting_times slot has an end time >= now.
 * Returns false (hide) if array is empty, undefined, or all slots have ended.
 */
export function hasActiveMeetingTime(
  meetingTimes: { start: string; end: string }[] | undefined
): boolean {
  if (!meetingTimes || meetingTimes.length === 0) return false;
  const now = Date.now();
  return meetingTimes.some((slot) => {
    const endTime = new Date(slot.end).getTime();
    return !isNaN(endTime) && endTime >= now;
  });
}
