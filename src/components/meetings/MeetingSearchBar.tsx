import { useRef } from "react";
import { Search, X } from "lucide-react";
import type { MeetingSearchQuery } from "@/types";

// ─── Props ────────────────────────────────────────────────────────────────────
interface MeetingSearchBarProps {
  query: MeetingSearchQuery;
  onChange: (query: MeetingSearchQuery) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function MeetingSearchBar({ query, onChange }: MeetingSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="px-4 mt-3 mb-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query.text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Search meetings…"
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
  );
}
