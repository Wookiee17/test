# Data Model: Email Infinite Scroll Pagination

**Date**: 2026-02-27 | **Feature**: 1888-email-infinite-scroll

---

## API Response Shape (confirmed)

```typescript
// Response from F9F0A1B2 (contact emails) and C0A9B1D2 (company emails)
type EmailPageResponse = {
  emails: RawEmail[];   // array of email items for this page
  hasMore: boolean;     // true if more pages exist
};
```

---

## Core Email Entity (RawEmail — existing, extended)

```typescript
type RawEmail = {
  id?: string | number;             // primary identifier (used for dedup)
  Id?: string | number;
  microsoft_mail_id?: string | number;
  subject?: string;
  Subject?: string;
  title?: string;
  Topic?: string;
  from?: string;
  From?: string;
  sender?: string;
  Sender?: string;
  fromEmail?: string;
  fromEmailAddress?: string;
  to?: unknown;
  To?: unknown;
  receivedAt?: string;
  receivedDateTime?: string;        // ISO 8601 timestamp
  ReceivedDateTime?: string;
  sentAt?: string;
  sentOn?: string;
  createdAt?: string;
  CreatedDate?: string;
  preview?: string;                 // NEW: confirmed in API response (plain-text excerpt)
  bodyPreview?: string;
  BodyPreview?: string;
  body?: string;                    // full HTML body
  Body?: string;
  htmlBody?: string;
  textBody?: string;
  hasAttachments?: boolean;
  HasAttachments?: boolean;
  providerId?: string;              // UUID for provider icon
  providerid?: string;
  ProviderId?: string;
  provider?: { id?: string };
  replies?: RawEmail[];             // nested thread replies
} & Record<string, unknown>;
```

---

## Pagination State (new — per card instance)

```typescript
// Runtime state added to each card component
type PaginationState = {
  allEmails: RawEmail[];    // accumulated emails across all loaded pages
  page: number;             // next page number to fetch (starts at 1, increments after success)
  hasMore: boolean;         // mirrors API hasMore; false when no more pages
  isFetchingNextPage: boolean; // true while a page fetch is in-flight
  fetchError: string | null;   // error from most recent page fetch (initial or subsequent)
};
```

---

## Session Cache Entry (new — module-level Map)

```typescript
type CacheEntry = {
  emails: RawEmail[];   // all emails loaded so far
  page: number;         // next page to fetch (e.g. 3 means pages 1+2 are cached)
  hasMore: boolean;
};

// ContactEmailsCard:
const contactEmailCache = new Map<string, CacheEntry>();
// key: `${contactEmail}|${additionalEmails.sort().join(",")}`

// CompanyEmailsCard:
const companyEmailCache = new Map<string, CacheEntry>();
// key: domain string
```

---

## Query Parameters

```typescript
// Contact emails endpoint: F9F0A1B2
type ContactEmailQueryParams = {
  contactEmail: string;        // primary email (always required)
  contactEmails?: string;      // comma-separated additional emails (optional)
  page: number;                // 1-based page number
  pageSize: 20;                // fixed
};

// Company emails endpoint: C0A9B1D2
type CompanyEmailQueryParams = {
  domain: string;              // company domain (e.g. "acme.com")
  page: number;
  pageSize: 20;
};
```

---

## State Transitions

```
[IDLE]
  │ prop provided (email/domain)
  ▼
[LOADING_PAGE_1] ──── error ──▶ [ERROR_INITIAL]
  │ success                           │ retry
  ▼                                   │
[SHOWING_EMAILS]◀──────────────────────┘
  │ scroll near bottom + hasMore
  ▼
[LOADING_NEXT_PAGE]
  │ success         │ error
  ▼                 ▼
[SHOWING_EMAILS]  [ERROR_NEXT_PAGE] ── retry ──▶ [LOADING_NEXT_PAGE]
  │
  │ hasMore = false
  ▼
[ALL_LOADED]

[IDLE] → [EMPTY] when prop is missing or API returns 0 emails
```
