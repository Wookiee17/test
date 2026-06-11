import { useState, useEffect, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import {
  X, Search, Loader2, Link2, ChevronDown, Plus, Check,
  Mail, CalendarIcon, FileText, StickyNote, Hash, Globe,
  MessageCircle, PhoneCall, ArrowDown, Send, Building2, ArrowLeft,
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
import {
  cn,
  API_BASE_URL,
  DEAL_STAGE_OPTIONS,
  SearchContacts,
  GetCompaniesPaginated,
  SearchCompaniesPaginated,
  GetUnassociatedActivities,
  AssociateDealActivities,
} from "@/lib/utils"
import { Deal, Contact, Company } from "@/types"
import { useDealMutations } from "./hooks/useDealMutations"

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20

// ─── Form state ───────────────────────────────────────────────────────────────

interface DealForm {
  name: string
  amount: string
  stage: string
  owner: string
  closeDate: string
}

const EMPTY_FORM: DealForm = {
  name: "",
  amount: "",
  stage: DEAL_STAGE_OPTIONS[0],
  owner: "You",
  closeDate: "",
}

// ─── Activity mock types & data ───────────────────────────────────────────────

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
  assocSource: string
  assocSourceId: string
}

interface RawActivityItem {
  id?: string
  sourceId?: string
  source?: number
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
  contactIds?: string[]
  attendees?: string[]
}

interface MockContact {
  name: string
  initials: string
  color: string
  fg: string
}

// ─── Raw item → AssocEvent mapper ────────────────────────────────────────────

function toEventType(typeEnum?: number): EventType {
  if (typeEnum === 4) return "meeting"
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
const SOURCE_NUM_MAP: Record<number, string> = { 0: "Provider", 1: "CRM", 2: "DM", 3: "Event", 4: "ContactActivity" }
function rawFromName(item: RawActivityItem): string {
  if (typeof item.from === "string") return item.from
  if (item.from) return (item.from as { name?: string; address?: string }).name || (item.from as { name?: string; address?: string }).address || ""
  return item.fromName || ""
}
function mapRawToAssocEvent(item: RawActivityItem, idx: number): AssocEvent {
  const ts = typeof item.timestamp === "number" ? item.timestamp : item.timestamp ? new Date(item.timestamp).getTime() : Date.now()
  const rawId = item.sourceId || item.id || `item-${idx}`
  const assocSource = item.source != null ? (SOURCE_NUM_MAP[item.source] || "ContactActivity") : "ContactActivity"
  const assocSourceId = item.sourceId || rawId
  return {
    id: item.id || rawId,
    type: toEventType(item.type),
    dir: toEventDir(item.type, item.direction),
    contacts: item.contactIds || item.attendees || [],
    title: item.title || item.subject || "(no subject)",
    preview: item.preview || "",
    date: new Date(ts).toISOString(),
    meta: rawFromName(item),
    assocSource,
    assocSourceId,
  }
}

// ─────────────────────────────────────────────────────────────────────────────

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

const ACTIVITY_MOCK_CONTACTS: Record<string, MockContact> = {
  c1: { name: "Sarah Chen",   initials: "SC", color: "#cfeaf0", fg: "#005c6e" },
  c2: { name: "Marcus Webb",  initials: "MW", color: "#f7d9d9", fg: "#b4262a" },
  c3: { name: "Priya Nair",   initials: "PN", color: "#e2ddf5", fg: "#4b3f8a" },
  c4: { name: "Tom Alvarez",  initials: "TA", color: "#f7e2cf", fg: "#bc4b09" },
  c5: { name: "Jenna Park",   initials: "JP", color: "#d9efe1", fg: "#0e7c41" },
  c6: { name: "David Okafor", initials: "DO", color: "#dbe6f7", fg: "#005c9a" },
  c7: { name: "Lena Fischer", initials: "LF", color: "#f0dcec", fg: "#8a2d7a" },
  c9: { name: "Anita Rao",    initials: "AR", color: "#dde9ea", fg: "#3d6166" },
}

const MOCK_EVENTS: AssocEvent[] = [
  { id: "e1",  type: "email",      dir: "out", contacts: ["c1"],                   title: "Intro — Saleslife for Brightwave Ops",   preview: "Hi Sarah, great connecting at the RoboSummit panel. As promised, here's a quick overview of how teams use Saleslife to…",                     date: "2026-03-04T09:12:00", meta: "Sent" },
  { id: "e2",  type: "linkedin",   dir: "in",  contacts: ["c1"],                   title: "LinkedIn message from Sarah Chen",        preview: "Thanks for the connect! The panel was great. Curious how the ops note-taking handles multi-site calls — we run 6 plants.",                 date: "2026-03-05T14:40:00", meta: "LinkedIn" },
  { id: "e3",  type: "meeting",    dir: "in",  contacts: ["c1", "c5"],             title: "Discovery call — Ops workflow",           preview: "Sarah and Jenna walked through current note-taking pain. 4 tools, nothing syncs to CRM. Strong fit signal.",                             date: "2026-03-11T10:00:00", meta: "38 min · 2 attendees" },
  { id: "e4",  type: "transcript", dir: "in",  contacts: ["c1", "c5"],             title: "Transcript — Discovery call",            preview: '"Honestly the biggest thing is we lose context between the call and the CRM update…" — full transcript captured.',                        date: "2026-03-11T10:00:00", meta: "6,200 words" },
  { id: "e5",  type: "note",       dir: "out", contacts: ["c1", "c5"],             title: "Note — Discovery recap",                 preview: "Pain: fragmented note-taking across 6 plants. Champion = Sarah. Need to loop in Eng (Marcus) + Finance (Priya).",                      date: "2026-03-11T11:05:00", meta: "Internal note" },
  { id: "e6",  type: "email",      dir: "out", contacts: ["c1", "c2"],             title: "Following up + looping in Marcus",        preview: "Sarah, adding Marcus on engineering. Marcus — happy to share our SOC 2 report and the SSO setup docs ahead of…",                       date: "2026-03-13T16:20:00", meta: "Sent" },
  { id: "e7",  type: "calllog",    dir: "out", contacts: ["c2"],                   title: "Outbound call — Marcus Webb",            preview: "Connected 9 min. Walked through SSO + data residency. Marcus wants a security review with David before pilot.",                        date: "2026-03-18T13:30:00", meta: "9 min · Outbound" },
  { id: "e8",  type: "slack",      dir: "in",  contacts: ["c2"],                   title: "Slack DM from Marcus Webb",              preview: 'Shared channel — "Can you drop the API rate limits doc? Eng wants to sanity-check the integration load."',                             date: "2026-03-19T09:48:00", meta: "Slack Connect" },
  { id: "e9",  type: "meeting",    dir: "in",  contacts: ["c2", "c6"],             title: "Security review",                        preview: "Marcus + David (IT Security). Covered SOC 2, SSO, data retention. David flagged the renewal overlap.",                                 date: "2026-03-25T15:00:00", meta: "45 min · 2 attendees" },
  { id: "e10", type: "transcript", dir: "in",  contacts: ["c2", "c6"],             title: "Transcript — Security review",           preview: '"If the data stays in our region and SSO is SCIM-based, I have no objections." — David Okafor.',                                        date: "2026-03-25T15:00:00", meta: "7,800 words" },
  { id: "e11", type: "email",      dir: "in",  contacts: ["c3"],                   title: "Re: Pricing for a 6-site rollout",        preview: 'Priya (CFO): "Before we go further I need to understand per-seat vs per-site pricing and the annual commit."',                        date: "2026-04-02T11:15:00", meta: "Received" },
  { id: "e12", type: "meeting",    dir: "in",  contacts: ["c1", "c3", "c4"],       title: "Pricing & packaging call",               preview: "Sarah, Priya, Tom (Procurement). Presented tiered site pricing. Priya focused on payback period.",                                     date: "2026-04-08T10:30:00", meta: "41 min · 3 attendees" },
  { id: "e13", type: "transcript", dir: "in",  contacts: ["c1", "c3", "c4"],       title: "Transcript — Pricing call",              preview: '"If we can show a 4-month payback across the ops team, I can take this to Lena." — Priya Nair.',                                       date: "2026-04-08T10:30:00", meta: "5,400 words" },
  { id: "e14", type: "note",       dir: "out", contacts: ["c3", "c4"],             title: "Note — Pricing objections",              preview: "EB = Priya. Needs ROI model w/ 4-mo payback. Tom owns the paper process. Decision criteria firming up.",                              date: "2026-04-08T12:00:00", meta: "Internal note" },
  { id: "e15", type: "email",      dir: "out", contacts: ["c4"],                   title: "Procurement docs + MSA draft",           preview: "Tom — attaching our standard MSA, security packet, and the vendor onboarding form your team requested.",                              date: "2026-04-15T14:05:00", meta: "Sent" },
  { id: "e16", type: "twitter",    dir: "in",  contacts: ["c1"],                   title: "X (Twitter) DM from Sarah Chen",         preview: '"Saw your post on multi-site rollouts — exactly our situation. Sending this to Lena, our COO."',                                       date: "2026-04-21T18:22:00", meta: "X / Twitter" },
  { id: "e17", type: "meeting",    dir: "in",  contacts: ["c1", "c7"],             title: "Exec alignment — COO intro",             preview: "Sarah introduced Lena Fischer (COO). Lena wants a 90-day success plan and a reference customer.",                                     date: "2026-04-29T09:00:00", meta: "32 min · 2 attendees" },
  { id: "e18", type: "calllog",    dir: "in",  contacts: ["c7"],                   title: "Inbound call — Lena Fischer",            preview: "Lena called to discuss the rollout timeline. Wants pilot at Phoenix plant first (Raj Patel).",                                        date: "2026-05-06T11:40:00", meta: "12 min · Inbound" },
  { id: "e19", type: "email",      dir: "out", contacts: ["c1", "c7", "c5"],       title: "90-day success plan + Phoenix pilot",    preview: "Attaching the success plan and proposed Phoenix pilot scope. Looping in Jenna to coordinate the ops team.",                          date: "2026-05-12T10:10:00", meta: "Sent" },
  { id: "e20", type: "linkedin",   dir: "out", contacts: ["c7"],                   title: "LinkedIn message to Lena Fischer",       preview: "Lena — shared a case study from a 5-site manufacturer that mirrors Brightwave. Happy to intro their VP Ops.",                          date: "2026-05-19T15:30:00", meta: "LinkedIn" },
  { id: "e21", type: "meeting",    dir: "in",  contacts: ["c1", "c3", "c7", "c4"], title: "Proposal review",                       preview: "Full buying group. Walked the proposal + ROI model. Verbal go-ahead pending Legal (Anita) + signature.",                             date: "2026-05-28T13:00:00", meta: "52 min · 4 attendees" },
  { id: "e22", type: "transcript", dir: "in",  contacts: ["c1", "c3", "c7", "c4"], title: "Transcript — Proposal review",          preview: '"We\'re aligned. Send it to Anita for redlines and we\'ll target end of quarter." — Lena Fischer.',                                   date: "2026-05-28T13:00:00", meta: "9,100 words" },
  { id: "e23", type: "email",      dir: "in",  contacts: ["c9"],                   title: "Re: MSA redlines",                       preview: 'Anita (Legal): "Two changes to liability + data processing. Otherwise we\'re good to countersign."',                                  date: "2026-06-03T16:45:00", meta: "Received" },
  { id: "e24", type: "slack",      dir: "in",  contacts: ["c1"],                   title: "Slack DM from Sarah Chen",               preview: '"Legal\'s almost done — Lena wants to sign before the quarter closes. Can we do final review Tuesday?"',                              date: "2026-06-09T08:30:00", meta: "Slack Connect" },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function domainToQuery(domain: string): string {
  return domain.replace(/^www\./i, "").split(".")[0]
}

function stripHtml(html: string): string {
  if (!html || !html.includes("<")) return html
  return html.replace(/<[^>]*>/g, " ").replace(/&[^;]+;/g, " ").replace(/\s+/g, " ").trim()
}

function contactInitials(c: Contact) {
  const first = c.firstName?.charAt(0) || ""
  const last = c.lastName?.charAt(0) || ""
  return (first + last).toUpperCase() || c.email?.charAt(0).toUpperCase() || "?"
}

function contactDisplayName(c: Contact) {
  return c.displayName || `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email || c.id
}

// ─── Step indicator ───────────────────────────────────────────────────────────

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={cn(
        "flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold transition-colors",
        step === 1 ? "bg-[#444791] text-white" : "bg-muted text-muted-foreground"
      )}>
        <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold border-current">1</span>
        Account &amp; Contacts
      </div>
      <div className="w-6 h-0.5 bg-border rounded-full" />
      <div className={cn(
        "flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold transition-colors",
        step === 2 ? "bg-[#444791] text-white" : "bg-muted text-muted-foreground"
      )}>
        <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold border-current">2</span>
        Associate activity
      </div>
    </div>
  )
}

// ─── Account picker ───────────────────────────────────────────────────────────

interface AccountPickerProps {
  selected: Company | null
  onSelect: (c: Company) => void
  onClear: () => void
}

function AccountPicker({ selected, onSelect, onClear }: AccountPickerProps) {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchCompanies = useCallback(async (q: string, pg: number, append: boolean) => {
    if (append) setLoadingMore(true); else setLoading(true)
    try {
      const authToken = localStorage.getItem("authToken") || ""
      const url = q.trim()
        ? `${API_BASE_URL}/${SearchCompaniesPaginated}?query=${encodeURIComponent(q)}&page=${pg}&pageSize=${PAGE_SIZE}`
        : `${API_BASE_URL}/${GetCompaniesPaginated}?page=${pg}&pageSize=${PAGE_SIZE}&filter=`
      const res = await fetch(url, { headers: { authToken } })
      if (res.ok) {
        const data = await res.json()
        const list: Company[] = Array.isArray(data?.companies) ? data.companies : Array.isArray(data) ? data : []
        setCompanies(prev => append ? [...prev, ...list.filter(c => !prev.some(p => p.id === c.id))] : list)
        setHasMore(list.length === PAGE_SIZE)
        setPage(pg)
      }
    } finally {
      if (append) setLoadingMore(false); else setLoading(false)
    }
  }, [])

  useEffect(() => { if (open) fetchCompanies(query, 1, false) }, [open, query])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    if (hasMore && !loading && !loadingMore && el.scrollHeight - el.scrollTop - el.clientHeight < 48) {
      fetchCompanies(query, page + 1, true)
    }
  }

  if (selected) {
    return (
      <div className="flex items-center gap-3 p-4 border border-border rounded-xl bg-card">
        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-foreground">{selected.name}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{selected.domain}</div>
        </div>
        <Button variant="outline" size="sm" onClick={onClear}>Change</Button>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className={cn(
        "flex items-center gap-2 px-3 h-11 border border-border rounded-xl bg-card",
        open && "ring-2 ring-[#444791]/40 border-[#444791]"
      )}>
        <Search className="w-4 h-4 text-muted-foreground shrink-0" />
        <input
          autoFocus={open}
          placeholder="Search accounts by name or domain…"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
        />
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl border border-border bg-popover shadow-lg overflow-hidden">
            <div style={{ maxHeight: 280, overflowY: "auto" }} onScroll={handleScroll}>
              {loading ? (
                <div className="p-4 space-y-2">{[0,1,2].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : companies.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">No accounts found.</div>
              ) : (
                <div className="p-1.5">
                  {companies.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => { onSelect(c); setOpen(false); setQuery("") }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-muted/60 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">{c.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{c.domain}</div>
                      </div>
                    </button>
                  ))}
                  {loadingMore && <div className="py-2 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Contact avatar ───────────────────────────────────────────────────────────

function ContactAvatar({ contact, size = 36 }: { contact: Contact; size?: number }) {
  const initials = contactInitials(contact)
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 text-xs font-semibold bg-[#444791]/15 text-[#444791]"
      style={{ width: size, height: size, fontSize: size * 0.33 }}
    >
      {initials}
    </div>
  )
}

// ─── Two-column contacts section ──────────────────────────────────────────────

interface ContactsSectionProps {
  domain: string
  accountName: string
  selectedIds: Set<string>
  selectedContacts: Contact[]
  onAdd: (c: Contact) => void
  onRemove: (id: string) => void
}

function ContactsSection({ domain, accountName, selectedIds, selectedContacts, onAdd, onRemove }: ContactsSectionProps) {
  const [search, setSearch] = useState(() => domainToQuery(domain))
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchContacts = useCallback(async (query: string, pg: number, append: boolean) => {
    if (append) setLoadingMore(true); else setLoading(true)
    try {
      const authToken = localStorage.getItem("authToken") || ""
      const q = query.trim() || domainToQuery(domain)
      const url = `${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(q)}&page=${pg}&pageSize=${PAGE_SIZE}`
      const res = await fetch(url, { headers: { authToken } })
      if (res.ok) {
        const data = await res.json()
        const list: Contact[] = Array.isArray(data?.contacts) ? data.contacts : Array.isArray(data) ? data : []
        setContacts(prev => append ? [...prev, ...list.filter(c => !prev.some(p => p.id === c.id))] : list)
        setHasMore(list.length === PAGE_SIZE)
        setPage(pg)
      }
    } finally {
      if (append) setLoadingMore(false); else setLoading(false)
    }
  }, [domain])

  // Reset search + re-fetch when account domain changes
  useEffect(() => {
    setSearch(domainToQuery(domain))
  }, [domain])

  // Fetch whenever search query changes
  useEffect(() => {
    setContacts([])
    setPage(1)
    fetchContacts(search, 1, false)
  }, [search])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    if (hasMore && !loading && !loadingMore && el.scrollHeight - el.scrollTop - el.clientHeight < 48) {
      fetchContacts(search, page + 1, true)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">Contacts</span>
          <span className="text-xs text-muted-foreground">{selectedIds.size} selected</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {/* Left: company contacts */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="px-3 py-2 bg-muted/40 border-b border-border flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              placeholder="Search contacts…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground px-3 py-1.5 bg-muted/20 border-b border-border truncate">
            {accountName}
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto" }} onScroll={handleScroll} className="p-1.5">
            {loading ? (
              <div className="space-y-1.5 p-1">{[0,1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : contacts.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {search.trim() ? "No contacts match your search." : "No associated contacts found."}
              </div>
            ) : (
              <>
                {contacts.map(c => {
                  const sel = selectedIds.has(c.id)
                  return (
                    <div key={c.id} className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-muted/40 transition-colors">
                      <ContactAvatar contact={c} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate">{contactDisplayName(c)}</div>
                        {c.designation && <div className="text-[11px] text-muted-foreground truncate">{c.designation}</div>}
                        {c.email && <div className="text-[11px] text-muted-foreground truncate">{c.email}</div>}
                      </div>
                      <Button
                        variant={sel ? "secondary" : "outline"}
                        size="sm"
                        className="h-6 text-[11px] px-2 shrink-0"
                        onClick={() => sel ? onRemove(c.id) : onAdd(c)}
                      >
                        {sel ? <><Check className="w-3 h-3 mr-1" />Added</> : <><Plus className="w-3 h-3 mr-1" />Add</>}
                      </Button>
                    </div>
                  )
                })}
                {loadingMore && <div className="py-2 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>}
              </>
            )}
          </div>
        </div>

        {/* Right: selected contacts */}
        <div className="border border-[#444791]/30 rounded-xl overflow-hidden">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#444791] px-3 py-2 bg-[#444791]/5 border-b border-[#444791]/20">
            On this deal · {selectedIds.size}
          </div>
          <div style={{ maxHeight: 360, overflowY: "auto" }} className="p-1.5 min-h-[80px]">
            {selectedContacts.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                Add contacts from the left.
              </div>
            ) : (
              selectedContacts.map(c => (
                <div key={c.id} className="flex items-center gap-2 px-2 py-2 rounded-lg">
                  <ContactAvatar contact={c} size={32} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{contactDisplayName(c)}</div>
                    {c.designation && <div className="text-[11px] text-muted-foreground truncate">{c.designation}</div>}
                    {c.email && <div className="text-[11px] text-muted-foreground truncate">{c.email}</div>}
                  </div>
                  <button
                    className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                    onClick={() => onRemove(c.id)}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Activity sub-components (Step 2) ─────────────────────────────────────────

interface ContactInfo { name: string; email: string; pic?: string }

function ActivityContactStack({ ids, contactMap }: { ids: string[]; contactMap: Map<string, ContactInfo> }) {
  const [open, setOpen] = useState(false)
  const show = ids.slice(0, 5)
  if (!ids.length) return null
  return (
    <div className="relative flex items-center" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {show.map((id, i) => {
        const c = contactMap.get(id)
        const initials = c ? c.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() : id.charAt(0).toUpperCase()
        return c?.pic ? (
          <img key={id} src={c.pic} alt={c.name} className="w-5 h-5 rounded-full object-cover ring-2 ring-background shrink-0" style={{ marginLeft: i === 0 ? 0 : -6, zIndex: show.length - i }} />
        ) : (
          <div
            key={id}
            className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-semibold ring-2 ring-background bg-[#444791]/15 text-[#444791]"
            style={{ marginLeft: i === 0 ? 0 : -6, zIndex: show.length - i }}
          >
            {initials}
          </div>
        )
      })}
      {ids.length > 5 && <span className="text-[10px] text-muted-foreground font-medium ml-1.5">+{ids.length - 5}</span>}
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
                {c?.pic ? (
                  <img src={c.pic} alt={name} className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-border" />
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

function EventGlyph({ type, size = 34 }: { type: EventType; size?: number }) {
  const cfg = EVENT_TYPE_CONFIG[type]
  const IconComp = cfg.Icon
  return (
    <div
      className="inline-flex items-center justify-center rounded-lg shrink-0"
      style={{ width: size, height: size, background: cfg.bg }}
    >
      <IconComp style={{ color: cfg.tint, width: Math.round(size * 0.48), height: Math.round(size * 0.48) }} />
    </div>
  )
}

function EventRow({ ev, selected, onToggle, contactMap }: { ev: AssocEvent; selected: boolean; onToggle: (id: string) => void; contactMap: Map<string, ContactInfo> }) {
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
        <p className="text-[13px] text-muted-foreground mt-1 line-clamp-2 leading-snug">{stripHtml(ev.preview)}</p>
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

function CollapseGroup({
  type, events, selectedIds, onToggle, onToggleGroup, contactMap,
}: {
  type: EventType; events: AssocEvent[]; selectedIds: Set<string>
  onToggle: (id: string) => void; onToggleGroup: (ids: string[], sel: boolean) => void
  contactMap: Map<string, ContactInfo>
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
        <button
          className="ml-auto text-xs font-semibold text-[#444791] hover:underline"
          onClick={e => { e.stopPropagation(); onToggleGroup(events.map(ev => ev.id), !allSel) }}
        >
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
            Associating <span className="text-[#444791]">{sel.length}</span> {sel.length === 1 ? "activity" : "activities"} with this deal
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

// ─── NewDealModal ─────────────────────────────────────────────────────────────

interface NewDealModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (deal: Deal) => void
  prefilledCompany?: Company | null
}

export function NewDealModal({ open, onClose, onSuccess, prefilledCompany }: NewDealModalProps) {
  const navigate = useNavigate()
  const { createDeal } = useDealMutations()
  const [step, setStep] = useState<1 | 2>(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Step 1 state
  const [account, setAccount] = useState<Company | null>(null)
  const [form, setForm] = useState<DealForm>(EMPTY_FORM)
  const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(new Set())
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([])

  // Step 2 state
  const [events, setEvents] = useState<AssocEvent[]>([])
  const [isLoadingEvents, setIsLoadingEvents] = useState(false)
  const [selectedEventIds, setSelectedEventIds] = useState<Set<string>>(new Set())

  // Contact lookup map for attendee display (built from Step 1 selected contacts)
  const contactMap = useMemo(() => {
    const m = new Map<string, ContactInfo>()
    selectedContacts.forEach(c => m.set(c.id, {
      name: c.displayName || `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email,
      email: c.email,
    }))
    return m
  }, [selectedContacts])

  // Step 2 filter state
  const [filterTypes, setFilterTypes] = useState<Set<EventType>>(new Set())
  const [filterFrom, setFilterFrom] = useState("")
  const [filterContactIds, setFilterContactIds] = useState<Set<string>>(new Set())

  // Reset on open
  useEffect(() => {
    if (open) {
      setStep(1)
      setAccount(prefilledCompany || null)
      setForm(EMPTY_FORM)
      setSelectedContactIds(new Set())
      setSelectedContacts([])
      setEvents([])
      setSelectedEventIds(new Set())
      setFilterTypes(new Set())
      setFilterFrom("")
      setFilterContactIds(new Set())
    }
  }, [open])

  // Fetch activities when entering Step 2
  useEffect(() => {
    if (step !== 2 || !selectedContactIds.size) return
    const controller = new AbortController()
    setIsLoadingEvents(true)
    setEvents([])
    setSelectedEventIds(new Set())
    setFilterContactIds(new Set([...selectedContactIds]))
    const authToken = localStorage.getItem("authToken") || ""
    const ids = [...selectedContactIds].join(",")
    fetch(`${API_BASE_URL}/${GetUnassociatedActivities}/contacts/unassociated-activities?contactIds=${ids}`, {
      headers: { authToken },
      signal: controller.signal,
    })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => {
        const raw: RawActivityItem[] = data.items || data.data || data.entries || []
        const mapped = raw.map((item, idx) => mapRawToAssocEvent(item, idx))
        setEvents(mapped)
        setSelectedEventIds(new Set(mapped.map(e => e.id)))
      })
      .catch(err => { if (err?.name !== "AbortError") setEvents([]) })
      .finally(() => setIsLoadingEvents(false))
    return () => controller.abort()
  }, [step, selectedContactIds])

  // Filtered view of events based on active type + date + contact filters
  const filteredEvents = useMemo(() => {
    let result = events
    if (filterTypes.size > 0) result = result.filter(e => filterTypes.has(e.type))
    if (filterFrom) {
      const from = new Date(filterFrom + "T00:00:00")
      result = result.filter(e => new Date(e.date) >= from)
    }
    if (filterContactIds.size > 0 && filterContactIds.size < selectedContactIds.size) {
      result = result.filter(e => e.contacts.length === 0 || e.contacts.some(id => filterContactIds.has(id)))
    }
    return result
  }, [events, filterTypes, filterFrom, filterContactIds, selectedContactIds.size])

  // Auto-deselect items outside the active date filter
  useEffect(() => {
    if (!filterFrom) return
    const from = new Date(filterFrom + "T00:00:00")
    setSelectedEventIds(prev => {
      const s = new Set(prev)
      events.forEach(e => { if (new Date(e.date) < from) s.delete(e.id) })
      return s
    })
  }, [filterFrom])

  // Sync selection with contact filter — deselect excluded, re-select re-included
  useEffect(() => {
    if (filterContactIds.size === 0) return
    const allActive = filterContactIds.size >= selectedContactIds.size
    setSelectedEventIds(prev => {
      const s = new Set(prev)
      events.forEach(e => {
        if (e.contacts.length === 0) return // no contact info — don't touch
        if (allActive || e.contacts.some(id => filterContactIds.has(id))) {
          s.add(e.id)    // contact included → select
        } else {
          s.delete(e.id) // contact excluded → deselect
        }
      })
      return s
    })
  }, [filterContactIds])

  const toggleTypeFilter = (type: EventType) => {
    setFilterTypes(prev => { const s = new Set(prev); s.has(type) ? s.delete(type) : s.add(type); return s })
  }

  // Keep selectedEventIds in sync with the type filter so counts always match
  useEffect(() => {
    if (events.length === 0) return
    setSelectedEventIds(
      filterTypes.size === 0
        ? new Set(events.map(e => e.id))
        : new Set(events.filter(e => filterTypes.has(e.type)).map(e => e.id))
    )
  }, [filterTypes, events])
  const toggleContactFilter = (id: string) => {
    setFilterContactIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }

  // Contact handlers
  const addContact = (c: Contact) => {
    setSelectedContactIds(prev => new Set([...prev, c.id]))
    setSelectedContacts(prev => prev.some(p => p.id === c.id) ? prev : [...prev, c])
  }
  const removeContact = (id: string) => {
    setSelectedContactIds(prev => { const s = new Set(prev); s.delete(id); return s })
    setSelectedContacts(prev => prev.filter(c => c.id !== id))
  }

  // Event handlers
  const toggleEvent = (id: string) => {
    setSelectedEventIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  }
  const toggleGroup = (ids: string[], selectAll: boolean) => {
    setSelectedEventIds(prev => {
      const s = new Set(prev)
      selectAll ? ids.forEach(id => s.add(id)) : ids.forEach(id => s.delete(id))
      return s
    })
  }
  const toggleAllEvents = () => {
    const scope = filteredEvents.length > 0 ? filteredEvents : events
    const allScopeSel = scope.length > 0 && scope.every(e => selectedEventIds.has(e.id))
    setSelectedEventIds(prev => {
      const s = new Set(prev)
      if (allScopeSel) {
        scope.forEach(e => s.delete(e.id))
      } else {
        scope.forEach(e => s.add(e.id))
      }
      return s
    })
  }

  const groupedEvents = useMemo(
    () => EVENT_TYPE_ORDER.map(type => ({ type, events: filteredEvents.filter(e => e.type === type) })).filter(g => g.events.length > 0),
    [filteredEvents]
  )

  const canContinue = !!account && !!form.name.trim()
  const selEventCount = selectedEventIds.size
  const hasActiveFilter = filterTypes.size > 0 || !!filterFrom || (filterContactIds.size > 0 && filterContactIds.size < selectedContactIds.size)
  const filteredSelCount = filteredEvents.filter(e => selectedEventIds.has(e.id)).length
  const allFilteredSel = (filteredEvents.length > 0 ? filteredEvents : events).every(e => selectedEventIds.has(e.id)) && (filteredEvents.length > 0 ? filteredEvents : events).length > 0

  const handleSave = async () => {
    if (!form.name.trim()) return
    setIsSubmitting(true)
    try {
      const result = await createDeal({
        name: form.name.trim(),
        stage: form.stage || undefined,
        amount: form.amount ? parseFloat(form.amount) : null,
        closedDate: form.closeDate || null,
        companyId: account?.id || null,
        description: null,
        contactIds: [...selectedContactIds],
      })

      // Associate selected activities with the newly created deal
      if (selectedEventIds.size > 0) {
        try {
          const authToken = localStorage.getItem("authToken") || ""
          const selected = events.filter(e => selectedEventIds.has(e.id))
          await fetch(`${API_BASE_URL}/${AssociateDealActivities}/deals/${result.id}/activities/associate`, {
            method: "POST",
            headers: { authToken, "Content-Type": "application/json" },
            body: JSON.stringify({ activities: selected.map(e => ({ source: e.assocSource, sourceId: e.assocSourceId })) }),
          })
        } catch {
          // Non-fatal — deal is created; association can be retried via the Past Activities modal
        }
      }

      toast({ title: "Deal created", description: result.name })
      onSuccess(result)
      navigate(`/d/${result.id}`)
    } catch {
      toast({ title: "Failed to create deal", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-[98vw] w-[98vw] h-[98vh] p-0 flex flex-col overflow-hidden [&>button:last-child]:hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-4 pb-3 border-b shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-sm font-semibold text-foreground">New deal</DialogTitle>
              <Stepper step={step} />
            </div>
            <DialogClose className="flex items-center justify-center h-7 w-7 rounded-md opacity-70 hover:opacity-100 hover:bg-muted transition-opacity">
              <X className="h-4 w-4" />
            </DialogClose>
          </div>
        </DialogHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {step === 1 && (
            <div className="max-w-4xl mx-auto px-8 py-7 space-y-7">
              {/* Account */}
              <section>
                <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Account</div>
                <AccountPicker selected={account} onSelect={setAccount} onClear={() => setAccount(null)} />
              </section>

              {account && (
                <>
                  {/* Deal details */}
                  <section>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Deal details</div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                          Deal name <span className="text-red-500">*</span>
                        </label>
                        <input
                          autoFocus
                          className="w-full h-10 px-3 rounded-lg bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#444791]/40 focus:border-[#444791]"
                          placeholder="Enter deal name"
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                          Amount <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center h-10 px-3 rounded-lg bg-card border border-border focus-within:ring-2 focus-within:ring-[#444791]/40 focus-within:border-[#444791]">
                          <span className="text-muted-foreground text-sm font-semibold mr-1">$</span>
                          <input
                            type="number" min="0"
                            className="flex-1 bg-transparent text-sm outline-none"
                            placeholder="0"
                            value={form.amount}
                            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Stage</label>
                        <select
                          className="w-full h-10 px-3 rounded-lg bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#444791]/40 focus:border-[#444791]"
                          value={form.stage}
                          onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}
                        >
                          {DEAL_STAGE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Expected close</label>
                        <input
                          type="date"
                          className="w-full h-10 px-3 rounded-lg bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#444791]/40 focus:border-[#444791]"
                          value={form.closeDate}
                          onChange={e => setForm(f => ({ ...f, closeDate: e.target.value }))}
                        />
                      </div>
                    </div>
                  </section>

                  {/* Contacts */}
                  <section>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Contacts</div>
                    <ContactsSection
                      domain={account.domain || account.name || ""}
                      accountName={account.name}
                      selectedIds={selectedContactIds}
                      selectedContacts={selectedContacts}
                      onAdd={addContact}
                      onRemove={removeContact}
                    />
                  </section>
                </>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="max-w-4xl mx-auto px-8 py-6 space-y-4">
              {isLoadingEvents ? (
                <div className="space-y-3">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-8 w-48" />
                  {[0,1,2].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
                </div>
              ) : events.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm">
                  {selectedContactIds.size === 0
                    ? "Add contacts in step 1 to see their activities here."
                    : "No unassociated activities found for the selected contacts."}
                </div>
              ) : (
                <>
                  <AssociationBar events={events} selectedIds={selectedEventIds} />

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
                            {active
                              ? <X className="w-3 h-3 opacity-60" />
                              : <Plus className="w-3 h-3" />
                            }
                          </button>
                        )
                      })}
                      {filterTypes.size > 0 && (
                        <button type="button" onClick={() => setFilterTypes(new Set())} className="ml-auto text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                          Clear
                        </button>
                      )}
                    </div>

                    {/* Date filter */}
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

                    {/* Contact (WHO) filter */}
                    {selectedContacts.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-8 shrink-0">Who</span>
                        {selectedContacts.map(c => {
                          const active = filterContactIds.has(c.id)
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => toggleContactFilter(c.id)}
                              className={cn(
                                "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors",
                                active
                                  ? "bg-[#444791]/10 border-[#444791]/40 text-[#444791] font-medium"
                                  : "bg-muted/30 border-border text-muted-foreground opacity-50"
                              )}
                            >
                              {contactDisplayName(c)}
                              {active
                                ? <X className="w-3 h-3 opacity-60" />
                                : <Plus className="w-3 h-3" />
                              }
                            </button>
                          )
                        })}
                        {filterContactIds.size < selectedContactIds.size && (
                          <button type="button" onClick={() => setFilterContactIds(new Set([...selectedContactIds]))} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                            Show all
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-foreground">Activity</span>
                      <span className="text-xs text-muted-foreground">
                        {hasActiveFilter
                          ? `${filteredSelCount} of ${filteredEvents.length} shown · ${selEventCount} total selected`
                          : `${selEventCount} of ${events.length} selected to associate`
                        }
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={toggleAllEvents}>
                      {allFilteredSel ? "Deselect all" : "Select all"}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {groupedEvents.length === 0
                      ? <div className="py-8 text-center text-sm text-muted-foreground">No activities match the current filters.</div>
                      : groupedEvents.map(({ type, events: evs }) => (
                          <CollapseGroup key={type} type={type} events={evs} selectedIds={selectedEventIds} onToggle={toggleEvent} onToggleGroup={toggleGroup} contactMap={contactMap} />
                        ))
                    }
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t shrink-0 flex items-center justify-between">
          {step === 1 ? (
            <>
              <span className="text-sm text-muted-foreground">
                {selectedContactIds.size > 0 ? `${selectedContactIds.size} contact${selectedContactIds.size === 1 ? "" : "s"} selected` : "No contacts selected"}
              </span>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
                <Button
                  size="sm"
                  disabled={!canContinue}
                  className="bg-[#444791] hover:bg-[#3a3f82] text-white"
                  onClick={() => setStep(2)}
                >
                  Continue to activity →
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setStep(1)}>
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {selEventCount > 0 ? `${selEventCount} ${selEventCount === 1 ? "activity" : "activities"} selected` : "Nothing selected"}
                </span>
                <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
                <Button
                  size="sm"
                  disabled={isSubmitting}
                  className="bg-[#444791] hover:bg-[#3a3f82] text-white"
                  onClick={handleSave}
                >
                  {isSubmitting ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Creating…</> : "Associate with deal"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
