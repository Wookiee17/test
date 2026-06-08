import React, { useState } from "react";
import { Check, ChevronDown, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { Contact } from "@/types";
import { STAGE_META, STAGE_ORDER } from "./utils/contactStage";
import { useContactStageUpdate } from "./hooks/useContactStageUpdate";
import LogInteractionDialog from "./LogInteractionDialog";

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

/**
 * SAL-597 — manual contact stage override.
 * A compact dropdown shown next to the contact name: the trigger is a colour dot
 * of the current effective stage; the menu lists the four stages
 * (green/yellow/red/grey). Selection PATCHes the SalesLife-only stage endpoint
 * (never the CRM) with an optimistic update + revert-on-failure, then refetches.
 * All logic lives in useContactStageUpdate; this is the UI shell.
 */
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
  const [logStage, setLogStage] = useState<import("@/types").ContactStage | null>(null);

  const dotSize = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";
  const currentMeta = displayStage ? STAGE_META[displayStage] : null;

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isSaving}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Contact stage${currentMeta ? `: ${currentMeta.label}` : ""}`}
        title={currentMeta ? `Stage: ${currentMeta.label}` : "Set stage"}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full p-0.5 outline-none transition-opacity hover:opacity-80 focus-visible:ring-1 focus-visible:ring-ring",
          isSaving && "opacity-60",
          className
        )}
      >
        <span
          className={cn("rounded-full border border-black/10", dotSize)}
          style={{ backgroundColor: currentMeta?.color ?? "transparent" }}
        />
        <ChevronDown className="w-3 h-3 text-muted-foreground" />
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
                if (stage !== "grey") { setLogStage(stage); setLogOpen(true); }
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
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => { setLogStage(null); setLogOpen(true); }}
          className="flex items-center gap-2 text-sm cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
          <span className="flex-1">Log interaction…</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <LogInteractionDialog
      contactId={contact.id}
      open={logOpen}
      onOpenChange={setLogOpen}
      onSuccess={onInteractionLogged}
      selectedStage={logStage}
    />
    </>
  );
}
