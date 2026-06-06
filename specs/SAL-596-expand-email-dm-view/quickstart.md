# Quickstart: SAL-596 Expand email & DM full view

Developer walkthrough for implementing this feature. Frontend-only.

## 0. Add the dependency

```bash
npm install dompurify
npm install -D @types/dompurify
```

## 1. Sanitizer util — `src/utils/sanitizeHtml.ts` (NEW)

Thin DOMPurify wrapper with an email-safe allowlist:
- Forbid: `script`, `iframe`, `object`, `embed`, `style`, `on*` attributes, `javascript:` URLs.
- Allow: common formatting tags (`p`, `br`, `div`, `span`, `b`, `i`, `em`, `strong`, `ul`, `ol`, `li`, `blockquote`, `a`, `img`, headings, tables).
- Force links: `target="_blank"` + `rel="noopener noreferrer"`.
- Export `sanitizeEmailHtml(dirty: string): string` and `looksLikeHtml(s: string): boolean`.

## 2. API method — `src/api/activityApi.ts` (EDIT)

Add `getEmailDetail(activityId)` calling `GET {BASE}/A8B9C0D1/{id}` — see [contracts/email-detail.md](./contracts/email-detail.md). Mirror `getActivity` (status throw + `captureApiError`).

## 3. Hook — `src/components/contact/hooks/useEmailDetail.ts` (NEW)

```ts
export function useEmailDetail(activityId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['emailDetail', activityId],
    queryFn: () => activityApi.getEmailDetail(activityId!),
    enabled: enabled && !!activityId,
    staleTime: 5 * 60 * 1000, // session cache → re-open without refetch (SC-007)
    retry: 1,
  });
}
```

## 4. Email modal — `src/components/contact/cards/ContactTimelineFeed.tsx` (EDIT)

- Derive `activityUuid` from `selectedEmail` (`activityId` → `id` → `raw.id`/`Id`/`microsoft_mail_id`).
- `const { data, isLoading, isError, refetch } = useEmailDetail(activityUuid, !!selectedEmail);`
- Replace the truncating `getEmailBody(selectedEmail)` render (line ~294) with body from `data`:
  - `isLoading` → spinner/skeleton inside modal.
  - `isError` → error message + **Retry** button (`refetch`); map 403/404 to specific copy.
  - success → if `looksLikeHtml(body)`: `<div dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(body) }} />`; else `whitespace-pre-wrap` plain text.
  - empty body → "No content available."
- **Remove the 2000-char `.slice(0, 2000)` truncation** from the full-view path (keep `bodyPreview` truncation for the collapsed list card if used elsewhere).
- Guard render so a late response can't paint into a closed modal (FR-013): only render when `selectedEmail` is set and matches the query's id.

## 5. DM inline expand — `src/components/contact/timeline/TimelineInteractionItem.tsx` (EDIT)

- Restrict to DM types: `dm` / `directmessage` / `message`.
- Add `expanded` state + a `ref` on the text `<p>`; after layout, set `isClamped = el.scrollHeight > el.clientHeight`.
- Render the text with `line-clamp-2` when `!expanded`, full when `expanded`.
- When `isClamped` (or `expanded`), show a small **Show more / Show less** toggle below the text. Hide it entirely for short DMs (FR-009).
- Each item keeps its own state (FR-008). No fetch.

## 6. Verify

- `npx tsc --noEmit` — clean.
- `npm run build` — clean.
- Manual (staging + prod): open a contact with emails + long DMs.
  - Email → open full view → loading → full HTML body renders (no 2000-char cutoff), formatting preserved, links open safely; force a failing request → error + retry works; re-open → no refetch.
  - DM → long DM shows "Show more" → expands full text → "Show less" collapses; short DM shows no toggle; expand two DMs independently.
- Unit tests (Vitest): `sanitizeEmailHtml` strips `<script>`/`onerror`/`javascript:` and keeps `<a>`/`<strong>`; `looksLikeHtml`; id-derivation helper; body-field accessor across casing variants.

## Test rules (project)
- **No deletes** in any test. **No DB migrations** in any test. Ask env + creds (email/OTP) before any Playwright/regression run.
