import { useState } from "react";
import { ExternalLink, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";

interface CrmIframeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  title?: string;
}

export default function CrmIframeModal({
  open,
  onOpenChange,
  url,
  title = "HubSpot",
}: CrmIframeModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const handleOpenInNewTab = () => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex items-center justify-center"
          onPointerDownOutside={() => onOpenChange(false)}
          onEscapeKeyDown={() => onOpenChange(false)}
        >
          <div className="relative bg-background rounded-lg shadow-lg flex flex-col" style={{ width: "90vw", height: "90vh" }}>
            {/* Header bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-teams-divider bg-teams rounded-t-lg">
              <span className="text-sm font-medium truncate">{title}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleOpenInNewTab}
                  className="flex items-center gap-1 h-8 px-2 rounded-md hover:bg-teams-hover teams-transition text-xs text-teams-icon-hover"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="hidden sm:inline">Open in new tab</span>
                </button>
                <button
                  onClick={() => onOpenChange(false)}
                  className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
                  title="Close"
                >
                  <X className="w-4 h-4 text-teams-icon-hover" />
                </button>
              </div>
            </div>

            {/* Iframe */}
            <div className="flex-1 relative overflow-hidden rounded-b-lg">
              {!iframeLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-teams">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-teams-icon-hover border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-muted-foreground">Loading...</span>
                  </div>
                </div>
              )}
              <iframe
                src={url}
                className="w-full h-full border-0"
                onLoad={() => setIframeLoaded(true)}
                title={title}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation-by-user-activation"
              />
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
