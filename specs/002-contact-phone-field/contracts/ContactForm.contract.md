# Component Contract: ContactForm

**Purpose**: Form for adding and editing contacts, including phone field for P2

**Location**: `src/components/contact/ContactForm.tsx`

---

## Input Props

```typescript
interface ContactFormProps {
  mode: 'add' | 'edit';
  initialData?: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;  // NEW - for edit mode
    company?: string;
    title?: string;
    [key: string]: any;
  };
  onSubmit: (data: ContactFormData) => Promise<void>;
  onCancel?: () => void;
}

interface ContactFormData {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;  // NEW
  company?: string;
  title?: string;
}
```

---

## Form Fields

### Phone Field Specification

| Property | Value | Notes |
|----------|-------|-------|
| **Field Label** | "Phone Number" | Display above input |
| **Input Type** | tel | HTML tel type for mobile keyboards |
| **Placeholder** | "+1 (555) 123-4567 or 555-123-4567" | Guide user on acceptable formats |
| **Max Length** | 20 | Prevent overly long entries |
| **Required** | No | Optional field (like email) |
| **Validation** | Zod schema | See below |
| **Error Display** | Below field | Red error text in real-time |

### Validation Schema (Zod)

```typescript
const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => {
      if (!val) return true; // Optional
      const digitsOnly = val.replace(/\D/g, '');
      return digitsOnly.length >= 7;
    },
    { message: 'Phone number must contain at least 7 digits' }
  )
  .refine(
    (val) => {
      if (!val) return true;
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

const contactFormSchema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: phoneSchema, // NEW
  company: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
});
```

### Error Messages

| Validation | Error Message |
|-----------|---------------|
| Too few digits | "Phone number must contain at least 7 digits" |
| Invalid characters | "Phone number contains invalid characters" |
| Too long | "Phone number cannot exceed 20 characters" |

---

## Form Layout

### Field Order (Add and Edit modes)

```
1. First Name (required)
2. Last Name (required)
3. Email (optional)
4. Phone (NEW, optional)
5. Company (optional)
6. Title (optional)
[Buttons: Save, Cancel]
```

### Rendering Example

```typescript
<form onSubmit={handleSubmit(onSubmit)}>
  <div className="form-group">
    <label htmlFor="firstName">First Name</label>
    <Input {...register('firstName')} />
    {errors.firstName && <p className="error">{errors.firstName.message}</p>}
  </div>

  <div className="form-group">
    <label htmlFor="lastName">Last Name</label>
    <Input {...register('lastName')} />
    {errors.lastName && <p className="error">{errors.lastName.message}</p>}
  </div>

  <div className="form-group">
    <label htmlFor="email">Email</label>
    <Input type="email" {...register('email')} />
    {errors.email && <p className="error">{errors.email.message}</p>}
  </div>

  {/* NEW Phone Field */}
  <div className="form-group">
    <label htmlFor="phone">Phone Number</label>
    <Input
      id="phone"
      type="tel"
      placeholder="+1 (555) 123-4567 or 555-123-4567"
      maxLength={20}
      {...register('phone')}
    />
    {errors.phone && <p className="error">{errors.phone.message}</p>}
  </div>

  {/* Rest of form... */}
  <Button type="submit" disabled={isSubmitting}>
    {mode === 'add' ? 'Create Contact' : 'Save Changes'}
  </Button>
  {onCancel && <Button type="button" onClick={onCancel}>Cancel</Button>}
</form>
```

---

## Behavior

### Add Mode
- **Initial State**: Phone field empty
- **User Input**: Enter phone number (optional)
- **Validation**: Real-time as user types
- **Submit**: Include phone in API request (POST /contacts)
- **Success**: Navigate to contact detail page showing new phone

### Edit Mode
- **Initial State**: Phone field populated with existing phone value (if present)
- **User Input**: Modify or clear phone number
- **Validation**: Real-time as user types
- **Submit**: Include phone in API request (PATCH /contacts/{id})
- **Success**: Update contact detail page with new phone value

---

## Acceptance Criteria

- [ ] Phone field appears after email field in form
- [ ] Phone field has correct placeholder text
- [ ] Phone input has type="tel" for mobile keyboard support
- [ ] Max length attribute set to 20
- [ ] Validation runs in real-time as user types
- [ ] Error message displays below field when validation fails
- [ ] Error message clears when user fixes input
- [ ] Form submission prevented when phone validation fails
- [ ] Phone can be left empty (optional field)
- [ ] Phone can be cleared/removed in edit mode
- [ ] Phone value included in form submission data
- [ ] API request includes phone field
- [ ] Phone value updates display in ContactInfoCard after save

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty phone field | Accept (optional) |
| Only whitespace in phone | Treat as empty |
| Copy-paste phone with whitespace | Trim and validate |
| Phone format change during edit | Accept if valid format |
| User enters invalid then corrects | Show/hide error dynamically |
| Form submitted while validating | Prevent submission |

---

## Related Components

- **ContactInfoCard**: Displays saved phone in contact detail
- **Validation**: Zod schema (shared with ContactForm)
- **UI Components**: shadcn/ui Input (form field)
- **Form Framework**: React Hook Form

