import React, { useEffect, useMemo, useState } from "react";
import { Trophy } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { GoLang_Person_Url } from "@/lib/utils";
import { TranslatableText } from "@/components/common/TranslatableText";

type Props = {
  linkedinUrl?: string;
  refresh?: boolean;
};

type IssuedOn = {
  year?: number;
  month?: number;
  day?: number;
};

type Honor = {
  title?: string;
  description?: string;
  issuer?: string;
  issuerLogo?: string;
  issuedOn?: IssuedOn;
};

type PersonDataHonorsResponse = {
  success?: boolean;
  status_code?: number;
  message?: string;
  data?: {
    honors?: Honor[] | null;
  };
};

function formatIssuedOn(d?: IssuedOn) {
  const y = typeof d?.year === "number" && d.year > 0 ? d.year : null;
  const m = typeof d?.month === "number" && d.month > 0 ? d.month : null;
  if (!y && !m) return "";
  return m ? `${y}-${String(m).padStart(2, "0")}` : String(y);
}

export default function ContactHonorsCard({ linkedinUrl, refresh = false }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Honor[]>([]);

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

    async function fetchHonors() {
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
          throw new Error("Unable to load honors");
        }

        const json = (await resp.json()) as PersonDataHonorsResponse;
        if (abort) return;

        const list = json?.data?.honors;
        setItems(Array.isArray(list) ? list : []);
      } catch (e) {
        if (abort) return;
        setError(e instanceof Error ? e.message : "Failed to load honors");
        setItems([]);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    fetchHonors();
    return () => {
      abort = true;
    };
  }, [url]);

  if (!linkedinUrl) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Trophy className="h-4 w-4 text-teams-primary" />
        <h3 className="text-xs font-semibold text-teams-foreground">Honors</h3>
      </div>

      {loading ? (
        <div className="text-xs text-teams-foreground/80">Loading...</div>
      ) : error ? (
        <div className="text-xs text-teams-foreground/80">Unavailable</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-teams-foreground/80">No honors found.</div>
      ) : (
        <div className="space-y-3">
          {items.map((it, idx) => {
            const title = (it.title || "").trim();
            const issuer = (it.issuer || "").trim();
            const date = formatIssuedOn(it.issuedOn);

            return (
              <div key={idx} className="rounded-md border border-teams-border bg-teams-hover p-3">
                <div className="text-xs font-medium text-teams-foreground break-words">
                  {title || "â€”"}
                </div>
                {(issuer || date) && (
                  <div className="mt-1 text-xs text-teams-foreground/70 break-words">
                    {[issuer, date].filter(Boolean).join(" • ")}
                  </div>
                )}
                {it.description && (
                  <div className="mt-2">
                    <TranslatableText text={it.description} className="text-sm text-teams-foreground/80 whitespace-pre-line break-words" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CardActions cardName="Honors" />
    </div>
  );
}

