// Shared meeting URL extraction and provider detection utilities.
// Extracted from MeetingDetail.tsx for reuse on the homepage MeetingsPanel.

export interface MeetingProviderInfo {
  name: string;
  providerId: string | null;
  color: string;
}

/** Extract a meeting join URL from the description or onlineMeetingLink. */
export const extractMeetingUrl = (
  description: string,
  onlineMeetingLink?: string
): string | null => {
  // Prefer the explicit onlineMeetingLink if available
  if (onlineMeetingLink) return onlineMeetingLink;

  if (!description) return null;

  // Decode HTML entities first
  const txt = document.createElement("textarea");
  txt.innerHTML = description;
  const decoded = txt.value;

  // Also strip HTML tags for plain-text matching
  const plain = decoded.replace(/<[^>]*>/g, " ");

  // Patterns for common meeting providers (order matters – first match wins)
  const meetingPatterns = [
    /https?:\/\/teams\.microsoft\.com\/[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*\.zoom\.us\/[^\s"'<>]+/i,
    /https?:\/\/meet\.google\.com\/[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*webex[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*gotomeeting[^\s"'<>]+/i,
    /https?:\/\/[^\s"'<>]*chime\.aws\/[^\s"'<>]+/i,
  ];

  for (const pattern of meetingPatterns) {
    const match = plain.match(pattern);
    if (match) return match[0];
  }

  return null;
};

/** Identify meeting provider info from a URL for icon & label. */
export const getMeetingProviderInfo = (url: string): MeetingProviderInfo => {
  const lower = url.toLowerCase();
  if (lower.includes("teams.microsoft.com")) {
    return { name: "Microsoft Teams", providerId: null, color: "bg-indigo-500" };
  }
  if (lower.includes("zoom.us")) {
    return { name: "Zoom", providerId: null, color: "bg-blue-500" };
  }
  if (lower.includes("meet.google.com")) {
    return { name: "Google Meet", providerId: null, color: "bg-green-500" };
  }
  if (lower.includes("webex")) {
    return { name: "Webex", providerId: null, color: "bg-teal-500" };
  }
  if (lower.includes("gotomeeting")) {
    return { name: "GoTo Meeting", providerId: null, color: "bg-orange-500" };
  }
  if (lower.includes("chime.aws")) {
    return { name: "Amazon Chime", providerId: null, color: "bg-yellow-500" };
  }
  return { name: "Online Meeting", providerId: null, color: "bg-gray-500" };
};
