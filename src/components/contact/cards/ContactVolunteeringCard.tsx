import React, { useEffect, useMemo, useState } from "react";
import { HandHeart } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { GoLang_Person_Url } from "@/lib/utils";

type Props = {
  linkedinUrl?: string;
  refresh?: boolean;
};

type DateParts = {
  year?: number;
  month?: number;
  day?: number;
};

type Volunteering = {
  title?: string;
  companyName?: string;
  companyUrl?: string;
  start?: DateParts;
  end?: DateParts;
};

type PersonDataVolunteeringResponse = {
  success?: boolean;
  status_code?: number;
  message?: string;
  data?: {
    volunteering?: Volunteering[] | null;
  };
};

function formatMonthYear(d?: DateParts) {
  const y = typeof d?.year === "number" && d.year > 0 ? d.year : null;
  const m = typeof d?.month === "number" && d.month > 0 ? d.month : null;
  if (!y && !m) return "";
  return m ? `${y}-${String(m).padStart(2, "0")}` : String(y);
}

export default function ContactVolunteeringCard({
  linkedinUrl,
  refresh = false,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Volunteering[]>([]);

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

    async function fetchVolunteering() {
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

        const json = (await resp.json()) as PersonDataVolunteeringResponse;
        if (abort) return;

        const list = json?.data?.volunteering;
        setItems(Array.isArray(list) ? list : []);
      } catch (e) {
        if (abort) return;
        setError(e instanceof Error ? e.message : "Failed to load volunteering");
        setItems([]);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    fetchVolunteering();
    return () => {
      abort = true;
    };
  }, [url]);

  if (!linkedinUrl) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <HandHeart className="h-4 w-4 text-teams-primary" />
        <h3 className="text-xs font-semibold text-teams-foreground">
          Volunteering
        </h3>
      </div>

      {loading ? (
        <div className="text-xs text-teams-foreground/80">Loading...</div>
      ) : error ? (
        <div className="text-xs text-teams-foreground/80">Unavailable</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-teams-foreground/80">No volunteering found.</div>
      ) : (
        <div className="space-y-3">
          {items.map((it, idx) => {
            const title = (it.title || "").trim();
            const org = (it.companyName || "").trim();
            const start = formatMonthYear(it.start);
            const end = formatMonthYear(it.end);
            const range = [start, end].filter(Boolean).join(" â†’ ");

            return (
              <div key={idx} className="rounded-md border border-teams-border bg-teams-hover p-3">
                <div className="text-xs font-medium text-teams-foreground break-words">
                  {[title, org].filter(Boolean).join(" â€” ") || "â€”"}
                </div>
                {range && (
                  <div className="mt-1 text-xs text-teams-foreground/70">{range}</div>
                )}
                {it.companyUrl && (
                  <a
                    href={it.companyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-xs text-teams-primary underline break-all"
                  >
                    {it.companyUrl}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CardActions cardName="Volunteering" />
    </div>
  );
}

