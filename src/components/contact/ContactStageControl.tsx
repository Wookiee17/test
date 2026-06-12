import React from "react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Contact } from "@/types";
import { STAGE_META, STAGE_ORDER } from "./utils/contactStage";
import { useContactStageUpdate } from "./hooks/useContactStageUpdate";

interface ContactStageControlProps {
  contact: Contact;
  /** Called optimistically with the updated contact so parent in-memory state stays in sync. */
  onStageChanged?: (updated: Contact) => void;
  /** Called after a successful save — wire to a data refetch (SAL-597). */
  onSaved?: (updated: Contact) => void;
  size?: "sm" | "md";
  className?: string;
  /** When true, renders a static dot with no dropdown or chevron. */
  readOnly?: boolean;
}

export default function ContactStageControl({
  contact,
  onStageChanged,
  onSaved,
  size = "sm",
  className,
  readOnly = false,
}: ContactStageControlProps) {
  const { displayStage, isSaving, selectStage } = useContactStageUpdate(contact, {
    onStageChanged,
    onSaved,
  });

  const dotSize = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";
  const currentMeta = STAGE_META[displayStage];

  // Show when there's activity, a server-returned stageColor/stage, or a manual override.
  if (!contact.lastActivityTime?.lastTime && !contact.stageColor && !contact.manualOverride && !contact.stage) {
    return null;
  }

  if (readOnly) {
    return (
      <span
        className={cn("inline-flex items-center rounded-full p-0.5", className)}
      >
        <span
          className={cn("rounded-full border border-black/10", dotSize)}
          style={{ backgroundColor: currentMeta.color }}
        />
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isSaving}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full p-0.5 outline-none transition-opacity hover:opacity-80 focus-visible:ring-1 focus-visible:ring-ring",
          isSaving && "opacity-60",
          className
        )}
      >
        {isSaving ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
        ) : (
          <>
            <span
              className={cn("rounded-full border border-black/10", dotSize)}
              style={{ backgroundColor: currentMeta.color }}
            />
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[8rem]" onClick={(e) => e.stopPropagation()}>
        {STAGE_ORDER.map((stage) => {
          const meta = STAGE_META[stage];
          const isActive = displayStage === stage;
          return (
            <DropdownMenuItem
              key={stage}
              onSelect={(e) => {
                e.preventDefault();
                selectStage(stage);
              }}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <span
                className="w-3 h-3 rounded-full border border-black/10 flex-shrink-0"
                style={{ backgroundColor: meta.color }}
              />
              <span className="flex-1">{meta.label}</span>
              {isActive && <Check className="w-3.5 h-3.5 flex-shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
