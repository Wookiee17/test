import type { UnhandledEvent } from "@/types"

const CSV_HEADERS = [
  "id",
  "call_id",
  "event_type",
  "category_name",
  "dialogue",
  "handled",
  "created_at",
  "updated_at",
]

/**
 * SAL-130: Escapes a CSV cell value.
 * Wraps in double-quotes if the value contains commas, double-quotes, or newlines.
 */
function escapeCSVCell(value: string | boolean): string {
  const str = String(value)
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * SAL-130: Converts an array of UnhandledEvent objects to a CSV string.
 *
 * Columns: id, call_id, event_type, category_name, dialogue, handled,
 *          created_at, updated_at
 */
export function generateEventsCSV(events: UnhandledEvent[]): string {
  const header = CSV_HEADERS.join(",")

  const rows = events.map((e) =>
    [
      escapeCSVCell(e.id),
      escapeCSVCell(e.call_id),
      escapeCSVCell(e.event_type),
      escapeCSVCell(e.category_name),
      escapeCSVCell(e.dialogue),
      escapeCSVCell(e.handled),
      escapeCSVCell(e.created_at),
      escapeCSVCell(e.updated_at),
    ].join(",")
  )

  return [header, ...rows].join("\n")
}

/**
 * SAL-130: Triggers a browser download of a CSV string.
 *
 * Creates a temporary <a> element with a data URI, clicks it, then removes it.
 */
export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.display = "none"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
