import React, { useEffect, useMemo, useState } from "react";
import { Linkedin, Users } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { GoLang_Person_Url } from "@/lib/utils";

type Props = {
  linkedinUrl?: string;
  refresh?: boolean;
};

type PersonDataCountsResponse = {
  success?: boolean;
  status_code?: number;
  message?: string;
  data?: {
    connection_count?: number;
    follower_count?: number;
  };
};

function formatNumber(n: number) {
  return new Intl.NumberFormat(undefined).format(n);
}

export default function ContactLinkedInStatsCard({
  linkedinUrl,
  refresh = false,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connections, setConnections] = useState<number | null>(null);
  const [followers, setFollowers] = useState<number | null>(null);

  const url = useMemo(() => {
    if (!linkedinUrl) return "";
    const qs = new URLSearchParams();
    qs.set("linkedin_url", linkedinUrl);
    qs.set("refresh", refresh ? "true" : "false");
    qs.set("x-client", "saleslife");
    return `${GoLang_Person_Url}/api/v2/29D8467D?${qs.toString()}`;
  }, [linkedinUrl, refresh]);

  useEffect(() => {
    let abort = false;

    async function fetchStats() {
      if (!url) return;

      setLoading(true);
      setError(null);

      try {
        const resp = await fetch(url, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        });

        if (!resp.ok) {
          const text = await resp.text();
          throw new Error(text || `Request failed: ${resp.status}`);
        }

        const json = (await resp.json()) as PersonDataCountsResponse;
        if (abort) return;

        const c = json?.data?.connection_count;
        const f = json?.data?.follower_count;

        setConnections(typeof c === "number" ? c : null);
        setFollowers(typeof f === "number" ? f : null);
      } catch (e) {
        if (abort) return;
        setError(
          e instanceof Error ? e.message : "Failed to load LinkedIn stats"
        );
        setConnections(null);
        setFollowers(null);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    fetchStats();
    return () => {
      abort = true;
    };
  }, [url]);

  if (!linkedinUrl) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Linkedin className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-semibold text-teams-foreground">
          LinkedIn Stats
        </h3>
      </div>

      {loading ? (
        <div className="text-xs text-teams-foreground/80">Loading...</div>
      ) : error ? (
        <div className="text-xs text-teams-foreground/80">Unavailable</div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border border-teams-border bg-teams-hover p-3">
            <div className="text-xs text-teams-foreground/70 flex items-center gap-2">
              <Users className="h-3.5 w-3.5" />
              Connections
            </div>
            <div className="mt-1 text-sm text-teams-foreground">
              {typeof connections === "number" ? formatNumber(connections) : "â€”"}
            </div>
          </div>

          <div className="rounded-md border border-teams-border bg-teams-hover p-3">
            <div className="text-xs text-teams-foreground/70 flex items-center gap-2">
              <Users className="h-3.5 w-3.5" />
              Followers
            </div>
            <div className="mt-1 text-sm text-teams-foreground">
              {typeof followers === "number" ? formatNumber(followers) : "â€”"}
            </div>
          </div>
        </div>
      )}

      <CardActions cardName="LinkedIn Stats" />
    </div>
  );
}

