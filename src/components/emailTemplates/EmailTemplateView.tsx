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
  if (!template) {
    return (
      <div className="flex-1 h-full bg-teams flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-medium mb-2">No Email Template Selected</h3>
          <p className="text-sm text-muted-foreground">
            Select an email template from the list to view its details
          </p>
        </div>
      </div>
    );
  }

  const citations = (template.citations || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  const liveVersionNumber =
    typeof template.LiveVersionNumber === "number"
      ? template.LiveVersionNumber
      : versions.find((v) => v.isLive)?.versionNumber;

  return (
    <div className="flex-1 h-full bg-teams flex flex-col">
      <div className="p-6 border-b border-teams-divider">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-xl font-semibold truncate">{template.name}</h2>
              {typeof liveVersionNumber === "number" && (
                <span className="inline-flex flex-shrink-0 items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] text-foreground">
                  Live v{liveVersionNumber}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">{template.subject}</p>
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
              <h3 className="text-sm font-medium">Template</h3>
              <div className="p-6 rounded-lg bg-teams-hover border border-teams-divider">
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {template.template}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium">Citations</h3>
              {citations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No citations</p>
              ) : (
                <ul className="space-y-1">
                  {citations.map((c) => (
                    <li key={c} className="text-sm">
                      <a
                        href={c}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline break-all"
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
                <label className="text-sm font-medium">Versions</label>
                <div className="rounded-md border border-teams-divider bg-teams p-3">
                  {isVersionsLoading ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading versions...
                    </div>
                  ) : versions.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No versions found.</div>
                  ) : (
                    <div className="space-y-2">
                      {versions.map((v) => {
                        const isLive = !!v.isLive;
                        return (
                          <div
                            key={v.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-lg bg-teams-hover border border-teams-divider"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium">v{v.versionNumber}</p>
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
                                onClick={() => onMakeLive(v)}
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
    </div>
  );
}
