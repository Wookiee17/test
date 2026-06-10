import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Deal } from "@/types"

interface Props {
  deal: Deal
  onContactClick?: (id: string, name: string, email?: string) => void
}

interface ContactRow {
  id: string
  name: string
  title: string
  company: string
  email: string
}

function extractContacts(deal: Deal): ContactRow[] {
  const seen = new Set<string>()
  const rows: ContactRow[] = []

  const companyName =
    deal.companies?.[0]?.companyName ||
    deal.Companies?.[0]?.CompanyName ||
    ""

  const add = (id: string, name: string, title = "", email = "", company = companyName) => {
    if (!id || seen.has(id)) return
    seen.add(id)
    rows.push({ id, name: name.trim() || "—", title, email, company })
  }

  ;(deal.Contacts || []).forEach((c) =>
    add(c.ContactId, c.ContactName, "", c.ContactEmail, companyName)
  )
  ;(deal.contacts || []).forEach((c) => {
    const id = c.id || (c as any).contactId || ""
    const name =
      (c as any).contactName ||
      `${(c as any).firstName || ""} ${(c as any).lastName || ""}`.trim()
    const email = (c as any).contactEmail || (c as any).email || ""
    add(id, name, "", email, companyName)
  })
  ;(deal.crmContacts || []).forEach((c) =>
    add(c.id || "", c.name || "", "", "", companyName)
  )

  return rows
}

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ").filter(Boolean)
  const text = parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : (parts[0]?.[0] || "?").toUpperCase()

  return (
    <div className="w-9 h-9 rounded-full bg-[#444791]/15 text-[#444791] flex items-center justify-center text-xs font-bold shrink-0">
      {text}
    </div>
  )
}

export function DealContactsCard({ deal, onContactClick }: Props) {
  const contacts = extractContacts(deal)

  return (
    <Card>
      <CardHeader className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Deal Contacts</h3>
          {contacts.length > 0 && (
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {contacts.length}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-3 pt-0">
        {contacts.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No contacts linked to this deal.
          </p>
        ) : (
          <div className="space-y-1">
            {contacts.map((c) => (
              <div
                key={c.id}
                onClick={() => onContactClick?.(c.id, c.name, c.email)}
                className="flex items-center gap-2.5 px-2 py-2.5 rounded-lg hover:bg-muted/40 transition-colors cursor-pointer"
              >
                <Initials name={c.name} />
                <div className="flex-1 min-w-0">
                  {/* Name */}
                  <div className="text-xs font-semibold text-foreground truncate">
                    {c.name}
                  </div>
                  {/* Title */}
                  {c.title ? (
                    <div className="text-[11px] text-muted-foreground truncate">
                      {c.title}
                    </div>
                  ) : (
                    <div className="text-[11px] text-muted-foreground/40 truncate">—</div>
                  )}
                  {/* Company Name */}
                  {c.company && (
                    <div className="text-[11px] text-muted-foreground/70 truncate">
                      {c.company}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
