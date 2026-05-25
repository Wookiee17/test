# Test Plan: KAN-2746 — Design Meeting Data Model & Session Record Schema

_Generated: 2026-05-14T09:44:32.398Z_

## Impacted Files

- `src/components/reports/cards/MeetingsBetweenOrgAndContactsCard.tsx`
- `src/components/modals/MeetingsModal.tsx`
- `src/components/meetings/MeetingDetail.tsx`
- `src/components/roles/roles.data.ts`
- `src/components/role-config/role-config.data.ts`
- `src/components/role-config/tabs/DataScopeTab.tsx`
- `src/api/agendaSession.ts`
- `src/components/reports/cards/ProspectingStatusPerAccountCard.tsx`
- `src/components/meetings/utils/meetingStatus.ts`
- `src/components/icp/hooks/useIcpGenerateStatus.ts`
- `src/contexts/SoundbitesTypes.ts`
- `src/contexts/TagsTypes.ts`
- `src/components/myintegrations/MyIntegrationTypeList.tsx`

## Pillar 1 — Unit Tests

### Corner-case checklist (auto-included per TESTING-STRATEGY.md)

- [ ] Empty / null / undefined inputs
- [ ] Pagination boundaries, large lists
- [ ] Special characters and unicode inputs
- [ ] IndexedDB: cache miss, quota exceeded, version mismatch
- [ ] Loading / error / empty / success / in-progress states
- [ ] Routing: invalid IDs → 404 state

### Ticket-specific unit scenarios

> _Review description.md and fill in ticket-specific unit scenarios here._

## Pillar 2 — Regression Tests

- [ ] Visual diff against Jira screenshots (see assets/)
- [ ] Happy-path e2e flow for the feature described in the ticket
- [ ] Accessibility: keyboard nav, ARIA roles, focus trap
- [ ] Replay of prior ticket packs that touch the same files

## Pillar 3 — Adversarial Tests

### Auto-triggered surfaces

- **api** → injection, auth, fuzz
- **rbac** → rbac
- **llm** → prompt-injection

## Notes

> Add any ticket-specific notes, edge cases, or reviewer questions here.
