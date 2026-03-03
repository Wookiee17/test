import React from "react";
import { MessageSquare } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";

type Props = {
  contactId: string;
};

export default function ContactConversationStartersCard({ contactId }: Props) {
  const [summary, setSummary] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Prevent duplicate fetching for the same contact
  const lastFetchedContactRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchConversationStarters = async () => {
      if (!contactId) return;
      if (lastFetchedContactRef.current === contactId) return;

      lastFetchedContactRef.current = contactId;
      setLoading(true);
      setError(null);
      try {
        const authToken = localStorage.getItem("authToken") || "";
        const url = `${Person_enrichment_GoLang_API_BASE_URL}/773F2795?contact_id=${encodeURIComponent(
          contactId
        )}&x-client=saleslife`;
        const resp = await fetch(url, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken,
          },
        });

        if (!active) return;

        if (!resp.ok) {
          const text = await resp.text();
          throw new Error(text || `Request failed: ${resp.status}`);
        }
        const json = await resp.json();
        const list: string[] = json?.data?.summary || [];
        setSummary(Array.isArray(list) ? list : []);
      } catch (e: unknown) {
        if (!active) return;
        const message = e instanceof Error ? e.message : "Failed to load conversation starters";
        setError(message);
        setSummary([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchConversationStarters();

    return () => {
      active = false;
    };
  }, [contactId]);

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

      {summary.length === 0 ? (
        <div className="text-xs text-muted-foreground">No conversation starters available.</div>
      ) : (
        <ul className="list-disc pl-5 space-y-2">
          {summary.map((item, idx) => (
            <li key={idx} className="text-xs text-teams-foreground">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

