import { differenceInDays } from "date-fns";
import { COLORS } from "@/lib/colors";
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
 * Activity-derived stage from `lastActivityTime.lastTime`.
 * Green: < 3 days, Yellow: 3–7 days, Red: > 7 days. Null if no activity data.
 * (Grey is never derived — it is only ever set manually.)
 */
export function getContactActivityStage(contact: Contact): ContactStage | null {
  const lastTime = contact.lastActivityTime?.lastTime;
  if (!lastTime) return null;
  const days = differenceInDays(new Date(), new Date(lastTime));
  if (days < 3) return "green";
  if (days <= 7) return "yellow";
  return "red";
}

/**
 * Effective stage shown in the UI: the manual override if set, otherwise the
 * activity-derived stage. Unknown/invalid manual values fall back to derived.
 */
export function getContactStage(contact: Contact): ContactStage | null {
  if (contact.stage && STAGE_META[contact.stage]) return contact.stage;
  return getContactActivityStage(contact);
}

/**
 * SAL-597 request body for a stage change, derived from the contact's current
 * effective stage and the stage the rep picked. Returns null for a no-op
 * (picking the stage already shown). Never includes `outreachTypeId`.
 *
 *  - pick the current stage           → null (no-op, no request)
 *  - any stage (grey or active)       → { stage, manualOverride: false }
 */
export function buildStageBody(
  current: ContactStage | null,
  picked: ContactStage
): { stage: ContactStage; manualOverride: boolean } | null {
  if (picked === current) return null; // no-op
  return { stage: picked, manualOverride: false };
}
