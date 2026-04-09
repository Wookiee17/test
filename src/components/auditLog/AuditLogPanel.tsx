import { useEffect, useRef, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useAuditLog, type AuditLogEntry, type AuditLogFilters } from './hooks/useAuditLog';
import { useAuditLogUsers, type AuditLogUser } from './hooks/useAuditLogUsers';

interface AuditLogPanelProps {
  open: boolean;
  onClose: () => void;
}

const ENTITY_TYPES = ['Contact', 'Company', 'Deal', 'Meeting', 'Content Manager'];
const ACTIONS = ['Create', 'Update', 'Delete', 'Upload'];
const BRAND = '#444791';

function formatTimestamp(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function AuditLogItem({ entry }: { entry: AuditLogEntry }) {
  return (
    <div className="px-4 py-3 border-b border-teams-divider hover:bg-teams-hover transition-colors">
      <div className="flex items-center gap-2 mb-1">
        <span
          className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium text-white shrink-0"
          style={{ backgroundColor: BRAND }}
        >
          {entry.featureName || entry.entityType}
        </span>
        <span className="text-xs font-semibold text-teams-foreground">{entry.action}</span>
      </div>
      <p className="text-xs text-teams-foreground mb-1.5 leading-snug">{entry.logText}</p>
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] text-muted-foreground font-medium">{entry.userName}</span>
        <span className="text-[11px] text-muted-foreground">·</span>
        <span className="text-[11px] text-muted-foreground">{formatTimestamp(entry.createdDate)}</span>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-white"
      style={{ backgroundColor: BRAND }}
    >
      {label}
      <button onClick={onRemove} className="hover:opacity-70 flex items-center">
        <X className="w-2.5 h-2.5" />
      </button>
    </span>
  );
}

function UserSearchDropdown({
  users,
  value,
  onChange,
}: {
  users: AuditLogUser[];
  value: string | undefined;
  onChange: (id: string) => void;
}) {
  const [userSearch, setUserSearch] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedUser = users.find((u) => u.id === value);

  const filtered = useMemo(() => {
    const q = userSearch.toLowerCase();
    return q
      ? users.filter((u) => `${u.firstName} ${u.lastName}`.toLowerCase().includes(q))
      : users;
  }, [users, userSearch]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref}>
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
        User
      </p>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs bg-teams-hover border rounded-md text-teams-foreground focus:outline-none text-left"
          style={value ? { borderColor: BRAND } : { borderColor: 'var(--teams-divider)' }}
        >
          <span className={selectedUser ? 'text-teams-foreground' : 'text-muted-foreground'}>
            {selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : 'All users'}
          </span>
          <svg className="w-3 h-3 text-muted-foreground shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full bg-teams border border-teams-divider rounded-md shadow-lg overflow-hidden">
            {/* Search input */}
            <div className="p-1.5 border-b border-teams-divider">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-6 pr-2 py-1 text-xs bg-teams-hover border border-teams-divider rounded text-teams-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
            {/* Options */}
            <div className="max-h-40 overflow-y-auto">
              <button
                type="button"
                onClick={() => { onChange(''); setUserSearch(''); setOpen(false); }}
                className="w-full text-left px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-teams-hover transition-colors"
              >
                All users
              </button>
              {filtered.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => { onChange(u.id); setUserSearch(''); setOpen(false); }}
                  className="w-full text-left px-2.5 py-1.5 text-xs text-teams-foreground hover:bg-teams-hover transition-colors"
                  style={u.id === value ? { color: BRAND, fontWeight: 600 } : undefined}
                >
                  {u.firstName} {u.lastName}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="px-2.5 py-2 text-xs text-muted-foreground">No users found</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AuditLogPanel({ open, onClose }: AuditLogPanelProps) {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<AuditLogFilters>({});
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Debounce search input — wait 400 ms before sending to server
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const {
    allEntries,
    totalCount,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useAuditLog(open, filters);

  const { data: users = [] } = useAuditLogUsers(open);

  // Client-side search across entityType, action, featureName, logText
  const filteredEntries = debouncedSearch.trim()
    ? allEntries.filter((e) => {
        const q = debouncedSearch.toLowerCase();
        return (
          e.entityType?.toLowerCase().includes(q) ||
          e.action?.toLowerCase().includes(q) ||
          e.featureName?.toLowerCase().includes(q) ||
          e.logText?.toLowerCase().includes(q)
        );
      })
    : allEntries;

  // Infinite scroll sentinel
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Close on route change
  useEffect(() => {
    if (open) onClose();
  }, [location.pathname]);

  const setFilter = (key: keyof AuditLogFilters, value: string | undefined) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const toggleFilter = (key: keyof AuditLogFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));

  const clearAllFilters = () => setFilters({});

  const activeFilters = (
    Object.entries(filters) as [keyof AuditLogFilters, string | undefined][]
  ).filter(([, v]) => v !== undefined && v !== '');

  const hasActiveFilters = activeFilters.length > 0;

  const getFilterLabel = (key: string, value: string) => {
    if (key === 'userId') {
      const u = users.find((u) => u.id === value);
      return u ? `${u.firstName} ${u.lastName}` : value;
    }
    if (key === 'startDate') return `From: ${value}`;
    if (key === 'endDate') return `To: ${value}`;
    return value;
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      {/* [&>button]:hidden hides the default SheetContent close button */}
      <SheetContent
        side="right"
        className="w-[400px] sm:w-[440px] p-0 flex flex-col bg-teams border-teams-divider [&>button]:hidden"
      >
        {/* Header */}
        <SheetHeader className="px-4 py-3 border-b border-teams-divider bg-teams-header shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-sm font-semibold text-teams-foreground">
              Audit Log
            </SheetTitle>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-teams-hover text-muted-foreground hover:text-teams-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </SheetHeader>

        {/* Search + Filter bar */}
        <div className="px-3 py-2.5 border-b border-teams-divider bg-teams shrink-0 space-y-2">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search audit log..."
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-teams-hover border border-teams-divider rounded-md text-teams-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#444791]"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-teams-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters((f) => !f)}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors shrink-0"
              style={
                showFilters || hasActiveFilters
                  ? { backgroundColor: BRAND, borderColor: BRAND, color: 'white' }
                  : { borderColor: 'var(--teams-divider)', color: 'var(--muted-foreground)' }
              }
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {hasActiveFilters && (
                <span
                  className="w-4 h-4 text-[10px] font-bold flex items-center justify-center rounded-full"
                  style={{ backgroundColor: 'white', color: BRAND }}
                >
                  {activeFilters.length}
                </span>
              )}
            </button>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex items-start gap-1.5 flex-wrap">
              <span className="text-[10px] text-muted-foreground mt-0.5 shrink-0">
                Filtered by:
              </span>
              {activeFilters.map(([key, value]) => (
                <FilterChip
                  key={key}
                  label={getFilterLabel(key, value as string)}
                  onRemove={() => setFilter(key, undefined)}
                />
              ))}
              <button
                onClick={clearAllFilters}
                className="text-[10px] text-muted-foreground hover:text-teams-foreground underline ml-auto shrink-0 mt-0.5"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="px-3 py-3 border-b border-teams-divider bg-teams-header shrink-0 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                  Entity Type
                </p>
                <select
                  value={filters.entityType ?? ''}
                  onChange={(e) => setFilter('entityType', e.target.value || undefined)}
                  className="w-full px-2.5 py-1.5 text-xs bg-teams-hover border border-teams-divider rounded-md text-teams-foreground focus:outline-none"
                  style={filters.entityType ? { borderColor: BRAND } : undefined}
                >
                  <option value="">All types</option>
                  {ENTITY_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                  Action
                </p>
                <select
                  value={filters.action ?? ''}
                  onChange={(e) => setFilter('action', e.target.value || undefined)}
                  className="w-full px-2.5 py-1.5 text-xs bg-teams-hover border border-teams-divider rounded-md text-teams-foreground focus:outline-none"
                  style={filters.action ? { borderColor: BRAND } : undefined}
                >
                  <option value="">All actions</option>
                  {ACTIONS.map((action) => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>
            </div>

            {users.length > 0 && (
              <UserSearchDropdown
                users={users}
                value={filters.userId}
                onChange={(id) => setFilter('userId', id || undefined)}
              />
            )}

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                Date Range
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-muted-foreground block mb-1">From</label>
                  <input
                    type="date"
                    value={filters.startDate ?? ''}
                    onChange={(e) => setFilter('startDate', e.target.value || undefined)}
                    className="w-full px-2 py-1 text-xs bg-teams-hover border border-teams-divider rounded-md text-teams-foreground focus:outline-none"
                    style={filters.startDate ? { borderColor: BRAND } : undefined}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground block mb-1">To</label>
                  <input
                    type="date"
                    value={filters.endDate ?? ''}
                    onChange={(e) => setFilter('endDate', e.target.value || undefined)}
                    className="w-full px-2 py-1 text-xs bg-teams-hover border border-teams-divider rounded-md text-teams-foreground focus:outline-none"
                    style={filters.endDate ? { borderColor: BRAND } : undefined}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Entries list */}
        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex flex-col gap-3 p-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="h-4 w-20 bg-teams-hover rounded" />
                    <div className="h-3 w-12 bg-teams-hover rounded" />
                  </div>
                  <div className="h-3 bg-teams-hover rounded w-4/5 mb-1" />
                  <div className="h-2.5 bg-teams-hover rounded w-1/2" />
                </div>
              ))}
            </div>
          )}

          {isError && !isLoading && (
            <div className="flex items-center justify-center h-full px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load audit log. Please try again.
              </p>
            </div>
          )}

          {!isLoading && !isError && filteredEntries.length === 0 && (
            <div className="flex items-center justify-center h-full px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">No audit log entries found.</p>
            </div>
          )}

          {!isLoading && !isError && filteredEntries.length > 0 && (
            <>
              <div className="px-4 py-1.5 bg-teams-header border-b border-teams-divider">
                <span className="text-[11px] text-muted-foreground">
                  {debouncedSearch.trim()
                    ? `${filteredEntries.length} result${filteredEntries.length !== 1 ? 's' : ''} found`
                    : `${totalCount} entr${totalCount !== 1 ? 'ies' : 'y'}`}
                </span>
              </div>

              {filteredEntries.map((entry) => (
                <AuditLogItem key={entry.id} entry={entry} />
              ))}

              {/* Infinite scroll sentinel */}
              <div ref={sentinelRef} className="py-4 flex items-center justify-center">
                {isFetchingNextPage && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div
                      className="w-3 h-3 border-2 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: BRAND, borderTopColor: 'transparent' }}
                    />
                    Loading more...
                  </div>
                )}
                {!hasNextPage && allEntries.length > 0 && (
                  <span className="text-[11px] text-muted-foreground">All entries loaded</span>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
