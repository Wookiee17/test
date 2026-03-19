# Quickstart: Org Chart Contact List

**Branch**: `001-org-chart-contact-list` | **Date**: 2026-03-18

---

## What's Being Built

A contact list panel that overlays the bottom-left of the org chart canvas (above the keyboard hints card), showing contacts fetched for the company's domain. Contacts are draggable onto the chart, with an inline confirmation card before adding.

---

## New Files to Create

```
src/components/company/orgChartComponents/
├── ContactListPanel.tsx       — Left panel UI (list + collapse toggle)
├── DropConfirmCard.tsx        — Inline confirm/cancel card shown on drop
└── hooks/
    └── useCompanyContacts.ts  — Fetch hook for GET /B2E74F1A
```

---

## Files to Modify

```
src/components/company/orgChartComponents/
├── VisualOrgChart.tsx   — Add ContactListPanel + DropConfirmCard overlays,
│                          wire HTML5 DnD drop handlers on canvas
└── OrgChart.tsx         — Pass domain + existingPersonEmails/ExternalIds
                           down to VisualOrgChart (if not already passed)
```

---

## Key Integration Points

### 1. Fetch Contacts
```ts
// hooks/useCompanyContacts.ts
const { contacts, isLoading, error } = useCompanyContacts(domain);
// Calls: GET ${API_BASE_URL}/B2E74F1A?domain={cleanedDomain}
// API_BASE_URL = config.apis.main (VITE_API_BASE_URL)
// Auth:  authToken header from localStorage
```

### 2. Panel Position in VisualOrgChart
```tsx
{/* Existing hint card — do NOT move */}
<div className="absolute bottom-4 left-4 z-30 ...">
  {/* • Drag to pan around ... */}
</div>

{/* NEW: Contact list panel above hint card */}
<ContactListPanel
  domain={domain}
  existingPersonEmails={existingEmailsSet}
  existingPersonExternalIds={existingExternalIdsSet}
  className="absolute bottom-[hint-card-height+2rem] left-4 z-30"
/>
```

### 3. Drag Start (in ContactListPanel row)
```tsx
<div
  draggable
  onDragStart={(e) => {
    e.dataTransfer.setData('application/json', JSON.stringify(contact));
    e.dataTransfer.effectAllowed = 'copy';
  }}
>
  {contact.name}
</div>
```

### 4. Drop on Canvas (in VisualOrgChart)
```tsx
// On the canvas overlay div:
onDrop={(e) => {
  const contact = JSON.parse(e.dataTransfer.getData('application/json'));
  const targetNode = getNodeAtPosition(e.clientX, e.clientY);
  if (!targetNode) return;
  if (isDuplicate(contact, data)) {
    toast({ title: 'Already in chart' });
    return;
  }
  setDropConfirm({ isVisible: true, contact, targetNode, dropX: e.clientX, dropY: e.clientY });
}}
```

### 5. Confirm Drop → Add Person
```tsx
// In DropConfirmCard onConfirm:
await addPerson({
  fullName: contact.name,
  title: '',
  email: contact.email,
  linkedInUrl: contact.linkedin,
  managerId: dropConfirm.targetNode.id,
}, domain);
setDropConfirm({ isVisible: false, ... });
```

---

## Dev Server
```bash
npm run dev        # localhost:3000
```

Navigate to any company → Org Chart tab to see the panel.
