# Quick Reference: Header Font Size Standardization

**One-Pager for Developers**

---

## What This Feature Does

Changes all list view sidebar headers from 12px (`text-xs`) to 20px (`text-[20px]`) for improved readability and consistent visual hierarchy.

---

## Key Code Locations

### Pattern to Find
```typescript
<h2 className="text-xs font-semibold">...
```

### Pattern to Replace With
```typescript
<h2 className="text-[20px] font-semibold">...
```

---

## All 12 Files Changed

```
src/components/company/CompanyListSimple.tsx         (line ~771)
src/components/contact/ContactListSimple.tsx          (line ~614)
src/components/meetings/MeetingList.tsx               (line ~568)
src/components/deal/DealList.tsx                     (line ~207)
src/components/playbooks/PlaybookList.tsx             (line ~78)
src/components/emailTemplates/EmailTemplateList.tsx   (line ~44)
src/components/customer/CustomerList.tsx              (line ~75)
src/components/files/FilesPageView.tsx                (line ~406)
src/components/action/ActionList.tsx                  (line ~310)
src/components/battleCardTemplate/BattleCardTemplateList.tsx (line ~63)
src/components/myintegrations/MyIntegrationList.tsx  (lines ~55, ~89)
src/components/dms/DMList.tsx                        (line ~94)
```

---

## Testing Commands

```bash
# Build to verify no errors
npm run build

# Or if using bun
bun run build
```

---

## Rollback

If needed, revert any file:
```typescript
// Change this BACK to:
<h2 className="text-xs font-semibold">Header Name</h2>
```

---

## Related Files

- All list view components in `src/components/*`
- Headers use `h2` with `font-semibold`
- Container: `p-4 flex justify-between items-center`
