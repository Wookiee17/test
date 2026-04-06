# Data Model: Fix Teams Edit Form

**Branch**: `001-fix-teams-edit` | **Date**: 2026-04-04

## Entities

### Team
The primary entity being edited. Already defined in `src/types/index.ts`.

| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier, used in PUT endpoint URL |
| name | string | Required, trimmed before save |
| manager | TeamMember | Read-only in edit form — displayed but not changeable |
| members | TeamMember[] | Pre-populated from team data; user can add/remove |
| memberCount | number | Derived field, not sent in PUT payload |

### TeamMember
Used for both `manager` and `members` display.

| Field | Type | Notes |
|-------|------|-------|
| id | string | Used to match against User[] for full user data |
| firstName | string | Displayed in read-only manager badge and member tags |
| lastName | string | Displayed alongside firstName |

### User
Used to populate the Members search dropdown.

| Field | Type | Notes |
|-------|------|-------|
| id | string | Matched against TeamMember.id for pre-population |
| firstName | string | Displayed in dropdown and as selected tag |
| lastName | string | Displayed alongside firstName |
| email | string | Displayed in manager read-only field and member dropdown |

## API Payload (PUT — Update Team)

```json
{
  "name": "string (trimmed)",
  "managerUserId": "string (unchanged from team.manager.id)",
  "memberUserIds": ["string", "..."]
}
```

**Note**: `managerUserId` is always `team.manager.id` — the Edit form does not allow changing the manager.

## State Transitions (EditTeamForm)

```
Form Opens
  → Manager: read-only display (team.manager)
  → Members: pre-populated from team.members

User adds member
  → selectedMembers updated
  → memberSearch cleared
  → dropdown remains open

User removes member tag
  → selectedMembers filtered

User clicks Save Changes
  → Validation: name required
  → PUT /D6A0E5F4/{id}
  → Success: fetchTeams() → selectedTeam updated → success toast → form closes
  → Failure: error toast → form stays open
```
