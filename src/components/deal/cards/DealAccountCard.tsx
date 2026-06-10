import { Building2 } from "lucide-react"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { Deal } from "@/types"

interface Props {
  deal: Deal
}

export function DealAccountCard({ deal }: Props) {
  const name =
    deal.companies?.[0]?.companyName ||
    deal.Companies?.[0]?.CompanyName ||
    null

  const domain =
    deal.companies?.[0]?.companyDomain ||
    deal.Companies?.[0]?.CompanyDomain ||
    (deal as any).companyDomain ||
    null

  return (
    <Card>
      <CardHeader className="p-3 pb-2">
        <h3 className="text-sm font-semibold text-foreground">Account</h3>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        {!name && !domain ? (
          <p className="text-xs text-muted-foreground text-center py-4">No account linked to this deal.</p>
        ) : (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-muted/40 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              {name && (
                <div className="text-xs font-semibold text-foreground truncate">{name}</div>
              )}
              {domain && (
                <div className="text-[11px] text-muted-foreground truncate">{domain}</div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
