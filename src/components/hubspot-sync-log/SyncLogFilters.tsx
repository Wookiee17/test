import { SyncLogFilters, SyncObjectType, SyncStatus } from "@/types"
import { trackEvent } from "@/utils/tracking"

type SyncLogFiltersProps = {
  filters: SyncLogFilters
  onChange: (updated: SyncLogFilters) => void
}

const OBJECT_TYPES: { value: SyncObjectType; label: string }[] = [
  { value: "all",        label: "All Types" },
  { value: "contacts",   label: "Contacts" },
  { value: "companies",  label: "Companies" },
  { value: "deals",      label: "Deals" },
  { value: "activities", label: "Activities" },
]

// ⚠️ C1: "Failed / Partial" combined option mapped to ?status=failed — confirm with backend
const STATUSES: { value: "all" | SyncStatus; label: string }[] = [
  { value: "all",     label: "All Statuses" },
  { value: "success", label: "Success" },
  { value: "partial", label: "Failed / Partial" },
  { value: "pending", label: "Pending" },
]

export default function SyncLogFilters({ filters, onChange }: SyncLogFiltersProps) {
  const update = (field: keyof SyncLogFilters, value: string) => {
    const updated: SyncLogFilters = { ...filters, [field]: value, page: 1 }
    onChange(updated)
    trackEvent({
      page: "hubspot-sync-log",
      element: "SyncLogFilter",
      pageAction: "applied",
      filterType: field,
      filterValue: value,
    })
  }

  const clearAll = () => {
    onChange({ objectType: "all", status: "all", dateFrom: undefined, dateTo: undefined, page: 1, pageSize: filters.pageSize })
  }

  const hasActiveFilters =
    filters.objectType !== "all" ||
    filters.status !== "all" ||
    !!filters.dateFrom ||
    !!filters.dateTo

  return (
    <div className="flex flex-wrap items-end gap-2 pb-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="sl-object-type" className="text-xs text-muted-foreground">Type</label>
        <select
          id="sl-object-type"
          value={filters.objectType}
          onChange={(e) => update("objectType", e.target.value)}
          className="h-8 rounded-md border border-teams-border bg-teams text-sm px-2 focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {OBJECT_TYPES.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="sl-status" className="text-xs text-muted-foreground">Status</label>
        <select
          id="sl-status"
          value={filters.status}
          onChange={(e) => update("status", e.target.value)}
          className="h-8 rounded-md border border-teams-border bg-teams text-sm px-2 focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="sl-date-from" className="text-xs text-muted-foreground">From</label>
        <input
          id="sl-date-from"
          type="date"
          value={filters.dateFrom ?? ""}
          onChange={(e) => update("dateFrom", e.target.value)}
          className="h-8 rounded-md border border-teams-border bg-teams text-sm px-2 focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="sl-date-to" className="text-xs text-muted-foreground">To</label>
        <input
          id="sl-date-to"
          type="date"
          value={filters.dateTo ?? ""}
          onChange={(e) => update("dateTo", e.target.value)}
          className="h-8 rounded-md border border-teams-border bg-teams text-sm px-2 focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className="h-8 px-3 text-xs rounded-md border border-teams-border hover:bg-teams-hover teams-transition"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
