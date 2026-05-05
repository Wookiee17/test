# Data Model: SAL-234 — Deal Header Company Quick Links

**Date**: 2026-04-29

---

## Entities Involved

### DealHeaderProps (updated interface)

```typescript
interface DealHeaderProps {
  // Existing props (unchanged)
  title: string;
  amount?: string | number;
  stage?: string;
  onToggleDetails?: () => void;
  crmRedirectUrl?: string;
  providerId?: string;

  // New props (all optional — header degrades gracefully if absent)
  companyName?: string | null;      // Display name of the first linked company
  companyDomain?: string | null;    // Domain for Clearbit logo + website link
  companyId?: string | null;        // Required for org chart navigation
  onOrgChartClick?: () => void;     // Callback — provided by DealView
}
```

**Validation rules**:
- If `companyName` is empty/null: hide company section entirely
- If `companyDomain` is empty/null: hide website link; hide org chart icon
- If `companyId` is empty/null: hide org chart icon (even if domain present)
- `onOrgChartClick` only called when both `companyId` and `companyDomain` are truthy

---

### Company (derived in DealView — no change to Deal type)

No TypeScript type changes required. The `Deal` interface already supports:
```typescript
companies?: { companyName: string; companyDomain: string; companyId: string }[];
Companies?: DealCompanyModel[];  // { CompanyName, CompanyDomain, CompanyId }
companyId?: string | null;       // top-level fallback
companyDomain?: string | null;   // top-level fallback
```

New derived variable in DealView:
```typescript
const orgChartCompanyName =
  deal?.companies?.[0]?.companyName ||
  deal?.Companies?.[0]?.CompanyName ||
  null;
```

---

## State Transitions

| Condition | Header Renders |
|-----------|---------------|
| No companies on deal | Deal name + stage only. No company section. |
| Company exists, domain present, id present | Logo + company name (left). Website link + org chart icon (right). |
| Company exists, domain present, id missing | Logo + company name (left). Website link (right). No org chart icon. |
| Company exists, domain missing | Company name only (left, no logo image — show initial fallback with generic styling). No website link. No org chart icon. |
| Logo image fails to load | `onError` replaces img with initial-letter span inside the same container. |

---

## Layout Contract

```
Deal Header (h-16, flex items-center justify-between)
├── LEFT: flex items-center gap-3
│   ├── Dollar icon badge (w-8 h-8)
│   ├── flex-col (deal name + stage)
│   │   ├── h2 font-semibold — deal name
│   │   └── Badge — stage (below deal name)
│   └── [IF companyName] separator + flex items-center gap-2
│       ├── img 24×24 rounded (Clearbit) OR initial-letter fallback
│       └── span font-semibold text-sm — company name (max-w truncated)
└── RIGHT: flex items-center gap-3
    ├── [IF companyDomain] Globe icon + domain link (text-xs, opens new tab)
    ├── [IF companyId && companyDomain] Network icon button (tooltip: "View Org Chart")
    ├── [IF amount] amount text
    ├── [IF crmRedirectUrl && providerId] CRM icon button
    └── [IF onToggleDetails] Info icon button
```
