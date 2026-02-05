import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { EmailTemplate, EmailTemplateVersion } from "@/types";
import { cn } from "@/lib/utils";

interface EmailTemplateViewProps {
  template: EmailTemplate | null;
  versions: EmailTemplateVersion[];
  isVersionsLoading?: boolean;
  onMakeLive: (version: EmailTemplateVersion) => void;
  onClose: () => void;
}

export function EmailTemplateView({ template, versions, isVersionsLoading = false, onMakeLive, onClose }: EmailTemplateViewProps) {
  const hasTemplate = !!template;
  const safeTemplate = template;

  const sortedVersions = useMemo(() => {
    return versions.slice().sort((a, b) => (b?.versionNumber ?? 0) - (a?.versionNumber ?? 0));
  }, [versions]);

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

  useEffect(() => {
    if (sortedVersions.length === 0) {
      setSelectedVersionId(null);
      return;
    }

    // Prefer live version if present; otherwise prefer the latest.
    const live = sortedVersions.find((v) => !!v.isLive);
    setSelectedVersionId((prev) => {
      if (prev && sortedVersions.some((v) => v.id === prev)) return prev;
      return (live?.id ?? sortedVersions[0]?.id) || null;
    });
  }, [sortedVersions]);

  const selectedVersion = useMemo(() => {
    if (!selectedVersionId) return null;
    return sortedVersions.find((v) => v.id === selectedVersionId) || null;
  }, [selectedVersionId, sortedVersions]);

  const activeSubject = selectedVersion?.subject ?? safeTemplate?.subject ?? "";
  const activeTemplateBody = selectedVersion?.template ?? safeTemplate?.template ?? "";

  const activeCitations = useMemo(() => {
    const raw = selectedVersion?.citations ?? safeTemplate?.citations ?? "";
    return raw
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }, [selectedVersion?.citations, safeTemplate?.citations]);

  const liveVersionNumber =
    typeof safeTemplate?.LiveVersionNumber === "number"
      ? safeTemplate?.LiveVersionNumber
      : versions.find((v) => v.isLive)?.versionNumber;

  return (
    <div className="flex-1 h-full bg-teams flex flex-col">
      {!hasTemplate ? (
        <div className="flex-1 h-full bg-teams flex items-center justify-center">
          <div className="text-center">
            <h3 className="text-xs font-medium mb-2">No Email Template Selected</h3>
            <p className="text-xs text-muted-foreground">
              Select an email template from the list to view its details
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="p-6 border-b border-teams-divider">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-xs font-semibold truncate">{safeTemplate?.name}</h2>
                  {typeof liveVersionNumber === "number" && (
                    <span className="inline-flex flex-shrink-0 items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] text-foreground">
                      Live v{liveVersionNumber}
                    </span>
                  )}
                  {selectedVersion && (
                    <span className="inline-flex flex-shrink-0 items-center rounded-full bg-teams px-2 py-0.5 text-[11px] text-muted-foreground border border-teams-divider">
                      Viewing v{selectedVersion.versionNumber}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{activeSubject}</p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 max-w-4xl space-y-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-medium">Template</h3>
                  <div className="p-6 rounded-lg bg-teams-hover border border-teams-divider">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                      {activeTemplateBody}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-medium">Citations</h3>
                  {activeCitations.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No citations</p>
                  ) : (
                    <ul className="space-y-1">
                      {activeCitations.map((c) => (
                        <li key={c} className="text-xs">
                          <a
                            href={c}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#444791] hover:underline break-all"
                          >
                            {c}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="w-full lg:w-80 xl:w-96 shrink-0">
                <div className="lg:sticky lg:top-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Versions</label>
                    <div className="rounded-md border border-teams-divider bg-teams p-3">
                      {isVersionsLoading ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" /> Loading versions...
                        </div>
                      ) : versions.length === 0 ? (
                        <div className="text-xs text-muted-foreground">No versions found.</div>
                      ) : (
                        <div className="space-y-2">
                          {sortedVersions.map((v) => {
                            const isLive = !!v.isLive;
                            const isSelected = v.id === selectedVersionId;
                            return (
                              <div
                                key={v.id}
                                onClick={() => setSelectedVersionId(v.id)}
                                className={cn(
                                  "flex items-center justify-between gap-3 p-3 rounded-lg bg-teams-hover border border-teams-divider cursor-pointer teams-transition",
                                  isSelected && "ring-1 ring-[#444791]"
                                )}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs font-medium">v{v.versionNumber}</p>
                                    {isLive ? (
                                      <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] text-green-600 bg-teams-hover">
                                        <CheckCircle2 className="h-3.5 w-3.5" /> Live
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] bg-teams text-muted-foreground border border-teams-divider">
                                        Not Live
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate mt-1">{v.subject}</p>
                                </div>

                                {!isLive && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onMakeLive(v);
                                    }}
                                    title="Make live"
                                    className={cn(
                                      "h-8 px-3 rounded-md bg-teams teams-transition border border-teams-divider",
                                      "hover:bg-teams-hover"
                                    )}
                                  >
                                    <span className="text-xs">Make Live</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

