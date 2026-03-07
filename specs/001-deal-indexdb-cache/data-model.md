# Data Model: IndexedDB Listing Page Cache (All Pages)

**Date**: 2026-03-06 | **Branch**: `001-deal-indexdb-cache`

## Entities

### DealCacheRecord (IndexedDB `deal_cache` store) — EXISTS

Each record represents one section of one deal's cached data.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key. Composite format: `${dealId}_${sectionType}` |
| `data` | `DealSectionCacheData` | Wrapper containing the cached payload and metadata |

#### DealSectionCacheData (nested in `data` field)

| Field | Type | Description |
|-------|------|-------------|
| `dealId` | `string` | The deal identifier this cache belongs to |
| `sectionType` | `DealCacheSectionType` | Which section of the deal page |
| `payload` | `unknown` | The raw API response data for this section |
| `timestamp` | `number` | Unix ms when this cache was written |

#### DealCacheSectionType (union type)

| Value | API Endpoint | Maps to DealView State |
|-------|-------------|----------------------|
| `"deal_details"` | `/59FB2AB1` | `deal` (Deal object) |
| `"deal_activities"` | `/8BDAE210` | `activities` (DealActivity[]) |
| `"deal_events"` | `/9680E076` | `dealEvents` (DealEvent[]) |
| `"people_you_know"` | `/43EDAF7F` | `peopleYouKnow` (PeopleYouKnowPerson[]) |
| `"people_you_should_know"` | `/87D072DB` | `peopleYouShouldKnow` (KeyPersonnel[]) |
| `"suggested_people_from_org"` | `/746D8EEF` | `suggestedPeopleFromOrg` (KeyPersonnel[]) |
| `"contact_activities"` | `/E15F0749` | `contactActivities` (ContactActivitiesMap) |

---

### MeetingCacheRecord (IndexedDB `meeting_cache` store) — EXISTS

Each record represents one section of one meeting's cached data.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key. Composite format: `${meetingId}_${sectionType}` |
| `data` | `MeetingSectionCacheData` | Wrapper containing the cached payload and metadata |

#### MeetingSectionCacheData (nested in `data` field)

| Field | Type | Description |
|-------|------|-------------|
| `meetingId` | `string` | The meeting identifier this cache belongs to |
| `sectionType` | `MeetingCacheSectionType` | Which section of the meeting page |
| `payload` | `unknown` | The raw API response data for this section |
| `timestamp` | `number` | Unix ms when this cache was written |

#### MeetingCacheSectionType (union type)

| Value | API Endpoint | Description |
|-------|-------------|-------------|
| `"meeting_details"` | `/B32B822F` | Meeting details + companies |
| `"meeting_summary"` | `/api/v1/41CD5091` | Meeting summary/transcription |
| `"meeting_deals"` | `/9F4D1C23` | Associated deals |
| `"companies"` | (from details) | Company list extracted from details response |
| `"past_meetings"` | `/E31A81AF` | Past meetings for same companies |
| `"past_playbooks"` | `/245A97D9` | Past playbook data for same companies |

---

### MeetingListCacheRecord (IndexedDB `meeting_cache` store — reuse) — NEW

Single record containing the full meeting list response.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key: `"meeting_list"` |
| `data` | `MeetingListCacheData` | Wrapper containing the cached meeting list |

#### MeetingListCacheData

| Field | Type | Description |
|-------|------|-------------|
| `nowList` | `MeetingModel[]` | Meetings happening now |
| `todayList` | `MeetingModel[]` | Today's meetings |
| `tomorrowList` | `MeetingModel[]` | Tomorrow's meetings |
| `reminderList` | `MeetingModel[]` | Reminder meetings |
| `pastEventList` | `MeetingModel[]` | Past meetings |
| `timestamp` | `number` | Unix ms when this cache was written |

---

### ContactListCacheRecord (IndexedDB `contact_list_cache` store) — EXISTS

Each record represents one page of contacts for a given query.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key: `page_${pageNum}_search_${query}_industry_${filter}_sort_${sortBy}_order_${sortOrder}` |
| `data` | `ContactListCacheData` | Wrapper containing the cached page of contacts |

#### ContactListCacheData

| Field | Type | Description |
|-------|------|-------------|
| `contacts` | `Contact[]` | Array of contact objects for this page |
| `totalCount` | `number` | Total contacts matching the query |
| `expiryDate` | `number` | Unix ms expiry (kept for cleanup, NOT used for display gating) |
| `timestamp` | `number` | Unix ms when this cache was written |

---

### CompanyListCacheRecord (IndexedDB `company_list_cache` store) — EXISTS

Each record represents one page of companies for a given query.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key: `page_${pageNum}_search_${query}_sort_${sortBy}_order_${sortOrder}` |
| `data` | `CompanyListCacheData` | Wrapper containing the cached page of companies |

#### CompanyListCacheData

| Field | Type | Description |
|-------|------|-------------|
| `companies` | `Company[]` | Array of company objects for this page |
| `totalCount` | `number` | Total companies matching the query |
| `expiryDate` | `number` | Unix ms expiry (kept for cleanup, NOT used for display gating) |
| `timestamp` | `number` | Unix ms when this cache was written |

---

### SidebarCacheRecord (IndexedDB `sidebar_cache` store) — NEW

Single record containing processed sidebar menu groups.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key: `"sidebar_menu"` |
| `data` | `SidebarCacheData` | Wrapper containing the cached menu groups |

#### SidebarCacheData

| Field | Type | Description |
|-------|------|-------------|
| `menuGroups` | `MenuGroup[]` | Processed array of `{ moduleId, items: MenuItem[] }` |
| `timestamp` | `number` | Unix ms when this cache was written |

---

### DealListCacheRecord (IndexedDB store TBD) — NEW

The deal listing page needs a cache store. Based on codebase exploration, deals are fetched via the dashboard or a dedicated list endpoint.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key: `"deal_list"` or parameterized key |
| `data` | `DealListCacheData` | Wrapper containing the cached deal list |

#### DealListCacheData

| Field | Type | Description |
|-------|------|-------------|
| `deals` | `Deal[]` | Array of deal objects |
| `timestamp` | `number` | Unix ms when this cache was written |

---

## Relationships

```
Deal Page (detail)
  Deal (1) ──── (N) DealCacheRecord [deal_cache store]
    └── 7 section types per deal

Meeting Page (detail)
  Meeting (1) ──── (N) MeetingCacheRecord [meeting_cache store]
    └── 6 section types per meeting

Meeting List Page
  MeetingListCacheRecord [meeting_cache store, key: "meeting_list"]
    └── Single record with all groups

Contact List Page
  Query (1) ──── (N) ContactListCacheRecord [contact_list_cache store]
    └── One per page/search/filter/sort combo

Company List Page
  Query (1) ──── (N) CompanyListCacheRecord [company_list_cache store]
    └── One per page/search/filter/sort combo

Sidebar
  SidebarCacheRecord [sidebar_cache store, key: "sidebar_menu"]
    └── Single record with processed menu groups
```

## LRU Eviction Limits

| Store | Max Entries | Rationale |
|-------|-------------|-----------|
| `deal_cache` | 200 | ~29 deals × 7 sections |
| `meeting_cache` | 200 | ~33 meetings × 6 sections + 1 list record |
| `contact_list_cache` | 50 | Paginated pages with query variants |
| `company_list_cache` | 50 | Paginated pages with query variants |
| `contact_card_cache` | 500 | Many cards per contact |
| `sidebar_cache` | 5 | Rarely more than 1 user |

## Validation Rules

- All `id` fields must be non-empty strings
- All `timestamp` fields must be set to `Date.now()` at write time
- All `payload`/data fields must contain complete API response data (not partial)
- LRU eviction runs after each write, deleting oldest entries by timestamp when count exceeds limit
