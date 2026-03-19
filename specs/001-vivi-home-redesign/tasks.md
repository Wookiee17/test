# Tasks: Ask Vivi Home Page Redesign

**Input**: Design documents from `/specs/001-vivi-home-redesign/`
**Branch**: `001-vivi-home-redesign`
**Prerequisites**: plan.md ✓ | spec.md ✓ | research.md ✓ | data-model.md ✓ | contracts/ ✓

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared state dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- All paths are relative to `src/` unless noted

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the `home/` subdirectory structure and TypeScript type definitions shared by all user stories.

- [x] T001 Create directory `src/components/askVivi/home/` (mkdir only — no files yet)
- [x] T002 [P] Create TypeScript interfaces file `src/components/askVivi/home/types.ts` — export `AgendaMeeting`, `CrmRecord`, `HomePanel` interfaces matching `specs/001-vivi-home-redesign/data-model.md` exactly

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: API client and TanStack Query hooks that all user story panels depend on. Must be complete before Phases 3–5.

**⚠️ CRITICAL**: No panel work can begin until T003 and T004 are complete.

- [x] T003 Create `src/api/agendaApi.ts` — export `agendaApi.getMeetings(userId, date)` fetching from `config.apis.meetingsData + /api/v1/{userId}?date={date}` with `authToken` header; throw on non-200; return `AgendaMeeting[]` using `json.data?.meetings ?? []`
- [x] T004 [P] Create `src/components/askVivi/home/useAgendaQuery.ts` — TanStack Query v5 hook `useAgendaQuery()`: reads `localStorage.getItem('userId')` and today's date as `new Date().toISOString().slice(0,10)`; calls `agendaApi.getMeetings`; `staleTime: 5*60*1000`, `retry: 1`
- [x] T005 [P] Create `src/components/askVivi/home/useRecentlyViewedQuery.ts` — TanStack Query v5 hook `useRecentlyViewedQuery(type?: string)`: fetches `config.apis.main + /{RECENTLY_VIEWED_ENDPOINT}?type={type}&limit=10` with `authToken` header; return `json.data?.items ?? []` on success, empty array on error (silent fail); **leave `{RECENTLY_VIEWED_ENDPOINT}` as a placeholder constant `RECENTLY_VIEWED_ENDPOINT` at top of file for easy backend confirmation**; `staleTime: 5*60*1000`, `retry: 1`

**Checkpoint**: API layer ready — user story phases can now begin in parallel.

---

## Phase 3: User Story 1 — Home Layout Shell (Priority: P1) 🎯 MVP

**Goal**: Render the complete home page layout — user avatar, input bar, CRM cards placeholder row, and 4 empty panel placeholders — and wire it into `AskVivi.tsx`. Submitting the input creates a new session and navigates away.

**Independent Test**: Open `/vivi` with no active session → see avatar circle with user initial, full-width input bar with send button, row of placeholder cards, and 4 labelled panel boxes. Type a question and press Enter → navigates to `/vivi/{sessionId}`.

- [x] T006 [US1] Create `src/components/askVivi/AskViviHome.tsx` — accepts `onSubmit: (question: string) => void` prop; renders: (1) centered user avatar circle (`w-16 h-16 rounded-full bg-[#6264A7] text-white text-xl font-semibold flex items-center justify-center`) showing first char of `localStorage.getItem('email')?.toUpperCase() ?? 'U'`; (2) full-width input bar (`<input>` in a flex container with `rounded-lg bg-muted border px-4 py-3`) with send button using `ChevronDoubleRightRegular` icon from `@fluentui/react-icons` styled `bg-[#444791] text-white rounded-md px-3 py-2`; (3) placeholder `<div className="h-20 flex items-center text-muted-foreground text-sm">Loading recent records…</div>`; (4) `grid grid-cols-4 gap-3` with 4 placeholder `<div>` panels each showing their label ("Accounts", "People", "Deals", "Meetings") — full layout uses `flex flex-col items-center gap-6 px-4 py-8 w-full max-w-5xl mx-auto animate-in fade-in`
- [x] T007 [US1] Add controlled input state to `AskViviHome.tsx` — `const [value, setValue] = useState('')`; wire to input `value`/`onChange`; on Enter keydown or send button click call `props.onSubmit(value.trim())` and clear input; disable send button when `value.trim() === ''`
- [x] T008 [US1] Modify `src/components/askVivi/AskVivi.tsx` — replace the existing `showPrompts` welcome div (lines ~1481–1520, the div containing the Vivi logo + "Hello from Vivi" heading + prompt buttons) with `<AskViviHome onSubmit={(q) => { setQuestion(q); submitQuestion(q); }} />`; import `AskViviHome` from `./AskViviHome`; keep all other `showPrompts` logic unchanged
- [x] T009 [US1] Verify responsive layout in `AskViviHome.tsx` — change panel grid to `grid grid-cols-2 md:grid-cols-4 gap-3` so 2-column on mobile, 4-column on desktop

---

## Phase 4: User Story 2 — Meetings Panel (Priority: P2)

**Goal**: Replace the Meetings placeholder panel with a live panel showing today's meetings from the agenda API: subject, local time, join button, click-to-detail navigation.

**Independent Test**: With valid auth, open `/vivi` → Meetings panel shows loading skeleton → loads today's meeting cards with subject + formatted time. No meetings → "No meetings today". API fail → friendly error. Click meeting card → navigates to `/m/{id}`. Join button → opens link in new tab.

- [x] T010 [P] [US2] Create `src/components/askVivi/home/MeetingsPanel.tsx` — calls `useAgendaQuery()`; renders: **loading state** — 3 skeleton divs `h-14 rounded-lg bg-muted animate-pulse`; **error state** — `<p className="text-muted-foreground text-sm text-center py-4">Could not load meetings</p>`; **empty state** — `CalendarLtr20Regular` icon (from `@fluentui/react-icons`) + `<p>No meetings today</p>` centered; **loaded state** — list of meeting cards (see T011)
- [x] T011 [US2] Implement meeting card inside `MeetingsPanel.tsx` — each card is a `<div className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-teams-hover cursor-pointer border teams-transition">` that calls `useNavigate()` to `navigate('/m/${meeting.id}')` on click; left side: `CalendarLtr20Regular` icon + `<span className="font-medium text-sm truncate">{meeting.subject || 'Untitled Meeting'}</span>` + `<span className="text-xs text-muted-foreground">{localStartTime} – {localEndTime}</span>` (format using `new Date(meeting.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })`); right side: when `meeting.onlinemeetinglink` exists render `<button onClick={(e) => { e.stopPropagation(); window.open(meeting.onlinemeetinglink, '_blank'); }} className="bg-[#444791] text-white text-xs px-2 py-1 rounded flex items-center gap-1"><VideoRegular /> Join</button>` using `VideoRegular` from `@fluentui/react-icons`
- [x] T012 [US2] Replace Meetings placeholder panel in `AskViviHome.tsx` — import `MeetingsPanel` from `./home/MeetingsPanel`; replace the "Meetings" placeholder `<div>` with `<MeetingsPanel />`; panel wrapper: `<div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]"><h3 className="text-sm font-semibold text-foreground">Meetings</h3><MeetingsPanel /></div>`

---

## Phase 5: User Story 3 — CRM Cards Row (Priority: P3)

**Goal**: Replace the CRM cards placeholder with a live horizontally scrollable row of recently viewed CRM records. Clicking a card pre-fills the input bar.

**Independent Test**: Open `/vivi` → CRM cards row shows loading → loads contact/company cards with avatar circles and names. Click a card → input bar is pre-filled with that record's name. More cards than fit → left/right arrow navigation works. No records → row is hidden.

- [x] T013 [P] [US3] Create `src/components/askVivi/home/CrmCardsRow.tsx` — accepts `onCardClick: (name: string) => void` prop; calls `useRecentlyViewedQuery()` (no type filter — all types); **loading state**: render 5 skeleton circles `w-16 h-16 rounded-full bg-muted animate-pulse mx-2`; **empty/error state**: return `null` (hide row silently); **loaded state**: wrap in `Carousel` from `src/components/ui/carousel.tsx` with `opts={{ align: 'start', dragFree: true }}`
- [x] T014 [US3] Implement CRM card item inside `CrmCardsRow.tsx` — each `CarouselItem` renders a `<button onClick={() => props.onCardClick(record.name)} className="flex flex-col items-center gap-1 w-16 shrink-0">`: avatar circle `w-10 h-10 rounded-full bg-[#6264A7] text-white text-xs font-semibold flex items-center justify-center` showing `record.name.charAt(0).toUpperCase()` (or `<img>` if `record.avatarUrl` exists, with `rounded-full object-cover w-10 h-10`); record name `<span className="text-xs text-center truncate w-full">{record.name}</span>`; wrap `Carousel` with `CarouselPrevious` and `CarouselNext`
- [x] T015 [US3] Replace CRM cards placeholder in `AskViviHome.tsx` — add `const [inputValue, setInputValue] = useState('')` (replace previous local `value` state with this); import `CrmCardsRow` from `./home/CrmCardsRow`; replace placeholder div with `<CrmCardsRow onCardClick={(name) => setInputValue(name)} />`; update input `value={inputValue}` and `onChange={(e) => setInputValue(e.target.value)}`; update submit logic to use `inputValue`

---

## Phase 6: User Story 4 — Accounts, People & Deals Panels (Priority: P4)

**Goal**: Replace the three CRM placeholder panels with live panels showing recently viewed records split by type.

**Independent Test**: Open `/vivi` → Accounts, People, Deals panels each independently load their recently viewed records. Each panel shows loading skeleton, then record names with type icon. Empty state per panel. Failure of one panel does not affect others.

- [x] T016 [P] [US4] Create `src/components/askVivi/home/CrmPanel.tsx` — accepts `type: 'accounts' | 'people' | 'deals'` and `label: string` props; calls `useRecentlyViewedQuery(type)`; **loading**: 3 skeleton rows `h-5 rounded bg-muted animate-pulse my-1`; **error**: `<p className="text-muted-foreground text-xs text-center py-2">Could not load {label.toLowerCase()}</p>`; **empty**: type icon + `<p className="text-xs text-muted-foreground">No recent {label.toLowerCase()}</p>` centered; **loaded**: list of `<div className="flex items-center gap-2 py-1">{icon}<span className="text-sm truncate">{record.name}</span></div>`; icons: `BuildingRegular` for accounts, `PersonRegular` for people, `BriefcaseRegular` for deals (all from `@fluentui/react-icons`)
- [x] T017 [US4] Replace Accounts, People, Deals placeholder panels in `AskViviHome.tsx` — import `CrmPanel` from `./home/CrmPanel`; replace each placeholder panel div with the pattern: `<div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]"><h3 className="text-sm font-semibold text-foreground">{label}</h3><CrmPanel type="accounts" label="Accounts" /></div>` (repeat for people and deals)

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Dark mode verification, responsive layout, animation, cleanup of old code.

- [x] T018 Verify dark mode in `AskViviHome.tsx` and all `home/` components — ensure no hardcoded light-only colors remain; all backgrounds use `bg-background`, `bg-card`, `bg-muted`; all text uses `text-foreground`, `text-muted-foreground`; borders use `border`; accent colors `#6264A7` and `#444791` are acceptable hardcoded values (consistent with existing AskVivi.tsx pattern); toggle dark mode in browser and visually confirm all panels remain readable
- [x] T019 [P] Verify and clean `src/components/askVivi/AskVivi.tsx` — confirm the old welcome div (logo + "Hello from Vivi" heading + prompt buttons) is fully removed with no dead code fragments; confirm `<AskViviHome>` is the only thing rendered under `showPrompts`; confirm no TypeScript errors introduced by the swap
- [x] T020 [P] Add `overflow-x-hidden` guard to `CrmCardsRow.tsx` wrapper div to prevent horizontal scroll bleed on the home page; test carousel arrows work on both desktop and mobile viewport sizes
- [x] T021 Confirm `RECENTLY_VIEWED_ENDPOINT` constant in `useRecentlyViewedQuery.ts` — obtain actual endpoint ID from backend team and replace the placeholder; if endpoint is not yet available, leave placeholder and ensure the empty-array fallback is working so panels degrade gracefully
- [x] T022 Run `npx tsc --noEmit` from repo root — fix any TypeScript errors in new files; confirm build passes with `npm run build`

---

## Dependencies (Story Completion Order)

```
T001–T002 (Setup)
    └→ T003–T005 (Foundational — API + hooks)
        └→ T006–T009 (US1 — Home shell)        ← MVP: deliverable after this phase
            ├→ T010–T012 (US2 — Meetings)       ← parallel after US1
            ├→ T013–T015 (US3 — CRM cards row)  ← parallel after US1
            └→ T016–T017 (US4 — CRM panels)     ← requires T005 (hook)
                └→ T018–T022 (Polish)
```

## Parallel Execution Opportunities

| Group | Tasks | Condition |
|---|---|---|
| Setup pair | T001, T002 | Independent — different artifacts |
| Hook pair | T004, T005 | Independent — different files, both need T003 |
| Post-US1 | T010, T013, T016 | All independent after Phase 3 completes |
| Polish pair | T019, T020 | Independent — different files |

## Implementation Strategy

**MVP (Phases 1–3, Tasks T001–T009)**: Delivers a functional home page with layout, avatar, working input bar, and empty panel placeholders. User can immediately submit questions. Verifiable end-to-end without any panel data.

**Increment 2 (Phase 4, T010–T012)**: Adds live meetings — highest user value since meetings are time-sensitive.

**Increment 3 (Phase 5, T013–T015)**: Adds the CRM cards row and input pre-fill — accelerates daily workflow.

**Increment 4 (Phase 6, T016–T017)**: Adds Accounts/People/Deals panels — pending backend confirmation of recently viewed endpoint.

**Final (Phase 7, T018–T022)**: Polish, dark mode, cleanup, type check.
