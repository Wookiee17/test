# Quickstart: KB URL Management & Org Chart Source Tracking

**Branch**: `001-kb-urls-orgchart-source`

## Prerequisites

- Node.js & npm installed
- Project dependencies: `npm install`
- Dev server running: `npm run dev`

## Feature Overview

Two independent changes:

1. **KB URL Management** — Restructure Documentation section layout, add URL list with delete capability
2. **Org Chart Source Tracking** — Add `source` field to org chart add/edit API payloads

## Files to Modify

### Feature 1: KB URL Management

| File | Change |
|------|--------|
| `src/components/knowledge/KnowledgeDetailView.tsx` | Restructure Documentation section layout; add list API call (`GET /A2C4E6F8`); add delete API call (`DELETE /B3D5F7A9/{urlId}`); add URL list rendering on right side |

### Feature 2: Org Chart Source Tracking

| File | Change |
|------|--------|
| `src/components/company/orgChartComponents/OrgChart.tsx` | Add `source` to `handleAddToMyOrgChart` payload (line ~1276), `onAddPerson` payload (line ~2291), edit payload (line ~2509) |
| `src/components/company/orgChartComponents/VisualOrgChart.tsx` | Add `source` to drag-drop add payload (line ~1663) |
| `src/components/contact/ContactTabularView.tsx` | Add `source: "My Contact"` to `handleAddToOrgChart` payload (line ~1233) |

## Implementation Guide

### KB URL Management

#### Step 1: Add State & Fetch for URL List

In `KnowledgeDetailView.tsx`, add state for the URL list and a fetch function:

```typescript
const [uploadedUrls, setUploadedUrls] = useState<{ id: string; url: string }[]>([]);
const [isLoadingUrls, setIsLoadingUrls] = useState(false);

const fetchUploadedUrls = async () => {
  setIsLoadingUrls(true);
  try {
    const response = await fetch(`${GoLang_API_BASE_URL2}/A2C4E6F8`, {
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
    });
    if (response.ok) {
      const data = await response.json();
      setUploadedUrls(Array.isArray(data) ? data : data.data || []);
    }
  } catch (error) {
    console.error("Error fetching uploaded URLs:", error);
  } finally {
    setIsLoadingUrls(false);
  }
};
```

#### Step 2: Add Delete Handler

```typescript
const handleDeleteUrl = async (urlId: string) => {
  try {
    const response = await fetch(`${GoLang_API_BASE_URL2}/B3D5F7A9/${urlId}`, {
      method: "DELETE",
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
    });
    if (response.ok) {
      toast({ title: "URL deleted", description: "URL removed successfully.", duration: 3000 });
      fetchUploadedUrls(); // Refresh list
    } else {
      throw new Error("Delete failed");
    }
  } catch (error) {
    toast({ title: "Failed to delete URL", description: "Please try again.", variant: "destructive" });
  }
};
```

#### Step 3: Restructure Documentation Section Layout

Change from horizontal (file | URL) to vertical-left + list-right:

```
Before:  [File Upload] | or | [URL Input]
After:   [File Upload    ]   [URL List        ]
         [URL Input      ]   [  - url1  [x]   ]
         [Submit URL     ]   [  - url2  [x]   ]
```

### Org Chart Source Tracking

#### Step 4: Add Source to All Add Payloads

Each add flow gets a `source` field in its payload:

| Location | Add to payload |
|----------|---------------|
| `OrgChart.tsx` handleAddToMyOrgChart (~L1276) | `source: "Default Org Chart"` (called from default view) |
| `OrgChart.tsx` onAddPerson My view (~L2291) | `source: "Manual"` |
| `VisualOrgChart.tsx` drop handler (~L1663) | `source: orgView === 'my' ? "My Contact" : "Default Org Chart"` |
| `ContactTabularView.tsx` handleAddToOrgChart (~L1233) | `source: "My Contact"` |

#### Step 5: Add Source to Edit Payload

In `OrgChart.tsx` edit handler (~L2497), add source from existing person data:

```typescript
const payload = {
  id: personId,
  domain: cleanedDomain,
  fullName: personData.fullName || '',
  // ... existing fields ...
  source: existingPerson?.source || '',  // Preserve existing source
};
```

## Test Scenarios

### KB URL Management

1. Navigate to a KB group → Documentation section shows restructured layout
2. Uploaded URLs appear on right side of Documentation section
3. Click delete on a URL → confirmation prompt → confirm → URL removed + success toast
4. Cancel delete → URL remains
5. No URLs → empty state shown on right side

### Org Chart Source Tracking

1. Drag contact from sidebar to My Org Chart → verify `source: "My Contact"` in network request
2. Click add icon → fill modal → verify `source: "Manual"` in network request
3. From default org chart, click "Add to My Org Chart" on person popup → verify `source: "Default Org Chart"`
4. From contact detail page, click "Add to My Org Chart" → verify `source: "My Contact"`
5. Edit contact in My Org Chart → verify `source` field is included in PATCH request
