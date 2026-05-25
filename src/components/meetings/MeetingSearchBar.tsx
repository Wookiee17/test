import { useRef } from "react";
import { Search, X, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { MeetingSearchQuery, MeetingSearchType, MeetingSearchFilter } from "@/types";

// ─── Props ────────────────────────────────────────────────────────────────────
interface MeetingSearchBarProps {
  query: MeetingSearchQuery;
  onChange: (query: MeetingSearchQuery) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
}

// ─── Options ─────────────────────────────────────────────────────────────────
const TYPE_OPTIONS: { value: MeetingSearchType; label: string }[] = [
  { value: "keyword",      label: "Keyword" },
  { value: "contact_name", label: "Contact Name" },
  { value: "account_name", label: "Account Name" },
];

const FILTER_OPTIONS: { value: MeetingSearchFilter; label: string }[] = [
  { value: "all",      label: "All Meetings" },
  { value: "past",     label: "Past Meetings" },
  { value: "upcoming", label: "Upcoming Meetings" },
];

// ─── Component ────────────────────────────────────────────────────────────────
export function MeetingSearchBar({ query, onChange, showFilters, onToggleFilters }: MeetingSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [typeExpanded, setTypeExpanded]     = useState(true);
  const [statusExpanded, setStatusExpanded] = useState(true);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, text: e.target.value, page: 1 });
  };

  const handleClear = () => {
    onChange({ ...query, text: "", page: 1 });
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") handleClear();
  };

  const hasActiveFilters = query.type !== "keyword" || query.filter !== "all";

  return (
    <>
      {/* ── Search input (contacts style) ── */}
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query.text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={
              query.type === "contact_name"
                ? "Search by contact name…"
                : query.type === "account_name"
                ? "Search by account name…"
                : "Search meetings…"
            }
            aria-label="Search meetings"
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {query.text.length > 0 && (
            <button
              onClick={handleClear}
              aria-label="Clear search"
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover teams-transition"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* ── Filter panel (shown when header Filter button is toggled) ── */}
      {showFilters && (
        <div className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
          <div className="flex justify-between items-center mb-2">
            <div className="text-xs font-medium">Filter meetings</div>
            <button
              onClick={onToggleFilters}
              className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-hover-darker teams-transition"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>
          </div>

          {/* ── Search type ── */}
          <div className="mb-1">
            <button
              onClick={() => setTypeExpanded(!typeExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>Search by</span>
              {typeExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {typeExpanded && (
              <div className="flex flex-col gap-1 mt-1 mb-2">
                {TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onChange({ ...query, type: opt.value, page: 1 })}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                      query.type === opt.value
                        ? "bg-teams-icon-hover text-white"
                        : "bg-teams-hover hover:bg-teams-hover-darker"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {query.type === opt.value && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Status filter ── */}
          <div className="mb-1">
            <button
              onClick={() => setStatusExpanded(!statusExpanded)}
              className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
            >
              <span>Status</span>
              {statusExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {statusExpanded && (
              <div className="flex flex-col gap-1 mt-1">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onChange({ ...query, filter: opt.value, page: 1 })}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                      query.filter === opt.value
                        ? "bg-teams-icon-hover text-white"
                        : "bg-teams-hover hover:bg-teams-hover-darker"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {query.filter === opt.value && <Check className="w-4 h-4 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
