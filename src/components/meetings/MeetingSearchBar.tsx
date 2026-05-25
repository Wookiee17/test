import { useRef } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MeetingSearchQuery, MeetingSearchType, MeetingSearchFilter } from "@/types";

// ─── Props ────────────────────────────────────────────────────────────────────
interface MeetingSearchBarProps {
  query: MeetingSearchQuery;
  onChange: (query: MeetingSearchQuery) => void;
}

// ─── Type selector options ────────────────────────────────────────────────────
const TYPE_OPTIONS: { value: MeetingSearchType; label: string }[] = [
  { value: "keyword", label: "Keyword" },
  { value: "contact_name", label: "Contact Name" },
  { value: "account_name", label: "Account Name" },
];

// ─── Filter options ───────────────────────────────────────────────────────────
const FILTER_OPTIONS: { value: MeetingSearchFilter; label: string }[] = [
  { value: "all", label: "All Meetings" },
  { value: "past", label: "Past Meetings" },
  { value: "upcoming", label: "Upcoming Meetings" },
];

// ─── Component ────────────────────────────────────────────────────────────────
export function MeetingSearchBar({ query, onChange }: MeetingSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleTypeChange = (value: string) => {
    onChange({ ...query, type: value as MeetingSearchType, page: 1 });
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...query, text: e.target.value, page: 1 });
  };

  const handleClear = () => {
    onChange({ ...query, text: "", page: 1 });
    inputRef.current?.focus();
  };

  const handleFilterChange = (value: string) => {
    onChange({ ...query, filter: value as MeetingSearchFilter, page: 1 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      handleClear();
    }
    // Enter: no-op here — debounce handles the search automatically
  };

  return (
    <div className="flex flex-wrap gap-2 p-4 border-b border-border bg-background">
      {/* Row 1: Type selector + text input */}
      <div className="flex flex-1 min-w-0 gap-2">
        {/* Type selector */}
        <Select value={query.type} onValueChange={handleTypeChange}>
          <SelectTrigger
            className="w-[140px] shrink-0 text-sm"
            aria-label="Search type"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Text input with search icon + clear button */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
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
            className="pl-8 pr-8 text-sm"
            aria-label="Search meetings"
          />
          {query.text.length > 0 && (
            <button
              onClick={handleClear}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Row 2 on mobile / inline on sm+: Status filter */}
      <Select value={query.filter} onValueChange={handleFilterChange}>
        <SelectTrigger
          className="w-full sm:w-[160px] shrink-0 text-sm"
          aria-label="Filter by meeting status"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FILTER_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
