import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Deal } from "@/types"

interface Props {
  deal: Deal
}

interface ContactRow {
  id: string
  name: string
  title: string
  company: string
}

function extractContacts(deal: Deal): ContactRow[] {
  const seen = new Set<string>()
  const rows: ContactRow[] = []

  const companyName =
    deal.companies?.[0]?.companyName ||
    deal.Companies?.[0]?.CompanyName ||
    ""

  const add = (id: string, name: string, title = "", company = companyName) => {
    if (!id || seen.has(id)) return
    seen.add(id)
    rows.push({ id, name: name.trim() || "—", title, company })
  }

  ;(deal.Contacts || []).forEach((c) =>
    add(c.ContactId, c.ContactName, "", companyName)
  )
  ;(deal.contacts || []).forEach((c) => {
    const id = c.id || (c as any).contactId || ""
    const name =
      (c as any).contactName ||
      `${(c as any).firstName || ""} ${(c as any).lastName || ""}`.trim() ||
      ""
    add(id, name, "", companyName)
  })
  ;(deal.crmContacts || []).forEach((c) =>
    add(c.id || "", c.name || "", "", companyName)
  )

  return rows
}

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ").filter(Boolean)
  const text = parts.length >= 2
    ? parts[0][0] + parts[parts.length - 1][0]
    : (parts[0]?.[0] || "?")
  return (
    <div className="w-8 h-8 rounded-full bg-[#444791]/15 text-[#444791] flex items-center justify-center text-[11px] font-bold shrink-0 uppercase">
      {text}
    </div>
  )
}

export function DealContactsCard({ deal }: Props) {
  const contacts = extractContacts(deal)

  return (
    <Card>
      <CardHeader className="p-3 pb-2">
        <h3 className="text-sm font-semibold text-foreground">
          Deal Contacts
          {contacts.length > 0 && (
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              {contacts.length}
            </span>
          )}
        </h3>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        {contacts.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No contacts linked to this deal.</p>
        ) : (
          <div className="space-y-1">
            {contacts.map((c) => (
              <div key={c.id} className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-muted/40 transition-colors">
                <Initials name={c.name} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-foreground truncate">{c.name}</div>
                  {c.title && (
                    <div className="text-[11px] text-muted-foreground truncate">{c.title}</div>
                  )}
                  {c.company && (
                    <div className="text-[11px] text-muted-foreground/70 truncate">{c.company}</div>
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
