export type MeetingStatus = "upcoming" | "starting-soon" | "live" | "completed";

export function getMeetingStatus(
  starttime: string | undefined,
  endtime: string | undefined
): MeetingStatus {
  const now = new Date();
  if (!starttime) return "upcoming";
  const start = new Date(starttime);
  const end = endtime ? new Date(endtime) : null;
  if (end && now > end) return "completed";
  if (end && now >= start && now <= end) return "live";
  const minsUntilStart = (start.getTime() - now.getTime()) / 60000;
  if (minsUntilStart <= 15 && minsUntilStart > 0) return "starting-soon";
  return "upcoming";
}
