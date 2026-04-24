import React, { useState, useMemo, useRef } from "react";
import { Search, RefreshCw, X, Filter, ChevronDown, ChevronRight } from "lucide-react";
import IcpSegmentCardSkeleton from "./skeletons/IcpSegmentCardSkeleton";
import IcpSegmentCard from "./cards/IcpSegmentCard";
import type { IcpSimpleSegment, IcpSimpleData } from "@/types/icp";
import type { IcpGenerateStatus } from "./hooks/useIcpGenerateStatus";

interface Props {
  data: IcpSimpleData;
  isLoading: boolean;
  error: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
  generateStatus: IcpGenerateStatus | null;
}

function AccordionGroup({
  label,
  segments,
  selectedId,
  onSelect,
}: {
  label: string;
  segments: IcpSimpleSegment[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  if (segments.length === 0) return null;

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-teams-hover teams-transition"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide truncate">
            {label}
          </span>
          <span className="text-[11px] text-muted-foreground flex-shrink-0">
            ({segments.length})
          </span>
        </div>
        {open
          ? <ChevronDown size={13} className="text-muted-foreground flex-shrink-0" />
          : <ChevronRight size={13} className="text-muted-foreground flex-shrink-0" />
        }
      </button>
      {open && segments.map((seg) => (
        <IcpSegmentCard
          key={seg.id}
          segment={seg}
          isSelected={selectedId === seg.id}
          onClick={() => onSelect(seg.id)}
        />
      ))}
    </div>
  );
}

function GenerateStatusBadge({ status }: { status: IcpGenerateStatus | null }) {
  if (!status) return null;

  if (!status.hasData) {
    return (
      <div className="px-4 py-2 border-b border-teams-divider bg-teams-hover/40">
        <p className="text-[11px] text-muted-foreground">Not generated yet</p>
      </div>
    );
  }

  const date = status.computedAt
    ? new Date(status.computedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : null;

  return (
    <div className="px-4 py-2 border-b border-teams-divider bg-teams-hover/40 flex items-center gap-1.5">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
      <p className="text-[11px] text-muted-foreground truncate">
        {status.iicpCount} Industry · {status.sicpCount} Size
        {date && <> · {date}</>}
      </p>
    </div>
  );
}

export default function IcpListPane({ data, isLoading, error, selectedId, onSelect, onRetry, generateStatus }: Props) {
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filter = (list: IcpSimpleSegment[]) => {
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (s) => s.groupKey.toLowerCase().includes(q) || s.label.toLowerCase().includes(q)
    );
  };

  const filteredIicp = useMemo(() => filter(data.iicp), [data.iicp, search]);
  const filteredSicp = useMemo(() => filter(data.sicp), [data.sicp, search]);
  const isEmpty = filteredIicp.length === 0 && filteredSicp.length === 0;

  return (
    <div className="w-[300px] min-w-[300px] h-full bg-teams border-r border-teams-divider flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-[20px] font-semibold">ICPs</h2>
        <button
          onClick={() => searchInputRef.current?.focus()}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
          title="Search"
        >
          <Filter className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Generation status strip */}
      <GenerateStatusBadge status={generateStatus} />

      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search segments…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {search && (
            <button
              onClick={() => { setSearch(""); searchInputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
            >
              <X className="w-3 h-3 text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-teams-divider" />

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <IcpSegmentCardSkeleton key={i} />)
        ) : error ? (
          <div className="px-4 py-6 flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground text-center">{error}</p>
            <button
              className="flex items-center gap-1.5 text-xs text-primary hover:underline teams-transition"
              onClick={onRetry}
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        ) : isEmpty ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            {data.iicp.length === 0 && data.sicp.length === 0
              ? "No ICP data yet. Generate ICPs first."
              : "No segments match your search."}
          </p>
        ) : (
          <>
            <AccordionGroup
              label="Industry ICP"
              segments={filteredIicp}
              selectedId={selectedId}
              onSelect={onSelect}
            />
            <AccordionGroup
              label="Company Size ICP"
              segments={filteredSicp}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          </>
        )}
      </div>
    </div>
  );
}
