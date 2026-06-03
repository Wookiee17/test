import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { API_BASE_URL, UpdateContactStage, getAppVersionParam, cn } from "@/lib/utils";
import { updateContactInCache, updateContactObject } from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";
import { trackEvent } from "@/utils/tracking";
import type { Contact, ContactStage } from "@/types";
import { STAGE_META, STAGE_ORDER, getContactStage } from "./utils/contactStage";

interface ContactStageControlProps {
  contact: Contact;
  /** Called optimistically with the updated contact so parent in-memory state stays in sync. */
  onStageChanged?: (updated: Contact) => void;
  size?: "sm" | "md";
  className?: string;
}

/**
 * SAL-597 — manual contact stage override.
 * Segmented group of four colour swatches (green/yellow/red/grey). Picking a
 * stage PATCHes the SalesLife-only stage endpoint (never the CRM) with an
 * optimistic update + revert-on-failure.
 *
 * Body rules (see specs/SAL-597-manual-contact-stages/data-model.md):
 *  - pick the current stage           → no request (no-op)
 *  - pick grey                        → { stage: 'grey' }
 *  - grey → active colour             → { stage, manualOverride: false }  (re-engage / hand back to automation)
 *  - active colour (not from grey)    → { stage }                         (manual pin)
 */
export default function ContactStageControl({
  contact,
  onStageChanged,
  size = "sm",
  className,
}: ContactStageControlProps) {
  // Displayed stage is optimistic; falls back to the effective (manual-or-derived) stage.
  const [displayStage, setDisplayStage] = useState<ContactStage | null>(() => getContactStage(contact));
  const [isSaving, setIsSaving] = useState(false);

  // Keep in sync when the contact (or its effective stage) changes from outside.
  useEffect(() => {
    setDisplayStage(getContactStage(contact));
  }, [contact]);

  const dot = size === "md" ? "w-4 h-4" : "w-3 h-3";

  const buildStageBody = (
    current: ContactStage | null,
    picked: ContactStage
  ): { stage: ContactStage; manualOverride?: boolean } => {
    if (picked === "grey") return { stage: "grey" };
    if (current === "grey") return { stage: picked, manualOverride: false }; // re-engage
    return { stage: picked }; // manual pin
  };

  const handleSelect = async (picked: ContactStage) => {
    if (isSaving) return;
    const current = displayStage;
    if (picked === current) return; // no-op

    const body = buildStageBody(current, picked);
    const isReEngage = body.manualOverride === false;
    const prevContact = contact;

    // Optimistic update (local + parent + cache).
    const optimisticContact: Contact = {
      ...contact,
      stage: picked,
      manualOverride: !isReEngage,
      modifiedDate: new Date().toISOString(),
    };
    setDisplayStage(picked);
    setIsSaving(true);
    onStageChanged?.(optimisticContact);
    try {
      await updateContactInCache(optimisticContact);
      await updateContactObject(optimisticContact);
    } catch (cacheErr) {
      console.error("[ContactStageControl] cache update failed:", cacheErr);
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/${UpdateContactStage}/${contact.id}?${getAppVersionParam()}`,
        {
          method: "PATCH",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) throw new Error(`Failed to update stage (${response.status})`);

      trackEvent({
        page: "Contact",
        element: "ContactStageChanged",
        pageAction: picked,
        contactName: contact.displayName || `${contact.firstName} ${contact.lastName}`.trim(),
        contactId: contact.id,
      });
    } catch (err) {
      console.error("[ContactStageControl] stage update failed:", err);
      // Revert local + parent + cache.
      setDisplayStage(getContactStage(prevContact));
      onStageChanged?.(prevContact);
      try {
        await updateContactInCache(prevContact);
        await updateContactObject(prevContact);
      } catch (cacheErr) {
        console.error("[ContactStageControl] cache revert failed:", cacheErr);
      }
      toast({
        title: "Couldn't update stage",
        description: "The stage change wasn't saved. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="group"
      aria-label="Contact stage"
      className={cn("inline-flex items-center gap-1.5", isSaving && "opacity-70", className)}
    >
      {STAGE_ORDER.map((stage) => {
        const meta = STAGE_META[stage];
        const isActive = displayStage === stage;
        return (
          <button
            key={stage}
            type="button"
            disabled={isSaving}
            aria-pressed={isActive}
            title={`${meta.label}${isActive ? " (current)" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(stage);
            }}
            className={cn(
              "flex items-center justify-center rounded-full border transition-all",
              size === "md" ? "w-6 h-6" : "w-5 h-5",
              isActive
                ? "ring-2 ring-offset-1 ring-offset-transparent border-transparent"
                : "border-transparent opacity-60 hover:opacity-100",
              !isSaving && "cursor-pointer"
            )}
            style={{
              backgroundColor: meta.color,
              // ring colour matches the swatch
              boxShadow: isActive ? `0 0 0 2px ${meta.color}` : undefined,
            }}
          >
            {isActive && <Check className={cn(dot, "text-white")} strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
