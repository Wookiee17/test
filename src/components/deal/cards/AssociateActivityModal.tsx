import { useState, useMemo, useEffect } from "react"
import {
  Link2, X, ChevronDown, Mail, CalendarIcon, FileText, StickyNote,
  Hash, Globe, MessageCircle, PhoneCall, ArrowDown, Send,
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
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type EventType = "email" | "meeting" | "transcript" | "note" | "slack" | "linkedin" | "twitter" | "calllog"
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
}

interface MockContact {
  name: string
  initials: string
  color: string
  fg: string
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
  transcript: { label: "Call transcript", Icon: FileText,      tint: "#005c6e", bg: "#e7f7fb" },
  note:       { label: "Note",            Icon: StickyNote,    tint: "#bc4b09", bg: "#fdf6e4" },
  slack:      { label: "Slack DM",        Icon: Hash,          tint: "#6b3f8a", bg: "#f1ecf7" },
  linkedin:   { label: "LinkedIn DM",     Icon: Globe,         tint: "#0a66c2", bg: "#e9f1fb" },
  twitter:    { label: "X DM",            Icon: MessageCircle, tint: "#1a1a1a", bg: "#f0f0f0" },
  calllog:    { label: "Call log",        Icon: PhoneCall,     tint: "#107c41", bg: "#e7f5ec" },
}

const EVENT_TYPE_ORDER: EventType[] = [
  "email", "meeting", "transcript", "note", "slack", "linkedin", "twitter", "calllog",
]

// ─── Mock contacts ─────────────────────────────────────────────────────────────

const MOCK_CONTACTS: Record<string, MockContact> = {
  c1: { name: "Sarah Chen",   initials: "SC", color: "#cfeaf0", fg: "#005c6e" },
  c2: { name: "Marcus Webb",  initials: "MW", color: "#f7d9d9", fg: "#b4262a" },
  c3: { name: "Priya Nair",   initials: "PN", color: "#e2ddf5", fg: "#4b3f8a" },
  c4: { name: "Tom Alvarez",  initials: "TA", color: "#f7e2cf", fg: "#bc4b09" },
  c5: { name: "Jenna Park",   initials: "JP", color: "#d9efe1", fg: "#0e7c41" },
  c6: { name: "David Okafor", initials: "DO", color: "#dbe6f7", fg: "#005c9a" },
  c7: { name: "Lena Fischer", initials: "LF", color: "#f0dcec", fg: "#8a2d7a" },
  c9: { name: "Anita Rao",    initials: "AR", color: "#dde9ea", fg: "#3d6166" },
}

// ─── Mock events (24 from design bundle) ──────────────────────────────────────

const MOCK_EVENTS: AssocEvent[] = [
  { id: "e1",  type: "email",      dir: "out", contacts: ["c1"],                   title: "Intro — Saleslife for Brightwave Ops",    preview: "Hi Sarah, great connecting at the RoboSummit panel. As promised, here's a quick overview of how teams use Saleslife to…",                      date: "2026-03-04T09:12:00", meta: "Sent" },
  { id: "e2",  type: "linkedin",   dir: "in",  contacts: ["c1"],                   title: "LinkedIn message from Sarah Chen",         preview: "Thanks for the connect! The panel was great. Curious how the ops note-taking handles multi-site calls — we run 6 plants.",                  date: "2026-03-05T14:40:00", meta: "LinkedIn" },
  { id: "e3",  type: "meeting",    dir: "in",  contacts: ["c1", "c5"],             title: "Discovery call — Ops workflow",            preview: "Sarah and Jenna walked through current note-taking pain. 4 tools, nothing syncs to CRM. Strong fit signal.",                              date: "2026-03-11T10:00:00", meta: "38 min · 2 attendees" },
  { id: "e4",  type: "transcript", dir: "in",  contacts: ["c1", "c5"],             title: "Transcript — Discovery call",             preview: '"Honestly the biggest thing is we lose context between the call and the CRM update…" — full transcript captured.',                         date: "2026-03-11T10:00:00", meta: "6,200 words" },
  { id: "e5",  type: "note",       dir: "out", contacts: ["c1", "c5"],             title: "Note — Discovery recap",                  preview: "Pain: fragmented note-taking across 6 plants. Champion = Sarah. Need to loop in Eng (Marcus) + Finance (Priya).",                       date: "2026-03-11T11:05:00", meta: "Internal note" },
  { id: "e6",  type: "email",      dir: "out", contacts: ["c1", "c2"],             title: "Following up + looping in Marcus",         preview: "Sarah, adding Marcus on engineering. Marcus — happy to share our SOC 2 report and the SSO setup docs ahead of…",                        date: "2026-03-13T16:20:00", meta: "Sent" },
  { id: "e7",  type: "calllog",    dir: "out", contacts: ["c2"],                   title: "Outbound call — Marcus Webb",             preview: "Connected 9 min. Walked through SSO + data residency. Marcus wants a security review with David before pilot.",                         date: "2026-03-18T13:30:00", meta: "9 min · Outbound" },
  { id: "e8",  type: "slack",      dir: "in",  contacts: ["c2"],                   title: "Slack DM from Marcus Webb",               preview: 'Shared channel — "Can you drop the API rate limits doc? Eng wants to sanity-check the integration load."',                              date: "2026-03-19T09:48:00", meta: "Slack Connect" },
  { id: "e9",  type: "meeting",    dir: "in",  contacts: ["c2", "c6"],             title: "Security review",                         preview: "Marcus + David (IT Security). Covered SOC 2, SSO, data retention. David flagged the renewal overlap.",                                  date: "2026-03-25T15:00:00", meta: "45 min · 2 attendees" },
  { id: "e10", type: "transcript", dir: "in",  contacts: ["c2", "c6"],             title: "Transcript — Security review",            preview: '"If the data stays in our region and SSO is SCIM-based, I have no objections." — David Okafor.',                                         date: "2026-03-25T15:00:00", meta: "7,800 words" },
  { id: "e11", type: "email",      dir: "in",  contacts: ["c3"],                   title: "Re: Pricing for a 6-site rollout",         preview: 'Priya (CFO): "Before we go further I need to understand per-seat vs per-site pricing and the annual commit."',                         date: "2026-04-02T11:15:00", meta: "Received" },
  { id: "e12", type: "meeting",    dir: "in",  contacts: ["c1", "c3", "c4"],       title: "Pricing & packaging call",                preview: "Sarah, Priya, Tom (Procurement). Presented tiered site pricing. Priya focused on payback period.",                                      date: "2026-04-08T10:30:00", meta: "41 min · 3 attendees" },
  { id: "e13", type: "transcript", dir: "in",  contacts: ["c1", "c3", "c4"],       title: "Transcript — Pricing call",               preview: '"If we can show a 4-month payback across the ops team, I can take this to Lena." — Priya Nair.',                                        date: "2026-04-08T10:30:00", meta: "5,400 words" },
  { id: "e14", type: "note",       dir: "out", contacts: ["c3", "c4"],             title: "Note — Pricing objections",               preview: "EB = Priya. Needs ROI model w/ 4-mo payback. Tom owns the paper process. Decision criteria firming up.",                               date: "2026-04-08T12:00:00", meta: "Internal note" },
  { id: "e15", type: "email",      dir: "out", contacts: ["c4"],                   title: "Procurement docs + MSA draft",            preview: "Tom — attaching our standard MSA, security packet, and the vendor onboarding form your team requested.",                               date: "2026-04-15T14:05:00", meta: "Sent" },
  { id: "e16", type: "twitter",    dir: "in",  contacts: ["c1"],                   title: "X (Twitter) DM from Sarah Chen",          preview: '"Saw your post on multi-site rollouts — exactly our situation. Sending this to Lena, our COO."',                                        date: "2026-04-21T18:22:00", meta: "X / Twitter" },
  { id: "e17", type: "meeting",    dir: "in",  contacts: ["c1", "c7"],             title: "Exec alignment — COO intro",              preview: "Sarah introduced Lena Fischer (COO). Lena wants a 90-day success plan and a reference customer.",                                      date: "2026-04-29T09:00:00", meta: "32 min · 2 attendees" },
  { id: "e18", type: "calllog",    dir: "in",  contacts: ["c7"],                   title: "Inbound call — Lena Fischer",             preview: "Lena called to discuss the rollout timeline. Wants pilot at Phoenix plant first (Raj Patel).",                                         date: "2026-05-06T11:40:00", meta: "12 min · Inbound" },
  { id: "e19", type: "email",      dir: "out", contacts: ["c1", "c7", "c5"],       title: "90-day success plan + Phoenix pilot",     preview: "Attaching the success plan and proposed Phoenix pilot scope. Looping in Jenna to coordinate the ops team.",                           date: "2026-05-12T10:10:00", meta: "Sent" },
  { id: "e20", type: "linkedin",   dir: "out", contacts: ["c7"],                   title: "LinkedIn message to Lena Fischer",        preview: "Lena — shared a case study from a 5-site manufacturer that mirrors Brightwave. Happy to intro their VP Ops.",                           date: "2026-05-19T15:30:00", meta: "LinkedIn" },
  { id: "e21", type: "meeting",    dir: "in",  contacts: ["c1", "c3", "c7", "c4"], title: "Proposal review",                        preview: "Full buying group. Walked the proposal + ROI model. Verbal go-ahead pending Legal (Anita) + signature.",                              date: "2026-05-28T13:00:00", meta: "52 min · 4 attendees" },
  { id: "e22", type: "transcript", dir: "in",  contacts: ["c1", "c3", "c7", "c4"], title: "Transcript — Proposal review",           preview: '"We\'re aligned. Send it to Anita for redlines and we\'ll target end of quarter." — Lena Fischer.',                                    date: "2026-05-28T13:00:00", meta: "9,100 words" },
  { id: "e23", type: "email",      dir: "in",  contacts: ["c9"],                   title: "Re: MSA redlines",                        preview: 'Anita (Legal): "Two changes to liability + data processing. Otherwise we\'re good to countersign."',                                   date: "2026-06-03T16:45:00", meta: "Received" },
  { id: "e24", type: "slack",      dir: "in",  contacts: ["c1"],                   title: "Slack DM from Sarah Chen",                preview: '"Legal\'s almost done — Lena wants to sign before the quarter closes. Can we do final review Tuesday?"',                               date: "2026-06-09T08:30:00", meta: "Slack Connect" },
]

// ─── Helpers ───────────────────────────────────────────────────────────────────

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

function parseDate(s: string) { return new Date(s) }

function fmtDate(s: string) {
  const d = parseDate(s)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

function fmtTime(s: string) {
  const d = parseDate(s)
  let h = d.getHours()
  const m = d.getMinutes()
  const ap = h >= 12 ? "PM" : "AM"
  h = h % 12 || 12
  return `${h}:${String(m).padStart(2, "0")} ${ap}`
}

function fmtDateFull(d: Date) {
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

function spanBetween(a: Date, b: Date) {
  const days = Math.round((b.getTime() - a.getTime()) / 86400000)
  if (days < 31) return `${days} days`
  const mo = Math.round(days / 30)
  return mo === 1 ? "1 month" : `${mo} months`
}

// ─── ContactStack ──────────────────────────────────────────────────────────────

function ContactStack({ ids }: { ids: string[] }) {
  const contacts = ids.map((id) => MOCK_CONTACTS[id]).filter(Boolean)
  const show = contacts.slice(0, 3)
  return (
    <div className="flex items-center">
      {show.map((c, i) => (
        <div
          key={i}
          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-semibold ring-2 ring-background"
          style={{ background: c.color, color: c.fg, marginLeft: i === 0 ? 0 : -6, zIndex: show.length - i }}
          title={c.name}
        >
          {c.initials}
        </div>
      ))}
      {contacts.length > 3 && (
        <span className="text-[10px] text-muted-foreground font-medium ml-1">+{contacts.length - 3}</span>
      )}
    </div>
  )
}

// ─── EventGlyph ───────────────────────────────────────────────────────────────

function EventGlyph({ type, size = 34 }: { type: EventType; size?: number }) {
  const cfg = EVENT_TYPE_CONFIG[type]
  const IconComp = cfg.Icon
  return (
    <div
      className="inline-flex items-center justify-center rounded-lg shrink-0"
      style={{ width: size, height: size, background: cfg.bg }}
    >
      <IconComp
        className="w-[45%] h-[45%]"
        style={{ color: cfg.tint, width: Math.round(size * 0.48), height: Math.round(size * 0.48) }}
      />
    </div>
  )
}

// ─── EventRow ─────────────────────────────────────────────────────────────────

function EventRow({
  ev,
  selected,
  onToggle,
}: {
  ev: AssocEvent
  selected: boolean
  onToggle: (id: string) => void
}) {
  const cfg = EVENT_TYPE_CONFIG[ev.type]
  return (
    <div
      onClick={() => onToggle(ev.id)}
      className={cn(
        "flex gap-3 p-3 rounded-lg cursor-pointer items-start transition-colors",
        selected ? "bg-teams-accent/5 ring-1 ring-teams-accent/20" : "hover:bg-muted/50"
      )}
    >
      <div className="pt-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={selected}
          onCheckedChange={() => onToggle(ev.id)}
        />
      </div>
      <EventGlyph type={ev.type} size={36} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground truncate">{ev.title}</span>
          <span
            className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap"
            style={{ background: cfg.bg, color: cfg.tint }}
          >
            {cfg.label}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full shrink-0">
            {ev.dir === "in" ? <ArrowDown className="w-2.5 h-2.5" /> : <Send className="w-2.5 h-2.5" />}
            {ev.dir === "in" ? "In" : "Out"}
          </span>
        </div>
        <p className="text-[13px] text-muted-foreground mt-1 line-clamp-2 leading-snug">{ev.preview}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <ContactStack ids={ev.contacts} />
          <span className="text-[11px] text-muted-foreground">{ev.meta}</span>
        </div>
      </div>
      <div className="text-right shrink-0 pt-0.5">
        <div className="text-xs font-semibold text-foreground">{fmtDate(ev.date)}</div>
        <div className="text-[11px] text-muted-foreground mt-0.5">{fmtTime(ev.date)}</div>
      </div>
    </div>
  )
}

// ─── CollapseGroup ─────────────────────────────────────────────────────────────

function CollapseGroup({
  type,
  events,
  selectedIds,
  onToggle,
  onToggleGroup,
}: {
  type: EventType
  events: AssocEvent[]
  selectedIds: Set<string>
  onToggle: (id: string) => void
  onToggleGroup: (ids: string[], selectAll: boolean) => void
}) {
  const [open, setOpen] = useState(true)
  const cfg = EVENT_TYPE_CONFIG[type]
  const selCount = events.filter((e) => selectedIds.has(e.id)).length
  const allSel = selCount === events.length

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-2.5 cursor-pointer bg-muted/30 select-none"
        onClick={() => setOpen(!open)}
      >
        <ChevronDown
          className={cn("w-4 h-4 text-muted-foreground transition-transform shrink-0", !open && "-rotate-90")}
        />
        <EventGlyph type={type} size={26} />
        <span className="text-sm font-semibold text-foreground">{cfg.label}</span>
        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full font-medium">
          {selCount}/{events.length}
        </span>
        <button
          className="ml-auto text-xs font-semibold text-teams-accent hover:underline"
          onClick={(e) => {
            e.stopPropagation()
            onToggleGroup(events.map((ev) => ev.id), !allSel)
          }}
        >
          {allSel ? "Clear" : "All"}
        </button>
      </div>
      {open && (
        <div className="p-1.5 space-y-0.5 border-t border-border">
          {events.map((ev) => (
            <EventRow key={ev.id} ev={ev} selected={selectedIds.has(ev.id)} onToggle={onToggle} />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── AssociationBar ────────────────────────────────────────────────────────────

function AssociationBar({ selectedIds }: { selectedIds: Set<string> }) {
  const sel = MOCK_EVENTS
    .filter((e) => selectedIds.has(e.id))
    .map((e) => parseDate(e.date))
    .sort((a, b) => a.getTime() - b.getTime())

  if (sel.length === 0) return null

  const first = sel[0]
  const last = sel[sel.length - 1]
  const span = spanBetween(first, last)

  return (
    <div className="border border-teams-accent/30 bg-teams-accent/5 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-teams-accent flex items-center justify-center shrink-0">
          <Link2 className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-foreground">
            Associating{" "}
            <span className="text-teams-accent">{sel.length}</span>{" "}
            {sel.length === 1 ? "activity" : "activities"} with this deal
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Deal created <strong className="text-foreground">today</strong> · history backdated to{" "}
            <strong className="text-foreground">{fmtDateFull(first)}</strong>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xl font-bold text-foreground leading-tight whitespace-nowrap">{span}</div>
          <div className="text-xs text-muted-foreground whitespace-nowrap">of relationship</div>
        </div>
      </div>

      {/* Mini dot timeline */}
      <div className="relative h-8 mt-3 mx-1">
        <div className="absolute top-[13px] left-0 right-0 h-0.5 bg-teams-accent/30 rounded-full" />
        {sel.map((d, i) => {
          const range = last.getTime() - first.getTime()
          const pct = range === 0 ? 50 : ((d.getTime() - first.getTime()) / range) * 100
          return (
            <div
              key={i}
              className="absolute top-[9px] w-2 h-2 rounded-full bg-teams-accent border-2 border-background"
              style={{ left: `calc(${pct}% - 4px)` }}
            />
          )
        })}
        <div className="absolute top-[24px] left-0 text-[10px] text-teams-accent font-semibold leading-none">
          {fmtDateFull(first)}
        </div>
        <div className="absolute top-[24px] right-0 text-[10px] text-teams-accent font-semibold leading-none">
          {fmtDateFull(last)}
        </div>
      </div>
    </div>
  )
}

// ─── AssociateActivityModal ────────────────────────────────────────────────────

interface AssociateActivityModalProps {
  open: boolean
  onClose: () => void
}

export function AssociateActivityModal({ open, onClose }: AssociateActivityModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(MOCK_EVENTS.map((e) => e.id))
  )

  // Reset to all-selected each time the modal opens
  useEffect(() => {
    if (open) setSelectedIds(new Set(MOCK_EVENTS.map((e) => e.id)))
  }, [open])

  const toggleEvent = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleGroup = (ids: string[], selectAll: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (selectAll) ids.forEach((id) => next.add(id))
      else ids.forEach((id) => next.delete(id))
      return next
    })
  }

  const toggleAll = () => {
    setSelectedIds(
      selectedIds.size === MOCK_EVENTS.length
        ? new Set()
        : new Set(MOCK_EVENTS.map((e) => e.id))
    )
  }

  const groupedEvents = useMemo(
    () =>
      EVENT_TYPE_ORDER
        .map((type) => ({ type, events: MOCK_EVENTS.filter((e) => e.type === type) }))
        .filter((g) => g.events.length > 0),
    []
  )

  const selCount = selectedIds.size
  const allSel = selCount === MOCK_EVENTS.length

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-[80vw] w-[80vw] h-[80vh] p-0 flex flex-col overflow-hidden [&>button:last-child]:hidden">
        <DialogHeader className="px-6 pt-4 pb-3 border-b shrink-0">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
              <Link2 className="w-4 h-4 text-teams-accent shrink-0" />
              Associate activity
            </DialogTitle>
            <DialogClose className="flex items-center justify-center h-7 w-7 rounded-md opacity-70 hover:opacity-100 hover:bg-muted transition-opacity">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <AssociationBar selectedIds={selectedIds} />

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-foreground">Activity</span>
              <span className="text-xs text-muted-foreground">
                {selCount} of {MOCK_EVENTS.length} selected to associate
              </span>
            </div>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={toggleAll}>
              {allSel ? "Deselect all" : "Select all"}
            </Button>
          </div>

          <div className="space-y-2">
            {groupedEvents.map(({ type, events }) => (
              <CollapseGroup
                key={type}
                type={type}
                events={events}
                selectedIds={selectedIds}
                onToggle={toggleEvent}
                onToggleGroup={toggleGroup}
              />
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t shrink-0 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {selCount > 0
              ? `${selCount} ${selCount === 1 ? "activity" : "activities"} selected`
              : "Nothing selected"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={selCount === 0}
              onClick={onClose}
              className="bg-[#444791] hover:bg-[#3a3f82] text-white"
            >
              Associate{selCount > 0 ? ` ${selCount} ${selCount === 1 ? "activity" : "activities"}` : ""}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
