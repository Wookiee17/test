# Quick Start: Contact Phone Field

**Feature**: Contact Phone Field Display and Editing
**Branch**: `002-contact-phone-field`
**Time**: ~2-3 hours implementation + testing

---

## Overview

This feature adds phone number display and editing to the Contact feature. User Story 1 (P1) displays phone numbers in the Contact Information card. User Story 2 (P2) enables editing phone numbers in Add Contact and Edit Contact forms.

No API changes required—the phone field already exists in the Contact schema.

---

## Implementation Checklist

### User Story 1: Display Phone in Contact Information Card (P1)

#### Task 1: Update ContactInfoCard Component
**File**: `src/components/contact/cards/ContactDetailsCard.tsx` or similar info display component

**Changes**:
1. Import phone icon from lucide-react:
   ```typescript
   import { Mail, Phone } from 'lucide-react';
   ```

2. Add phone field to the component's contact data display:
   ```typescript
   // Existing structure:
   <div>
     <div className="flex items-center gap-2">
       <Mail className="w-4 h-4 text-slate-500" />
       <span>{contact.email}</span>
     </div>
   </div>

   // Add phone field below email:
   {contact.phone && (
     <div className="flex items-center gap-2">
       <Phone className="w-4 h-4 text-slate-500" />
       <span>{contact.phone}</span>
     </div>
   )}
   ```

3. Style to match email display (same spacing, font, icon size)

**Testing**:
- Navigate to `/c/{contact-id}` with a contact that has a phone number
- Verify phone appears with phone icon below email
- Navigate to `/c/{contact-id-no-phone}` with a contact without phone
- Verify phone field doesn't display

---

### User Story 2: Enable Phone Editing in Forms (P2)

#### Task 2: Create Phone Validation Schema
**File**: `src/components/contact/hooks/useContactForm.ts` or contact form validation file

**Add Zod validation** (if not already present):
```typescript
import { z } from 'zod';

const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => {
      if (!val) return true; // Optional field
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

// Add to existing form schema:
const contactFormSchema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: phoneSchema, // NEW
  company: z.string().optional().or(z.literal('')),
  title: z.string().optional().or(z.literal('')),
});
```

#### Task 3: Add Phone Input to ContactForm
**File**: `src/components/contact/ContactForm.tsx`

**Changes**:
1. Import phone input field (use shadcn/ui Input):
   ```typescript
   import { Input } from '@/components/ui/input';
   ```

2. Add phone field to form (after email field):
   ```typescript
   <div className="form-group">
     <label htmlFor="phone" className="block text-sm font-medium">
       Phone Number
     </label>
     <Input
       id="phone"
       type="tel"
       placeholder="+1 (555) 123-4567 or 555-123-4567"
       {...register('phone')}
       className="mt-2"
     />
     {errors.phone && (
       <p className="text-red-600 text-sm mt-1">{errors.phone.message}</p>
     )}
   </div>
   ```

3. Ensure form includes phone in submission:
   ```typescript
   const onSubmit = async (data) => {
     // data.phone will be included
     await api.updateContact({ ...data, phone: data.phone });
   };
   ```

**Testing**:
- Open Add Contact form (`/add-contact` or form modal)
- Verify phone field appears with placeholder
- Enter valid phone: "+1 (555) 123-4567"
- Submit form and verify phone appears in Contact Information card
- Edit existing contact (`/c/{id}/edit` or edit modal)
- Modify phone number and verify update displays
- Try invalid phone and verify error message
- Clear phone field and verify it can be saved as empty

---

## Manual Testing Scenarios

### Scenario 1: View Contact with Phone
1. Navigate to a contact detail page with existing phone number
2. **Expected**: Phone displays in Contact Information card with phone icon
3. **Verify**: Icon and text are properly aligned, match email styling

### Scenario 2: View Contact without Phone
1. Navigate to a contact detail page without phone number
2. **Expected**: Phone field is not displayed (no "empty" placeholder)
3. **Verify**: Contact info card shows only other fields (name, email, company, etc.)

### Scenario 3: Add Contact with Phone
1. Click "Add Contact" button
2. Fill form: First name, Last name, Email, Phone
3. Enter phone: "(555) 123-4567"
4. Click "Save" or "Create"
5. **Expected**: Contact created, detail page shows phone in Contact Information card
6. **Verify**: Phone displays correctly

### Scenario 4: Edit Contact Phone
1. Navigate to existing contact detail page
2. Click "Edit Contact" button/link
3. Modify phone field: Change to "+1-800-555-0123"
4. Click "Save"
5. **Expected**: Contact updated, detail page displays new phone number
6. **Verify**: Update reflected immediately in Contact Information card

### Scenario 5: Remove Phone from Contact
1. Navigate to contact with phone
2. Click "Edit Contact"
3. Clear phone field (delete all text)
4. Click "Save"
5. **Expected**: Contact saved, phone field no longer displays in Contact Information card
6. **Verify**: Phone field removed from display

### Scenario 6: Invalid Phone Format
1. Open Add or Edit Contact form
2. Enter invalid phone: "abc" or "123" (too short)
3. Click "Save"
4. **Expected**: Form validation error displays: "Phone number must contain at least 7 digits"
5. **Verify**: Form submission prevented; user can fix and retry

### Scenario 7: Phone with Special Characters
1. Open Add or Edit Contact form
2. Enter phone: "555-123-4567" or "+1 (555) 123-4567" or "555.123.4567"
3. Click "Save"
4. **Expected**: All formats accepted and saved as-entered
5. **Verify**: Phone displays exactly as user entered it

---

## E2E Test Scenarios (Playwright)

Create tests in `tests/e2e/` or equivalent:

```typescript
test('P1: Contact detail displays phone number with icon', async ({ page }) => {
  // Assume contact with ID 'contact-123' has phone: "+1-555-123-4567"
  await page.goto('/c/contact-123');

  // Verify phone displays in Contact Information card
  await expect(page.getByText('+1-555-123-4567')).toBeVisible();

  // Verify phone icon is present
  const phoneIcon = page.locator('svg').filter({ has: page.locator('[data-icon="phone"]') });
  await expect(phoneIcon).toBeVisible();
});

test('P1: Contact detail hides phone when not present', async ({ page }) => {
  // Assume contact with ID 'contact-456' has no phone (null/empty)
  await page.goto('/c/contact-456');

  // Verify phone field is not displayed
  await expect(page.getByLabel(/phone/i)).not.toBeVisible();
});

test('P2: Add contact with phone number', async ({ page }) => {
  await page.goto('/contacts/add'); // Or modal trigger

  // Fill form
  await page.fill('[id="firstName"]', 'John');
  await page.fill('[id="lastName"]', 'Doe');
  await page.fill('[id="email"]', 'john@example.com');
  await page.fill('[id="phone"]', '(555) 123-4567');

  // Submit
  await page.click('button:has-text("Save")');

  // Verify contact created and phone displays
  await expect(page.getByText('(555) 123-4567')).toBeVisible();
});

test('P2: Edit contact phone number', async ({ page }) => {
  // Open contact with existing phone
  await page.goto('/c/contact-123/edit'); // Or edit modal

  // Modify phone field
  const phoneInput = page.locator('[id="phone"]');
  await phoneInput.fill('');
  await phoneInput.fill('+1-800-555-0123');

  // Submit
  await page.click('button:has-text("Save")');

  // Verify contact updated
  await expect(page.getByText('+1-800-555-0123')).toBeVisible();
});

test('P2: Phone field validation - too short', async ({ page }) => {
  await page.goto('/contacts/add');

  // Fill form with invalid phone
  await page.fill('[id="firstName"]', 'Jane');
  await page.fill('[id="lastName"]', 'Smith');
  await page.fill('[id="phone"]', '123'); // Too short

  // Try to submit
  await page.click('button:has-text("Save")');

  // Verify error message
  await expect(page.getByText(/at least 7 digits/i)).toBeVisible();

  // Verify form not submitted
  await expect(page).not.toHaveURL(/\/c\//);
});

test('P2: Phone field accepts multiple formats', async ({ page }) => {
  const phoneFormats = [
    '5551234567',
    '555-123-4567',
    '(555) 123-4567',
    '+1-555-123-4567',
    '+1 (555) 123-4567',
    '555.123.4567',
  ];

  for (const phone of phoneFormats) {
    await page.goto('/contacts/add');
    await page.fill('[id="firstName"]', 'Test');
    await page.fill('[id="lastName"]', 'User');
    await page.fill('[id="phone"]', phone);
    await page.click('button:has-text("Save")');

    // Verify phone displays as entered
    await expect(page.getByText(phone)).toBeVisible();

    // Navigate back to list
    await page.goto('/c/');
  }
});
```

---

## Build & Verification

```bash
# Type check
npx tsc --noEmit

# Build
npm run build

# Run E2E tests (if created)
npm run test:e2e

# Visual verification in dev
npm run dev
# Navigate to /c/{contact-id} and /contacts/add
```

---

## Success Criteria Verification

- ✅ **SC-001**: Phone displays in Contact Information card for 100% of contacts with phone data
  - *Verify*: Check multiple contacts with phone; all display it

- ✅ **SC-002**: Users can add/edit phone in forms without external tools
  - *Verify*: Create contact with phone; edit existing contact phone

- ✅ **SC-003**: Validation provides feedback within 1 second
  - *Verify*: Enter invalid phone; error appears immediately

- ✅ **SC-004**: Phone changes persist through save/refresh
  - *Verify*: Edit phone, save, refresh page; phone still displays

- ✅ **SC-005**: Phone field UI matches email styling
  - *Verify*: Compare phone and email display; visual consistency

---

## Rollout

1. Complete P1 (display phone) and P2 (edit phone) implementation
2. Run manual test scenarios above
3. Run E2E tests
4. Fix any bugs reported
5. Commit to `002-contact-phone-field` branch
6. Create pull request for review
7. QA testing and verification
8. Merge to `main` branch

