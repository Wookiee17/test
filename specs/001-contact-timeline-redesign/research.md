# Research: Contact Timeline Redesign

## Design Source

**Decision**: Implement "Option B – Detail cards" from `Deal Activity Timeline – Final.dc.html`  
**Rationale**: User explicitly selected this option (it was extracted as the "final" design file by the design tool).  
**Alternatives considered**: Option A (compact stream), Option C (time gutter) — both rejected by user in design session.

## Colour Values (extracted from prototype HTML/JS)

| Token | Value | Usage |
|-------|-------|-------|
| Card background | `#292929` | Each item card |
| Card border | `#383838` | Normal state |
| Card border hover | `#575757` | Hover state |
| Card bg hover | `#2e2e2e` | Hover state |
| Past marker bg | `#2e2e2e` | Filled marker |
| Past marker border | `#3d3d3d` | Solid 1px |
| Past icon color | `#c7c7c7` | Default icon tint |
| Future marker bg | `#242424` | Outlined marker |
| Future marker border | `#575757` | Dashed 1px |
| Future icon color | `#949494` | Muted icon tint |
| Milestone marker bg | `#003843` | Deal/stage events |
| Milestone marker border | `#004a58` | Deal/stage events |
| Milestone icon color | `#48c4db` | Deal/stage icon |
| Today divider text | `#6ed0e4` | Pill label |
| Today divider bg | `#003843` | Pill background |
| Rail solid | `#3d3d3d` | Past rail |
| Rail dashed | `#575757` | Future rail segments |
| Title color | `#f5f5f5` | Card title |
| Summary color | `#c7c7c7` | Card summary |
| Timestamp color | `#757575` | Relative time |
| Direction out | `#2cb6d0` | Teal arrow badge |
| Direction in | `#9e9e9e` | Grey arrow badge |

## Direction Logic (per interaction type)

| InteractionType | Direction |
|----------------|-----------|
| email (sent/outgoing) | out |
| email (received) | in |
| call (outgoing) | out |
| call (incoming) | in |
| dm (sent) | out |
| dm (received) | in |
| meeting / meeting-card | neither (no badge) |
| note, task | neither (no badge) |
| voiceNote, videoNote | neither |

Direction is inferred from: `email.direction`, or `item.interactionType` suffix / `item.raw.direction` / `item.raw.callDirection` etc.

## Provider Badge

- **Source**: CDN at `https://wcst01.blob.core.windows.net/provider/${providerId}.png`
- **Placement**: bottom-left corner of 32px marker, `left: -5px; bottom: -5px`
- **Size**: 15×15px rounded-square (`border-radius: 5px`), `background: #242424`
- **Existing pattern**: `item.providerId` already carried on `InteractionPayload` and `EmailPayload` and `MeetingPayload`

## Marker Sizing

- Marker circle: 32px × 32px (up from current 28px)
- Gap between marker and card: 12px
- Marker top margin: 6px (aligns icon center with card title row)
- Provider badge: 15×15, `left: -5px; bottom: -5px`
- Direction badge: 14×14, `right: -3px; top: -3px`

## Today Divider Format

- `format(new Date(), "'Today · 'MMM d")` via `date-fns`
- Full divider: `<div class="flex items-center gap-2.5 px-2 py-3">` with two `flex-1 h-px` teal lines and a pill

## Excluded (user instruction)

The sidebar "Key" card (Event types, Sources, Deal team) is explicitly NOT part of this implementation.
