import React, { useEffect, useMemo, useState } from "react";
import { Award } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { GoLang_Person_Url } from "@/lib/utils";

type Props = {
  linkedinUrl?: string;
  refresh?: boolean;
};

type Certification = Record<string, unknown> & {
  name?: string;
  title?: string;
  issuer?: string;
};

type PersonDataCertificationsResponse = {
  success?: boolean;
  status_code?: number;
  message?: string;
  data?: {
    certifications?: Certification[] | null;
  };
};

export default function ContactCertificationsCard({
  linkedinUrl,
  refresh = false,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Certification[]>([]);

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

    async function fetchCertifications() {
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

        const json = (await resp.json()) as PersonDataCertificationsResponse;
        if (abort) return;

        const list = json?.data?.certifications;
        setItems(Array.isArray(list) ? list : []);
      } catch (e) {
        if (abort) return;
        setError(
          e instanceof Error ? e.message : "Failed to load certifications"
        );
        setItems([]);
      } finally {
        if (!abort) setLoading(false);
      }
    }

    fetchCertifications();
    return () => {
      abort = true;
    };
  }, [url]);

  if (!linkedinUrl) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Award className="h-4 w-4 text-teams-primary" />
        <h3 className="text-xs font-semibold text-teams-foreground">
          Certifications
        </h3>
      </div>

      {loading ? (
        <div className="text-xs text-teams-foreground/80">Loading...</div>
      ) : error ? (
        <div className="text-xs text-teams-foreground/80">Unavailable</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-teams-foreground/80">
          No certifications found.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((it, idx) => {
            const title =
              typeof it.title === "string" && it.title.trim()
                ? it.title.trim()
                : typeof it.name === "string" && it.name.trim()
                  ? it.name.trim()
                  : "";
            const issuer = typeof it.issuer === "string" ? it.issuer.trim() : "";
            const label = [title, issuer].filter(Boolean).join(" â€” ");

            return (
              <li key={idx} className="text-xs text-teams-foreground break-words">
                {label || "â€”"}
              </li>
            );
          })}
        </ul>
      )}

      <CardActions cardName="Certifications" />
    </div>
  );
}

