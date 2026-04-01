# Data Model: Contact Phone Field

**Feature**: Contact Phone Field
**Version**: 1.0
**Created**: 2026-03-31

---

## Entity: Contact

The Contact entity already exists in the SalesLife system. This feature adds phone display and editing capabilities to the existing Contact data model.

### Contact Fields (Relevant to This Feature)

| Field | Type | Nullable | Max Length | Notes |
|-------|------|----------|------------|-------|
| id | string (UUID) | No | - | Primary key |
| firstName | string | No | 100 | Contact first name |
| lastName | string | No | 100 | Contact last name |
| email | string | Yes | 255 | Contact email address |
| **phone** | **string** | **Yes** | **20** | **Contact phone number (FEATURE FOCUS)** |
| company | string | Yes | 255 | Associated company |
| title | string | Yes | 100 | Job title |
| createdAt | ISO 8601 datetime | No | - | Record creation timestamp |
| updatedAt | ISO 8601 datetime | No | - | Last modification timestamp |

### Phone Field Specifications

**Data Type**: String (text)

**Nullable**: Yes (phone is optional, like email)

**Format**:
- Accepts common international formats:
  - +1-555-123-4567 (with country code)
  - (555) 123-4567 (US format with parentheses)
  - 555-123-4567 (standard US format)
  - 555.123.4567 (dot-separated)
  - 5551234567 (no separators)
  - +1 (555) 123-4567 (mixed format)

**Validation Rules**:
- Minimum length: 7 characters (for valid phone numbers)
- Maximum length: 20 characters (international with country code)
- Must contain at least one digit
- Allowed characters: digits (0-9), plus (+), hyphens (-), spaces ( ), parentheses ( ), periods (.)
- Leading/trailing whitespace stripped on save

**Display Format**:
- Display as entered (no reformatting)
- If null/empty: hide field or show placeholder

**API Contract**:
- GET /contacts/{id} → Returns phone field in response (already supported)
- PATCH /contacts/{id} → Accepts phone field in request body (already supported)
- POST /contacts → Accepts phone field in request body (already supported)

---

## UI Component Data Requirements

### ContactInfoCard Component

**Input Data**:
```typescript
interface ContactInfo {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;  // NEW - from Contact entity
  company?: string;
  title?: string;
}
```

**Phone Display Logic**:
- If phone is null/empty → Hide phone field (preferred) or show "No phone number"
- If phone has value → Display with phone icon (lucide-react: Phone icon)
- Format: Show as-is (no reformatting)
- Styling: Match email field styling (same icon size, spacing, text color)

**Component Structure**:
```
ContactInfoCard
├── Name (firstName + lastName)
├── Title
├── Email (if present)
├── Phone (NEW - if present)
├── Company
└── [Other fields...]
```

### ContactForm Component

**Form Fields** (React Hook Form):
```typescript
interface ContactFormData {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;  // NEW - form field for P2
  company?: string;
  title?: string;
}
```

**Phone Input Field (P2)**:
- **Type**: text input
- **Placeholder**: "+1 (555) 123-4567 or 555-123-4567"
- **Validation**: Zod schema validates format
- **Max length**: 20 characters
- **Required**: No (optional field)
- **Error message**: "Enter a valid phone number (e.g., +1 (555) 123-4567)"
- **Clear button**: Support clearing/removing phone number
- **Styling**: Match existing form field styling (use shadcn/ui Input component)

---

## Zod Validation Schema

```typescript
const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => {
      if (!val) return true; // Optional field
      // Must contain at least 7 digits and allowed special chars
      const digitsOnly = val.replace(/\D/g, '');
      return digitsOnly.length >= 7;
    },
    { message: 'Phone number must contain at least 7 digits' }
  )
  .refine(
    (val) => {
      if (!val) return true;
      // Only allow: digits, +, -, spaces, parentheses, periods
      return /^[\d+\-() .]*$/.test(val);
    },
    { message: 'Phone number contains invalid characters' }
  )
  .refine(
    (val) => {
      if (!val) return true;
      return val.length <= 20;
    },
    { message: 'Phone number cannot exceed 20 characters' }
  );

// Usage in ContactForm schema:
const contactFormSchema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: phoneSchema,  // NEW
  company: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
});
```

---

## State Transitions

### Contact Display Lifecycle

```
1. Load Contact (API GET /contacts/{id})
   ├─ Success (200) → Display contact with phone (if present)
   ├─ Not Found (404) → Show "No data found for Contact" (existing NotFoundState)
   └─ Error → Show error message (existing error handling)

2. View Contact Details
   ├─ Phone present → Display with phone icon
   └─ Phone empty/null → Hide phone field

3. Edit Contact
   ├─ Open form with existing phone value
   ├─ Modify phone field
   ├─ Submit
   └─ Success (200) → Update contact display with new phone
```

---

## Related Entities & Components

- **Contact** (backend): Primary entity with phone field
- **ContactInfoCard**: Displays contact summary (P1 - show phone)
- **ContactForm**: Form for Add/Edit contact (P2 - edit phone)
- **ContactDetailsCard**: Sub-component showing detailed contact info
- **Phone Icon**: Lucide React Phone component

---

## Assumptions

1. **Phone field already exists in API**: No schema migration needed
2. **Single phone field per contact**: Not supporting multiple phone numbers
3. **No phone reformatting**: System accepts and displays phone as entered
4. **Nullable field**: Phone is optional like email
5. **No phone type metadata**: System doesn't distinguish between mobile/home/work
6. **Standard character set**: Letters, numbers, +, -, (, ), . and spaces only
7. **Existing form framework**: Uses React Hook Form + Zod (already in stack)

---

## Edge Cases & Error Handling

| Scenario | Handling |
|----------|----------|
| Phone is null | Hide phone field in display; form field empty on edit |
| Phone is empty string "" | Treat as null (hide/empty) |
| Phone contains only special chars | Validation error: "must contain at least 7 digits" |
| Phone exceeds 20 chars | Truncated in form input; validation error prevents save |
| User clears phone field | Save with null/empty value to API |
| Invalid characters entered | Real-time validation error below field |
| Phone saved successfully | Display immediately in ContactInfoCard; cache updated |
| API returns 404 | Show NotFoundState (existing component) |

---

## Performance Considerations

- **Display**: Phone field renders in <200ms (simple text field, no API calls)
- **Form submission**: Phone validation runs client-side (<50ms), doesn't block form
- **Persistence**: Phone field saved with contact (no separate API call)
- **Caching**: Phone updates reflected in IndexedDB cache via TanStack Query

