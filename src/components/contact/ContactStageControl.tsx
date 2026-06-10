import React, { useState, useMemo } from "react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Contact } from "@/types";
import { STAGE_META, STAGE_ORDER, ACTIVITY_TYPE_TO_OUTREACH_ID } from "./utils/contactStage";
import { useContactStageUpdate } from "./hooks/useContactStageUpdate";
import LogInteractionDialog from "./LogInteractionDialog";
import type { CreateActivityTab } from "@/api/activityApi";

interface ContactStageControlProps {
  contact: Contact;
  /** Called optimistically with the updated contact so parent in-memory state stays in sync. */
  onStageChanged?: (updated: Contact) => void;
  /** Called after a successful save — wire to a data refetch (SAL-597). */
  onSaved?: (updated: Contact) => void;
  /** Called after a manual interaction is logged — wire to a timeline refresh. */
  onInteractionLogged?: () => void;
  size?: "sm" | "md";
  className?: string;
}

export default function ContactStageControl({
  contact,
  onStageChanged,
  onSaved,
  onInteractionLogged,
  size = "sm",
  className,
}: ContactStageControlProps) {
  const { displayStage, isSaving, selectStage } = useContactStageUpdate(contact, {
    onStageChanged,
    onSaved,
  });
  const [logOpen, setLogOpen] = useState(false);
  const [pendingStage, setPendingStage] = useState<import("@/types").ContactStage | null>(null);

  // Only offer activity types where the contact has a recorded timestamp in lastActivityTime
  const allowedActivityTypes = useMemo<CreateActivityTab[] | undefined>(() => {
    const lat = contact.lastActivityTime;
    if (!lat) return undefined;
    const candidates: Array<[keyof typeof lat, CreateActivityTab]> = [
      ["email", "EMAIL"],
      ["call", "CALL"],
      ["dm", "DM"],
      ["meeting", "MEETING"],
      ["note", "NOTE"],
      ["task", "TASK"],
    ];
    const allowed = candidates.filter(([key]) => !!lat[key]).map(([, tab]) => tab);
    return allowed.length > 0 ? allowed : undefined;
  }, [contact.lastActivityTime]);

  const dotSize = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";
  const currentMeta = STAGE_META[displayStage];

  // Same condition as list view: no activity time and no manual override → nothing to show
  if (!contact.lastActivityTime?.lastTime && !contact.manualOverride) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={isSaving}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Contact stage: ${currentMeta.label}`}
          title={`Stage: ${currentMeta.label}`}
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
                  if (stage === "grey") {
                    selectStage(stage); // grey has no modal — call immediately
                  } else {
                    setPendingStage(stage); // defer until modal is confirmed
                    setLogOpen(true);
                  }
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

      <LogInteractionDialog
        contactId={contact.id}
        open={logOpen}
        onOpenChange={(o) => {
          setLogOpen(o);
          if (!o) setPendingStage(null); // cancelled — clear pending stage
        }}
        onQuickLog={(activityType) => {
          if (pendingStage) {
            const outreachTypeId = ACTIVITY_TYPE_TO_OUTREACH_ID[activityType];
            selectStage(pendingStage, outreachTypeId); // F7C3A291 with mapped outreachTypeId
            setPendingStage(null);
          }
        }}
        onSuccess={onInteractionLogged}
        allowedActivityTypes={allowedActivityTypes}
      />
    </>
  );
}
