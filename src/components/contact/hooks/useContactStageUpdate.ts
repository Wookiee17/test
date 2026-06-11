import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, UpdateContactStage, getAppVersionParam } from "@/lib/utils";
import { updateContactInCache, updateContactObject } from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";
import { trackEvent } from "@/utils/tracking";
import type { Contact, ContactStage } from "@/types";
import { buildStageBody, getContactStage } from "../utils/contactStage";

interface UseContactStageUpdateOptions {
  /** Called optimistically with the updated contact (and again with the prior contact on revert). */
  onStageChanged?: (updated: Contact) => void;
  /** Called after a successful save — wire this to a data refetch (SAL-597). */
  onSaved?: (updated: Contact) => void;
}

/**
 * SAL-597 — stage-change logic for a contact, decoupled from the dropdown UI.
 * Optimistic update + cache write, PATCH to the SalesLife-only stage endpoint,
 * revert + toast on failure, and an onSaved hook for refetching on success.
 */
export function useContactStageUpdate(
  contact: Contact,
  { onStageChanged, onSaved }: UseContactStageUpdateOptions = {}
) {
  const [displayStage, setDisplayStage] = useState<ContactStage>(() => getContactStage(contact));
  const [isSaving, setIsSaving] = useState(false);

  // Keep in sync when the contact (or its effective stage) changes from outside.
  useEffect(() => {
    setDisplayStage(getContactStage(contact));
  }, [contact]);

  const selectStage = useCallback(
    async (picked: ContactStage, outreachTypeId?: string) => {
      if (isSaving) return;
      const current = getContactStage(contact);
      const body = buildStageBody(current, picked, outreachTypeId);
      if (!body) return; // no-op (picked the current stage)

      const prevContact = contact;

      // Optimistic update (local + parent + cache).
      const optimisticContact: Contact = {
        ...contact,
        stageColor: picked,
        stage: picked,
        manualOverride: body.manualOverride ?? true,
        modifiedDate: new Date().toISOString(),
      };
      setDisplayStage(picked);
      setIsSaving(true);
      onStageChanged?.(optimisticContact);
      try {
        await updateContactInCache(optimisticContact);
        await updateContactObject(optimisticContact);
      } catch (cacheErr) {
        console.error("[useContactStageUpdate] cache update failed:", cacheErr);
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

        // SAL-597: refetch fresh data so the UI reconciles with the server.
        onSaved?.(optimisticContact);
      } catch (err) {
        console.error("[useContactStageUpdate] stage update failed:", err);
        // Revert local + parent + cache.
        setDisplayStage(getContactStage(prevContact));
        onStageChanged?.(prevContact);
        try {
          await updateContactInCache(prevContact);
          await updateContactObject(prevContact);
        } catch (cacheErr) {
          console.error("[useContactStageUpdate] cache revert failed:", cacheErr);
        }
        toast({
          title: "Couldn't update stage",
          description: "The stage change wasn't saved. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsSaving(false);
      }
    },
    [contact, isSaving, onStageChanged, onSaved]
  );

  return { displayStage, isSaving, selectStage };
}
