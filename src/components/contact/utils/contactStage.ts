import { differenceInDays } from "date-fns";
import { COLORS, getOutreachStatus } from "@/lib/colors";
import type { Contact, ContactStage } from "@/types";

/**
 * SAL-597 — single source of truth for a contact's stage.
 *
 * Historically the stage was derived from `lastActivityTime` in two places
 * (ContactListSimple.getStageIndicator and Dashboard.getContactActivityStage).
 * These helpers centralize that logic and add the manual override: a manually
 * set `contact.stage` always wins over the activity-derived value.
 */

/** Display metadata per stage. Labels are used for dot tooltips. */
export const STAGE_META: Record<ContactStage, { label: string; color: string }> = {
  green: { label: "Active", color: COLORS.STAGE.green },
  yellow: { label: "Warm", color: COLORS.STAGE.yellow },
  red: { label: "Cold", color: COLORS.STAGE.red },
  grey: { label: "Inactive", color: COLORS.STAGE.grey },
};

/** Order used by the stage selector control (active stages first, grey last). */
export const STAGE_ORDER: ContactStage[] = ["green", "yellow", "red", "grey"];

/**
 * Activity-derived stage.
 *
 * outreachCooldown always wins when present (future→green, today→yellow, overdue→red).
 * Falls back to recency of lastActivityTime.lastTime (green<3d, yellow 3-7d, red>7d).
 * Returns 'grey' when neither signal is available — contact has no recorded activity.
 */
export function getContactActivityStage(contact: Contact): ContactStage {
  if (contact.outreachCooldown) {
    const status = getOutreachStatus(contact.outreachCooldown);
    if (status === "future") return "green";
    if (status === "today") return "yellow";
    if (status === "overdue") return "red";
  }
  const lastTime = contact.lastActivityTime?.lastTime;
  if (!lastTime) return "grey";
  const days = differenceInDays(new Date(), new Date(lastTime));
  if (days < 3) return "green";
  if (days <= 7) return "yellow";
  return "red";
}

/**
 * Effective stage shown in the UI.
 * outreachCooldown always wins when present.
 * contact.stage (manual override) is used when there is no cooldown.
 * Always returns a stage — 'grey' is the fallback for contacts with no activity data.
 */
export function getContactStage(contact: Contact): ContactStage {
  if (contact.outreachCooldown) return getContactActivityStage(contact);
  if (contact.stage && STAGE_META[contact.stage]) return contact.stage;
  return getContactActivityStage(contact);
}

/** SAL-597 outreach type ids (from the backend outreach-type catalogue). */
export const OUTREACH_TYPE_IDS = {
  emailSent: "f58d561e-c9b3-4105-b4c2-3f3b68fe9532",
  meeting: "e237569a-3683-436b-94aa-a1d366099c3e",
  incomingCall: "1711fdf1-797d-4abf-8bb0-69a8a9759eda",
  outgoingCall: "69f5d7ee-28af-41c6-b31f-3b778e4714e5",
  whatsappMessage: "93f798d6-5451-4059-ba1e-bd0d98438c50",
  textSent: "02c95eb6-57c9-48c2-a0ac-0d1ab45d195c",
  linkedinConnectionRequestSent: "f2310e42-1f46-468b-a68c-28caaf29b8e2",
  linkedinMessageSent: "1c3b8cdb-5e64-42d9-98ce-4ece3bd351a6",
  linkedinMessageReceived: "51d1f4ac-3d44-4cf8-a7e5-8e679d546c44",
} as const;

/** Outreach type seeded when moving a contact to an active stage (meeting follow-up). */
export const MEETING_FOLLOWUP_OUTREACH_TYPE_ID = OUTREACH_TYPE_IDS.meeting;

/** Maps the Log Interaction activity type to the outreachTypeId sent to F7C3A291. */
export const ACTIVITY_TYPE_TO_OUTREACH_ID: Record<string, string> = {
  EMAIL:   OUTREACH_TYPE_IDS.emailSent,
  CALL:    OUTREACH_TYPE_IDS.outgoingCall,
  MEETING: OUTREACH_TYPE_IDS.meeting,
  DM:      OUTREACH_TYPE_IDS.linkedinMessageSent,
};

/**
 * SAL-597 request body for a stage change, derived from the contact's current
 * effective stage and the stage the rep picked. Returns null for a no-op
 * (picking the stage already shown).
 *
 *  - pick the current stage  → null (no-op, no request)
 *  - pick grey               → { stage: 'grey' }                       (cancels pending tasks)
 *  - pick active (g/y/r)     → { stage, outreachTypeId }               (creates follow-up task)
 */
export function buildStageBody(
  current: ContactStage | null,
  picked: ContactStage,
  outreachTypeId?: string
): { stage: ContactStage; outreachTypeId?: string } | null {
  if (picked === current) return null; // no-op
  if (picked === "grey") return { stage: "grey" };
  return { stage: picked, outreachTypeId: outreachTypeId ?? MEETING_FOLLOWUP_OUTREACH_TYPE_ID };
}
