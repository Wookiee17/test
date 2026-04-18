import React from "react";
import { MessageSquare } from "lucide-react";
import { Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { useContactCardData } from "../hooks/useContactCardData";
import { TranslatableText } from "@/components/common/TranslatableText";

type Props = {
  contactId: string;
};

export default function ContactConversationStartersCard({ contactId }: Props) {
  const { data: summary, isLoading: loading, error } = useContactCardData<string[]>({
    contactId,
    cardType: "conversationStarters",
    enabled: !!contactId,
    fetchFn: async (signal) => {
      const authToken = localStorage.getItem("authToken") || "";
      const url = `${Person_enrichment_GoLang_API_BASE_URL}/773F2795?contact_id=${encodeURIComponent(
        contactId
      )}&x-client=saleslife`;
      const resp = await fetch(url, {
        method: "GET",
        headers: { accept: "application/json", authToken },
        signal,
      });
      if (!resp.ok) {
        throw new Error("Unable to load conversation starters");
      }
      const json = await resp.json();
      const list: string[] = json?.data?.summary || [];
      return Array.isArray(list) ? list : [];
    },
  });

  const items = summary || [];

  if (!contactId) return null;
  if (error) return null; // Do not show any message if API failed

  if (loading) {
    return (
      <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 flex flex-col animate-pulse">
        <div className="flex items-center mb-4">
          <div className="h-5 w-5 bg-teams-skeleton rounded mr-2"></div>
          <div className="h-4 w-1/3 bg-teams-skeleton rounded"></div>
        </div>
        <div className="space-y-3">
          <div className="h-3 w-5/6 bg-teams-skeleton rounded"></div>
          <div className="h-3 w-3/4 bg-teams-skeleton rounded"></div>
          <div className="h-3 w-4/5 bg-teams-skeleton rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 flex flex-col">
      <div className="flex items-center mb-3">
        <MessageSquare className="h-5 w-5 text-teams-primary mr-2" />
        <h3 className="text-xs font-semibold">Conversation starters</h3>
      </div>

      {items.length === 0 ? (
        <div className="text-xs text-muted-foreground">No conversation starters available.</div>
      ) : (
        <ul className="list-disc pl-5 space-y-2">
          {items.map((item, idx) => (
            <li key={idx} className="text-xs text-teams-foreground">
              <TranslatableText text={item} className="text-xs text-teams-foreground" as="span" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
