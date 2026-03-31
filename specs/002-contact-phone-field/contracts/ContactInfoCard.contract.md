# Component Contract: ContactInfoCard

**Purpose**: Display contact summary information including phone number

**Location**: `src/components/contact/cards/ContactDetailsCard.tsx` or similar

---

## Input Props

```typescript
interface ContactInfoCardProps {
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;  // NEW - phone field
    company?: string;
    title?: string;
    [key: string]: any; // Other fields
  };
}
```

---

## Output (Rendered UI)

### Display Structure

```
┌─────────────────────────────────────────┐
│ Contact Information                     │
├─────────────────────────────────────────┤
│ Name: John Doe                          │
│ Title: Sales Manager                    │
│ 📧 john@example.com                     │
│ 📞 +1 (555) 123-4567                    │
│ Company: Acme Corp                      │
└─────────────────────────────────────────┘
```

### Rendering Rules

1. **Phone Field Display**:
   - **When phone has value**: Render with phone icon (lucide-react Phone component)
   - **When phone is null/empty**: Hide field entirely (don't render)
   - **Formatting**: Display as entered (no reformatting)
   - **Icon**: Phone icon (lucide-react) at `w-4 h-4` size, text-slate-500 color
   - **Styling**: Match email field styling (gap-2 flex layout, same font size, color)

2. **Icon Styling** (matching email):
   ```typescript
   <div className="flex items-center gap-2">
     <Phone className="w-4 h-4 text-slate-500" />
     <span className="text-sm text-slate-900">{contact.phone}</span>
   </div>
   ```

3. **Field Order** (suggested):
   - Name
   - Title
   - Email (if present)
   - **Phone (NEW - if present)**
   - Company
   - Other fields

---

## Acceptance Criteria

- [ ] Phone field renders when contact.phone has value
- [ ] Phone field hidden when contact.phone is null/empty/undefined
- [ ] Phone icon displays with correct size (4x4) and color (slate-500)
- [ ] Phone text and icon are flex-aligned (centered vertically)
- [ ] Spacing matches email field (gap-2 between icon and text)
- [ ] No console errors when phone is missing or null
- [ ] Phone displays as entered (no formatting/transformation)

---

## Edge Cases

| Case | Handling |
|------|----------|
| phone is undefined | Don't render field |
| phone is empty string "" | Don't render field |
| phone is null | Don't render field |
| phone is whitespace only | Don't render field |
| phone with special characters | Display as-is |
| phone exceeds card width | Wrap text or use overflow-hidden (consistent with email) |

---

## Related Components

- **ContactForm**: Form for editing phone (separate contract)
- **Icon Library**: lucide-react (Phone component)
- **Styling**: Tailwind CSS (existing utilities: flex, items-center, gap-2, text-sm, text-slate-500/900)

