import React, { useEffect, useMemo, useState } from "react";
import { Briefcase } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { GoLang_Person_Url } from "@/lib/utils";
import { TranslatableText } from "@/components/common/TranslatableText";

type Props = {
  linkedinUrl?: string;
  refresh?: boolean;
};

type DateParts = {
  year?: number;
  month?: number;
  day?: number;
};

type Project = {
  title?: string;
  description?: string;
  start?: DateParts;
  end?: DateParts;
};

type ProjectsBlock = {
  total?: number;
  items?: Project[];
};

type PersonDataProjectsResponse = {
  success?: boolean;
  status_code?: number;
  message?: string;
  data?: {
    projects?: ProjectsBlock | null;
  };
};

function formatMonthYear(d?: DateParts) {
  const y = typeof d?.year === "number" && d.year > 0 ? d.year : null;
  const m = typeof d?.month === "number" && d.month > 0 ? d.month : null;
  if (!y && !m) return "";
  return m ? `${y}-${String(m).padStart(2, "0")}` : String(y);
}

export default function ContactProjectsCard({ linkedinUrl, refresh = false }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Project[]>([]);
  const [total, setTotal] = useState<number | null>(null);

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

    async function fetchProjects() {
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
          throw new Error("Unable to load projects");
        }

        const json = (await resp.json()) as PersonDataProjectsResponse;
        if (abort) return;

        const block = json?.data?.projects;
        const list = block?.items;
        setItems(Array.isArray(list) ? list : []);
        setTotal(typeof block?.total === "number" ? block.total : null);
      } catch (e) {
        if (abort) return;
        setError(e instanceof Error ? e.message : "Failed to load projects");
        setItems([]);
        setTotal(null);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    fetchProjects();
    return () => {
      abort = true;
    };
  }, [url]);

  if (!linkedinUrl) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Briefcase className="h-4 w-4 text-teams-primary" />
        <div className="flex items-baseline gap-2">
          <h3 className="font-semibold text-teams-foreground">Projects</h3>
          {typeof total === "number" && (
            <span className="text-xs text-teams-foreground/70">({total})</span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-xs text-teams-foreground/80">Loading...</div>
      ) : error ? (
        <div className="text-xs text-teams-foreground/80">Unavailable</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-teams-foreground/80">No projects found.</div>
      ) : (
        <div className="space-y-3">
          {items.map((it, idx) => {
            const title = (it.title || "").trim();
            const start = formatMonthYear(it.start);
            const end = formatMonthYear(it.end);
            const range = [start, end].filter(Boolean).join(" â†’ ");

            return (
              <div key={idx} className="rounded-md border border-teams-border bg-teams-hover p-3">
                <div className="text-xs font-medium text-teams-foreground break-words">
                  {title || "â€”"}
                </div>
                {range && (
                  <div className="mt-1 text-xs text-teams-foreground/70">{range}</div>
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

      <CardActions cardName="Projects" />
    </div>
  );
}

