# Data Model: KB URL Management & Org Chart Source Tracking

**Date**: 2026-04-08 | **Branch**: `001-kb-urls-orgchart-source`

## Entities

### KB Uploaded URL

Represents a URL submitted to the knowledge base for AI processing.

**Fields**:

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Unique identifier for the uploaded URL (e.g., `76f6619c-15b9-4241-b11c-ea89e5e18c04`) |
| `url` | `string` | The submitted URL value |

**API Operations**:

| Operation | Endpoint | Method | Request | Response |
|-----------|----------|--------|---------|----------|
| List all URLs | `GET /A2C4E6F8` | GET | Headers: `authToken`, `accept: application/json` | Array of `{ id, url, ... }` |
| Delete URL | `DELETE /B3D5F7A9/{urlId}` | DELETE | Headers: `authToken`, `accept: application/json` | Success/error status |

**Base URL**: `GoLang_API_BASE_URL2` (same as existing KB endpoints `E5F6A7B8`, `A1B2C3D4`)

**State Transitions**:
```
[URL Submitted] → [Listed in URL list] → [Deleted by user]
```

### Org Chart Contact Source

A metadata field added to org chart contact payloads tracking how the contact was added.

**Source Values**:

| Value | Trigger Action | Endpoint | Code Location |
|-------|----------------|----------|---------------|
| `"My Contact"` | Drag & drop from contacts sidebar to My Org Chart | `3F53259B` (POST) | `VisualOrgChart.tsx:1645` |
| `"My Contact"` | "Add to My Org Chart" button on contact detail page | `3F53259B` (POST) | `ContactTabularView.tsx:1233` |
| `"Manual"` | Add person via add icon/modal on org chart toolbar | `3F53259B` (POST) | `OrgChart.tsx:2270` |
| `"Default Org Chart"` | Add from default org chart view (person popup "Add to My Org Chart") | `3F53259B` (POST) | `OrgChart.tsx:1252` |
| `"Default Org Chart"` | Drag & drop to default org chart | `87B71232` (POST) | `VisualOrgChart.tsx:1645` |

**Modified Payloads**:

#### Add to My Org Chart (POST `3F53259B`)

```typescript
// Current payload
{
  domain, fullName, email, phoneNumber, linkedInUrl,
  managerId, title, companyId, isAlumni, role?, persona?
}

// New payload (add source field)
{
  domain, fullName, email, phoneNumber, linkedInUrl,
  managerId, title, companyId, isAlumni, role?, persona?,
  source: "My Contact" | "Manual" | "Default Org Chart"  // NEW
}
```

#### Add to Default Org Chart (POST `87B71232`)

```typescript
// Current payload
{
  domain, fullName, linkedInUrl, title, companyId, managerId?
}

// New payload (add source field)
{
  domain, fullName, linkedInUrl, title, companyId, managerId?,
  source: "Default Org Chart"  // NEW — always this value for default org
}
```

#### Edit My Org Chart Contact (PATCH `17DE284B`)

```typescript
// Current payload
{
  id, domain, fullName, email, phoneNumber, linkedInUrl, managerId, title
}

// New payload (add source field)
{
  id, domain, fullName, email, phoneNumber, linkedInUrl, managerId, title,
  source: string  // NEW — preserve existing source value from person data
}
```

#### Add from Contact Page (POST `3F53259B`)

```typescript
// Current payload
{
  domain, fullName, linkedInUrl, managerId, title, contactId, companyId
}

// New payload (add source field)
{
  domain, fullName, linkedInUrl, managerId, title, contactId, companyId,
  source: "My Contact"  // NEW — always this value from contact page
}
```

## Relationships

```
KB Group (existing) ──has many──▶ KB Uploaded URLs
                                    │
                                    └── Listed via GET /A2C4E6F8
                                    └── Deleted via DELETE /B3D5F7A9/{urlId}

Org Chart Contact (existing) ──has one──▶ source (string field)
                                           │
                                           └── Set on ADD (POST 3F53259B / 87B71232)
                                           └── Preserved on EDIT (PATCH 17DE284B)
```

## No New TypeScript Types Required

- KB URL list: Use inline type or simple interface in the component (e.g., `{ id: string; url: string }[]`)
- Org Chart source: String literal added to existing payload objects — no new type needed since `source` is just a field on the API payload, not stored in client-side state
