import { useState, useEffect, useMemo } from "react"
import {
  Link2, X, Plus, ChevronDown, Mail, CalendarIcon, CalendarDays, FileText, StickyNote,
  Hash, Globe, MessageCircle, PhoneCall, ArrowDown, Send, Loader2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/use-toast"
import { cn, API_BASE_URL, GetAssociableActivities, AssociateDealActivities, DisassociateDealActivities } from "@/lib/utils"
import { PastActivitiesContact } from "@/types"

// ─── Types ────────────────────────────────────────────────────────────────────

type EventType = "email" | "meeting" | "event" | "transcript" | "note" | "slack" | "linkedin" | "twitter" | "calllog"
type EventDir = "in" | "out"

interface AssocEvent {
  id: string
  type: EventType
  dir: EventDir
  contacts: string[]
  title: string
  preview: string
  date: string
  meta: string
  assocSource: string
  assocSourceId: string
}

// ─── Raw API shape (same as usePastActivities RawTimelineItem) ─────────────────

interface RawActivityItem {
  id?: string
  sourceId?: string
  source?: string | number
  type?: number
  timestamp?: string | number
  title?: string
  subject?: string
  preview?: string
  direction?: string
  fromName?: string
  from?: string | { name?: string; address?: string }
  providerId?: string | null
  authoredByUserId?: string | null
  crmRedirectUrl?: string | null
  link?: string
  contactIds?: string[]
  attendees?: string[]
}

// ─── Raw shape for GET associable-activities ───────────────────────────────────
// id is a compound key: "Provider:actualSourceId" or "Event:uuid"
// source and type are numeric enums (same scheme as RawActivityItem)

interface RawAssociableItem {
  id?: string
  source?: number
  sourceId?: string
  type?: number
  isAssociated?: boolean
  contactIds?: string[]
  attendees?: Array<{ name?: string; email?: string; isUser?: boolean; contactId?: string }>
  timestamp?: string
  title?: string
  subject?: string
  preview?: string
  direction?: string | null
  from?: string | null
}

const SOURCE_NUM_TO_STR: Record<number, string> = { 0: "Provider", 1: "CRM", 2: "DM", 3: "Event", 4: "ContactActivity" }
function normalizeSource(source?: string | number): string {
  if (typeof source === "number") return SOURCE_NUM_TO_STR[source] ?? "ContactActivity"
  if (source !== undefined && source !== "") {
    const n = Number(source)
    if (!isNaN(n) && n in SOURCE_NUM_TO_STR) return SOURCE_NUM_TO_STR[n]
    return source
  }
  return "ContactActivity"
}

function mapAssociableItem(item: RawAssociableItem, idx: number): AssocEvent {
  const compoundId = item.id || `item-${idx}`
  // Extract the source-type prefix from the compound id ("Event", "Provider", etc.)
  const colonIdx = compoundId.indexOf(":")
  const sourcePrefix = colonIdx > 0 ? compoundId.slice(0, colonIdx) : ""
  const actualId = item.sourceId || (colonIdx > 0 ? compoundId.slice(colonIdx + 1) : compoundId)

  const ts = item.timestamp ? new Date(item.timestamp).getTime() : Date.now()
  // Reuse existing numeric-type mapper; pass sourcePrefix as the source string
  const evType = toEventType(item.type, sourcePrefix)
  const evDir = toEventDir(item.type, item.direction || undefined)

  // Prefer explicit contactIds; fall back to attendee contactId fields
  const contacts: string[] = item.contactIds?.length
    ? item.contactIds
    : (item.attendees || []).map(a => a.contactId).filter((id): id is string => Boolean(id))

  return {
    id: compoundId,
    type: evType,
    dir: evDir,
    contacts,
    title: item.title || item.subject || "(no subject)",
    preview: item.preview || "",
    date: new Date(ts).toISOString(),
    meta: item.from || "",
    assocSource: sourcePrefix || normalizeSource(item.source),
    assocSourceId: actualId,
  }
}

// ─── Event type config ─────────────────────────────────────────────────────────

type EventTypeConfig = {
  label: string
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  tint: string
  bg: string
}

const EVENT_TYPE_CONFIG: Record<EventType, EventTypeConfig> = {
  email:      { label: "Email",           Icon: Mail,          tint: "#0f6cbd", bg: "#ebf3fc" },
  meeting:    { label: "Meeting",         Icon: CalendarIcon,  tint: "#0e7c41", bg: "#e7f5ec" },
  event:      { label: "Event",           Icon: CalendarDays,  tint: "#7c3aed", bg: "#f5f3ff" },
  transcript: { label: "Call transcript", Icon: FileText,      tint: "#005c6e", bg: "#e7f7fb" },
  note:       { label: "Note",            Icon: StickyNote,    tint: "#bc4b09", bg: "#fdf6e4" },
  slack:      { label: "Slack DM",        Icon: Hash,          tint: "#6b3f8a", bg: "#f1ecf7" },
  linkedin:   { label: "LinkedIn DM",     Icon: Globe,         tint: "#0a66c2", bg: "#e9f1fb" },
  twitter:    { label: "X DM",            Icon: MessageCircle, tint: "#1a1a1a", bg: "#f0f0f0" },
  calllog:    { label: "Call log",        Icon: PhoneCall,     tint: "#107c41", bg: "#e7f5ec" },
}

const EVENT_TYPE_ORDER: EventType[] = [
  "email", "meeting", "event", "transcript", "note", "slack", "linkedin", "twitter", "calllog",
]

// ─── Mappers ──────────────────────────────────────────────────────────────────

// typeEnum: 0=EmailSent, 1=EmailReceived, 2=Dm, 3=Call, 4=Meeting, 5=Task, 6=Note, 7=VoiceNote, 8=VideoNote
// source string: "Meeting" = SalesLife meeting, "Event" = calendar event
function toEventType(typeEnum?: number, sourceStr?: string): EventType {
  const src = (sourceStr || "").toLowerCase()
  if (src === "event") return "event"
  if (src === "meeting" || typeEnum === 4) return "meeting"
  if (typeEnum === 3) return "calllog"
  if (typeEnum === 6 || typeEnum === 5) return "note"
  if (typeEnum === 2 || typeEnum === 7 || typeEnum === 8) return "slack"
  return "email"
}

function toEventDir(typeEnum?: number, direction?: string): EventDir {
  if (typeEnum === 0) return "out"
  const dir = (direction || "").toLowerCase()
  if (dir === "sent" || dir === "outbound") return "out"
  return "in"
}

function toAssocSource(typeEnum?: number, providerId?: string | null): { source: string; sourceId: string; id: string } {
  const rawId = providerId || ""
  if (typeEnum === 0 || typeEnum === 1) return { source: "Provider", sourceId: rawId, id: rawId }
  if (typeEnum === 4) return { source: "Event",   sourceId: rawId, id: rawId }
  if (typeEnum === 2 || typeEnum === 7 || typeEnum === 8) return { source: "DM", sourceId: rawId, id: rawId }
  if (typeEnum === 5 || typeEnum === 6) return { source: "CRM",   sourceId: rawId, id: rawId }
  return { source: "ContactActivity", sourceId: rawId, id: rawId }
}

function fromName(item: RawActivityItem): string {
  if (typeof item.from === "string") return item.from
  if (item.from) return (item.from as { name?: string; address?: string }).name || (item.from as { name?: string; address?: string }).address || ""
  return item.fromName || ""
}

function mapRawToAssocEvent(item: RawActivityItem, idx: number): AssocEvent {
  const ts = typeof item.timestamp === "number" ? item.timestamp : item.timestamp ? new Date(item.timestamp).getTime() : Date.now()
  const rawId = item.sourceId || item.id || `item-${idx}`
  const pid = item.providerId || null
  const { sourceId } = toAssocSource(item.type, pid || rawId)

  return {
    id: rawId,
    type: toEventType(item.type, item.source),
    dir: toEventDir(item.type, item.direction),
    contacts: item.contactIds || item.attendees || [],
    title: item.title || item.subject || "(no subject)",
    preview: item.preview || "",
    date: new Date(ts).toISOString(),
    meta: fromName(item),
    assocSource: normalizeSource(item.source),
    assocSourceId: sourceId || rawId,
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
function parseDate(s: string) { return new Date(s) }
function fmtDate(s: string) { const d = parseDate(s); return `${MONTHS[d.getMonth()]} ${d.getDate()}` }
function fmtTime(s: string) {
  const d = parseDate(s); let h = d.getHours(); const m = d.getMinutes()
  const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12
  return `${h}:${String(m).padStart(2, "0")} ${ap}`
}
function fmtDateFull(d: Date) { return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` }
function spanBetween(a: Date, b: Date) {
  const days = Math.round((b.getTime() - a.getTime()) / 86400000)
  if (days < 31) return `${days} days`
  const mo = Math.round(days / 30)
  return mo === 1 ? "1 month" : `${mo} months`
}

function stripHtml(html: string): string {
  if (!html || !html.includes("<")) return html
  return html.replace(/<[^>]*>/g, " ").replace(/&[^;]+;/g, " ").replace(/\s+/g, " ").trim()
}

function AttendeeStack({ ids, contactMap }: { ids: string[]; contactMap: Map<string, PastActivitiesContact> }) {
  const [open, setOpen] = useState(false)
  if (!ids.length) return null
  const show = ids.slice(0, 5)
  const extra = ids.length - 5
  return (
    <div className="relative flex items-center" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {show.map((id, i) => {
        const c = contactMap.get(id)
        const name = c?.name || `Attendee ${i + 1}`
        const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || String.fromCharCode(65 + (i % 26))
        return c?.profile_pic ? (
          <img key={id} src={c.profile_pic} alt={name} className="w-5 h-5 rounded-full object-cover ring-2 ring-background shrink-0" style={{ marginLeft: i === 0 ? 0 : -6, zIndex: show.length - i }} />
        ) : (
          <div key={id} className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-semibold ring-2 ring-background bg-[#444791]/15 text-[#444791]" style={{ marginLeft: i === 0 ? 0 : -6, zIndex: show.length - i }}>
            {initials}
          </div>
        )
      })}
      {extra > 0 && <span className="text-[10px] text-muted-foreground font-medium ml-1.5">+{extra}</span>}
      {open && (
        <div className="absolute bottom-full left-0 mb-1.5 z-50 bg-popover border border-border rounded-lg shadow-lg py-2 px-3 space-y-2 min-w-[220px] pointer-events-none">
          <div className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground pb-1.5 border-b border-border">
            Attendees · {ids.length}
          </div>
          {ids.map((id, i) => {
            const c = contactMap.get(id)
            const name = c?.name || `Attendee ${i + 1}`
            const email = c?.email || ""
            const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || String.fromCharCode(65 + (i % 26))
            return (
              <div key={id} className="flex items-center gap-2">
                {c?.profile_pic ? (
                  <img src={c.profile_pic} alt={name} className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-border" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#444791]/15 text-[#444791] flex items-center justify-center text-[10px] font-bold shrink-0">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-foreground font-medium leading-tight truncate">{name}</div>
                  {email && <div className="text-[10px] text-muted-foreground truncate">{email}</div>}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── EventGlyph ───────────────────────────────────────────────────────────────

function EventGlyph({ type, size = 34 }: { type: EventType; size?: number }) {
  const cfg = EVENT_TYPE_CONFIG[type]
  const IconComp = cfg.Icon
  return (
    <div className="inline-flex items-center justify-center rounded-lg shrink-0" style={{ width: size, height: size, background: cfg.bg }}>
      <IconComp style={{ color: cfg.tint, width: Math.round(size * 0.48), height: Math.round(size * 0.48) }} />
    </div>
  )
}

// ─── EventRow ─────────────────────────────────────────────────────────────────

function EventRow({ ev, selected, onToggle, contactMap }: { ev: AssocEvent; selected: boolean; onToggle: (id: string) => void; contactMap: Map<string, PastActivitiesContact> }) {
  const cfg = EVENT_TYPE_CONFIG[ev.type]
  return (
    <div
      onClick={() => onToggle(ev.id)}
      className={cn(
        "flex gap-3 p-3 rounded-lg cursor-pointer items-start transition-colors",
        selected ? "bg-[#444791]/5 ring-1 ring-[#444791]/20" : "hover:bg-muted/50"
      )}
    >
      <div className="pt-0.5 shrink-0" onClick={e => e.stopPropagation()}>
        <Checkbox checked={selected} onCheckedChange={() => onToggle(ev.id)} />
      </div>
      <EventGlyph type={ev.type} size={36} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground truncate">{ev.title}</span>
          <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap" style={{ background: cfg.bg, color: cfg.tint }}>{cfg.label}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full shrink-0">
            {ev.dir === "in" ? <ArrowDown className="w-2.5 h-2.5" /> : <Send className="w-2.5 h-2.5" />}
            {ev.dir === "in" ? "In" : "Out"}
          </span>
        </div>
        {ev.preview && <p className="text-[13px] text-muted-foreground mt-1 line-clamp-2 leading-snug">{stripHtml(ev.preview)}</p>}
        {ev.contacts.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap mt-1.5">
            {ev.contacts.slice(0, 4).map(id => {
              const c = contactMap.get(id)
              return c ? (
                <span key={id} className="inline-flex items-center text-[11px] font-medium text-[#444791] bg-[#444791]/10 px-1.5 py-0.5 rounded-full">
                  {c.name}
                </span>
              ) : null
            })}
            {ev.contacts.length > 4 && (
              <span className="text-[10px] text-muted-foreground">+{ev.contacts.length - 4} more</span>
            )}
          </div>
        )}
        {ev.meta && <div className="text-[11px] text-muted-foreground mt-1">{ev.meta}</div>}
      </div>
      <div className="text-right shrink-0 pt-0.5">
        <div className="text-xs font-semibold text-foreground">{fmtDate(ev.date)}</div>
        <div className="text-[11px] text-muted-foreground mt-0.5">{fmtTime(ev.date)}</div>
      </div>
    </div>
  )
}

// ─── CollapseGroup ─────────────────────────────────────────────────────────────

function CollapseGroup({ type, events, selectedIds, onToggle, onToggleGroup, contactMap }: {
  type: EventType; events: AssocEvent[]; selectedIds: Set<string>
  onToggle: (id: string) => void; onToggleGroup: (ids: string[], sel: boolean) => void
  contactMap: Map<string, PastActivitiesContact>
}) {
  const [open, setOpen] = useState(true)
  const cfg = EVENT_TYPE_CONFIG[type]
  const selCount = events.filter(e => selectedIds.has(e.id)).length
  const allSel = selCount === events.length
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2.5 cursor-pointer bg-muted/30 select-none" onClick={() => setOpen(!open)}>
        <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform shrink-0", !open && "-rotate-90")} />
        <EventGlyph type={type} size={26} />
        <span className="text-sm font-semibold text-foreground">{cfg.label}</span>
        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full font-medium">{selCount}/{events.length}</span>
        <button className="ml-auto text-xs font-semibold text-[#444791] hover:underline" onClick={e => { e.stopPropagation(); onToggleGroup(events.map(ev => ev.id), !allSel) }}>
          {allSel ? "Clear" : "All"}
        </button>
      </div>
      {open && (
        <div className="p-1.5 space-y-0.5 border-t border-border">
          {events.map(ev => <EventRow key={ev.id} ev={ev} selected={selectedIds.has(ev.id)} onToggle={onToggle} contactMap={contactMap} />)}
        </div>
      )}
    </div>
  )
}

// ─── AssociationBar ────────────────────────────────────────────────────────────

function AssociationBar({ events, selectedIds }: { events: AssocEvent[]; selectedIds: Set<string> }) {
  const sel = events.filter(e => selectedIds.has(e.id)).map(e => parseDate(e.date)).sort((a, b) => a.getTime() - b.getTime())
  if (!sel.length) return null
  const first = sel[0], last = sel[sel.length - 1]
  const span = spanBetween(first, last)
  return (
    <div className="border border-[#444791]/30 bg-[#444791]/5 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#444791] flex items-center justify-center shrink-0">
          <Link2 className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-foreground">
            <span className="text-[#444791]">{sel.length}</span> {sel.length === 1 ? "activity" : "activities"} linked to this deal
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Relationship history from <strong className="text-foreground">{fmtDateFull(first)}</strong> to <strong className="text-foreground">{fmtDateFull(last)}</strong>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xl font-bold text-foreground leading-tight whitespace-nowrap">{span}</div>
          <div className="text-xs text-muted-foreground whitespace-nowrap">of relationship</div>
        </div>
      </div>
      {/* <div className="relative h-8 mt-3 mx-1">
        <div className="absolute top-[13px] left-0 right-0 h-0.5 bg-[#444791]/30 rounded-full" />
        {sel.map((d, i) => {
          const range = last.getTime() - first.getTime()
          const pct = range === 0 ? 50 : ((d.getTime() - first.getTime()) / range) * 100
          return <div key={i} className="absolute top-[9px] w-2 h-2 rounded-full bg-[#444791] border-2 border-background" style={{ left: `calc(${pct}% - 4px)` }} />
        })}
        <div className="absolute top-[24px] left-0 text-[10px] text-[#444791] font-semibold leading-none">{fmtDateFull(first)}</div>
        <div className="absolute top-[24px] right-0 text-[10px] text-[#444791] font-semibold leading-none">{fmtDateFull(last)}</div>
      </div> */}
    </div>
  )
}

// ─── AssociateActivityModal ────────────────────────────────────────────────────

interface AssociateActivityModalProps {
  open: boolean
  onClose: () => void
  dealId: string
  contacts?: PastActivitiesContact[]
  onSaved?: () => void
}

export function AssociateActivityModal({ open, onClose, dealId, contacts = [], onSaved }: AssociateActivityModalProps) {
  const [events, setEvents] = useState<AssocEvent[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [originalAssociated, setOriginalAssociated] = useState<Set<string>>(new Set())

  // Contact lookup map for attendee display
  const contactMap = useMemo(() => {
    const m = new Map<string, PastActivitiesContact>()
    contacts.forEach(c => m.set(c.id, c))
    return m
  }, [contacts])

  // Filter state
  const [filterTypes, setFilterTypes] = useState<Set<EventType>>(new Set())
  const [filterFrom, setFilterFrom] = useState("")

  // Fetch activities on open
  useEffect(() => {
    if (!open || !dealId) return
    const controller = new AbortController()
    setIsLoading(true)
    setEvents([])
    setSelectedIds(new Set())
    setOriginalAssociated(new Set())
    setFilterTypes(new Set())
    setFilterFrom("")

    const authToken = localStorage.getItem("authToken") || ""
    fetch(`${API_BASE_URL}/${GetAssociableActivities}/deals/${dealId}/associable-activities`, {
      headers: { authToken },
      signal: controller.signal,
    })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => {
        const raw: RawAssociableItem[] = data.items || []
        const mapped = raw.map((item, idx) => mapAssociableItem(item, idx))
        // Use compound id (matches mapped event id) as the key
        const associated = new Set(
          raw.map((item, idx) => item.isAssociated ? (item.id || `item-${idx}`) : null)
            .filter((id): id is string => id !== null)
        )
        setEvents(mapped)
        setSelectedIds(new Set(associated))
        setOriginalAssociated(new Set(associated))
      })
      .catch(err => { if (err?.name !== "AbortError") setEvents([]) })
      .finally(() => setIsLoading(false))

    return () => controller.abort()
  }, [open, dealId])


  const toggleTypeFilter = (type: EventType) => {
    setFilterTypes(prev => { const s = new Set(prev); s.has(type) ? s.delete(type) : s.add(type); return s })
  }

  // Re-compute selection when filters change. Guard: if no filters are active,
  // do nothing so the isAssociated selection from the fetch is preserved.
  useEffect(() => {
    if (events.length === 0) return
    if (filterTypes.size === 0 && !filterFrom) return
    setSelectedIds(new Set(
      events.filter(e => {
        if (filterTypes.size > 0 && !filterTypes.has(e.type)) return false
        if (filterFrom && new Date(e.date) < new Date(filterFrom + "T00:00:00")) return false
        return true
      }).map(e => e.id)
    ))
  }, [filterTypes, filterFrom, events])

  const toggleEvent = (id: string) => {
    setSelectedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }
  const toggleGroup = (ids: string[], selectAll: boolean) => {
    setSelectedIds(prev => { const s = new Set(prev); selectAll ? ids.forEach(id => s.add(id)) : ids.forEach(id => s.delete(id)); return s })
  }
  const toggleAll = () => {
    setSelectedIds(allSel ? new Set() : new Set(events.map(e => e.id)))
  }

  // Always show all events; filter chips only affect checkbox state (selection), not visibility
  const groupedEvents = useMemo(
    () => EVENT_TYPE_ORDER.map(type => ({ type, events: events.filter(e => e.type === type) })).filter(g => g.events.length > 0),
    [events]
  )

  const handleAssociate = async () => {
    setIsSaving(true)
    try {
      const authToken = localStorage.getItem("authToken") || ""
      const toAssociate = events.filter(e => selectedIds.has(e.id) && !originalAssociated.has(e.id))
      const toDisassociate = events.filter(e => !selectedIds.has(e.id) && originalAssociated.has(e.id))

      const calls: Promise<void>[] = []
      if (toAssociate.length) {
        calls.push(
          fetch(`${API_BASE_URL}/${AssociateDealActivities}/deals/${dealId}/activities/associate`, {
            method: "POST",
            headers: { authToken, "Content-Type": "application/json" },
            body: JSON.stringify({ activities: toAssociate.map(e => ({ source: e.assocSource, sourceId: e.assocSourceId })) }),
          }).then(r => { if (!r.ok) throw new Error(`${r.status}`) })
        )
      }
      if (toDisassociate.length) {
        calls.push(
          fetch(`${API_BASE_URL}/${DisassociateDealActivities}/deals/${dealId}/activities/disassociate`, {
            method: "POST",
            headers: { authToken, "Content-Type": "application/json" },
            body: JSON.stringify({ activities: toDisassociate.map(e => ({ source: e.assocSource, sourceId: e.assocSourceId })) }),
          }).then(r => { if (!r.ok) throw new Error(`${r.status}`) })
        )
      }

      await Promise.all(calls)
      const changes = toAssociate.length + toDisassociate.length
      toast({ title: "Activities updated", description: `${changes} ${changes === 1 ? "change" : "changes"} saved.` })
      onSaved?.()
      onClose()
    } catch {
      toast({ title: "Failed to update activities", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const selCount = selectedIds.size
  const allSel = events.length > 0 && events.every(e => selectedIds.has(e.id))
  const toAssociateCount = events.filter(e => selectedIds.has(e.id) && !originalAssociated.has(e.id)).length
  const toDisassociateCount = events.filter(e => !selectedIds.has(e.id) && originalAssociated.has(e.id)).length
  const hasChanges = toAssociateCount > 0 || toDisassociateCount > 0

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-[80vw] w-[80vw] h-[80vh] p-0 flex flex-col overflow-hidden [&>button:last-child]:hidden">
        <DialogHeader className="px-6 pt-4 pb-3 border-b shrink-0">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
              <Link2 className="w-4 h-4 text-[#444791] shrink-0" />
              Associate activity
            </DialogTitle>
            <DialogClose className="flex items-center justify-center h-7 w-7 rounded-md opacity-70 hover:opacity-100 hover:bg-muted transition-opacity">
              <X className="h-4 w-4" />
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-8 w-48" />
              {[0,1,2].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm">
              No activities found for contacts on this deal.
            </div>
          ) : (
            <>
              <AssociationBar events={events} selectedIds={selectedIds} />

              {/* Filter bar */}
              <div className="border border-border rounded-xl p-3 bg-muted/20 space-y-2.5">
                {/* Type filter */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-8 shrink-0">Type</span>
                  {EVENT_TYPE_ORDER.filter(type => events.some(e => e.type === type)).map(type => {
                    const cfg = EVENT_TYPE_CONFIG[type]
                    const active = filterTypes.has(type)
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleTypeFilter(type)}
                        className={cn(
                          "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors",
                          active
                            ? "bg-[#444791]/10 border-[#444791]/40 text-[#444791] font-medium"
                            : "bg-muted/30 border-border text-muted-foreground opacity-50"
                        )}
                      >
                        {cfg.label}
                        {active ? <X className="w-3 h-3 opacity-60" /> : <Plus className="w-3 h-3" />}
                      </button>
                    )
                  })}
                  {filterTypes.size > 0 && (
                    <button type="button" onClick={() => setFilterTypes(new Set())} className="ml-auto text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                      Clear
                    </button>
                  )}
                </div>
                {/* Date range filter */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-8 shrink-0">Date</span>
                  <input
                    type="date"
                    value={filterFrom}
                    onChange={e => setFilterFrom(e.target.value)}
                    className="h-7 px-2 text-xs rounded-lg bg-card border border-border focus:outline-none focus:ring-2 focus:ring-[#444791]/40 focus:border-[#444791]"
                  />
                  <span className="text-[11px] text-muted-foreground">→</span>
                  <span className="text-[11px] font-semibold text-foreground">{fmtDateFull(new Date())}</span>
                  {filterFrom && (
                    <button type="button" onClick={() => setFilterFrom("")} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-foreground">Activity</span>
                  <span className="text-xs text-muted-foreground">
                    {`${selCount} of ${events.length} selected`}
                  </span>
                </div>
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={toggleAll}>
                  {allSel ? "Deselect all" : "Select all"}
                </Button>
              </div>
              <div className="space-y-2">
                {groupedEvents.length === 0
                  ? <div className="py-8 text-center text-sm text-muted-foreground">No activities match the current filters.</div>
                  : groupedEvents.map(({ type, events: evs }) => (
                      <CollapseGroup key={type} type={type} events={evs} selectedIds={selectedIds} onToggle={toggleEvent} onToggleGroup={toggleGroup} contactMap={contactMap} />
                    ))
                }
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t shrink-0 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {selCount > 0 ? `${selCount} ${selCount === 1 ? "activity" : "activities"} selected` : "Nothing selected"}
            {hasChanges && (
              <span className="ml-2 text-[#444791] font-medium">
                {toAssociateCount > 0 && `+${toAssociateCount}`}
                {toAssociateCount > 0 && toDisassociateCount > 0 && " "}
                {toDisassociateCount > 0 && `−${toDisassociateCount}`}
              </span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isSaving}>Cancel</Button>
            <Button
              size="sm"
              disabled={!hasChanges || isSaving}
              className="bg-[#444791] hover:bg-[#3a3f82] text-white"
              onClick={handleAssociate}
            >
              {isSaving ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Saving…</> : "Save changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
