import { Building2, Globe } from "lucide-react"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Deal } from "@/types"

interface Props {
  deal: Deal
  onCompanyClick?: (id: string, name: string, domain?: string) => void
}

export function DealAccountCard({ deal, onCompanyClick }: Props) {
  const name =
    deal.companies?.[0]?.companyName ||
    deal.Companies?.[0]?.CompanyName ||
    (deal as any).companyName ||
    null

  const domain =
    deal.companies?.[0]?.companyDomain ||
    deal.Companies?.[0]?.CompanyDomain ||
    (deal as any).companyDomain ||
    null

  const id =
    deal.companies?.[0]?.companyId ||
    deal.Companies?.[0]?.CompanyId ||
    (deal as any).companyId ||
    null

  const initials = name
    ? name.split(" ").filter(Boolean).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()
    : "?"

  const handleClick = () => {
    if (onCompanyClick && id && name) onCompanyClick(id, name, domain ?? undefined)
  }

  return (
    <Card>
      <CardHeader className="p-3 pb-2">
        <h3 className="text-sm font-semibold text-foreground">Account</h3>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        {!name && !domain ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No account linked to this deal.
          </p>
        ) : (
          <div
            className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20 cursor-pointer hover:bg-muted/40 transition-colors"
            onClick={handleClick}
          >
            {/* Logo / initials */}
            <div className="w-10 h-10 rounded-lg bg-[#444791]/10 border border-[#444791]/20 flex items-center justify-center shrink-0">
              <span className="text-[13px] font-bold text-[#444791]">{initials}</span>
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              {name && (
                <div className="text-sm font-semibold text-foreground truncate">{name}</div>
              )}
              {domain && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                  <Globe className="w-3 h-3 shrink-0" />
                  {domain}
                </div>
              )}
            </div>

            <Building2 className="w-4 h-4 text-muted-foreground/40 shrink-0" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
