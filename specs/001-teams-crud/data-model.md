# Data Model: Teams Management

**Branch**: `001-teams-crud` | **Date**: 2026-03-19

## Entities

### Team

Represents a named group of users with a designated manager.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string (GUID) | Yes | Unique identifier, assigned by backend |
| name | string | Yes | Team display name |
| managerUserId | string (GUID) | Yes | Reference to the User who manages this team |
| memberUserIds | string[] (GUID[]) | No | List of User IDs who are members of this team |

**Relationships**:
- A Team has exactly one manager (User)
- A Team has zero or more members (Users)
- A User can be the manager of multiple teams
- A User can be a member of multiple teams simultaneously
- A User can be both manager and member of the same team

**Validation Rules**:
- `name` must be non-empty (trimmed)
- `managerUserId` must reference a valid user
- `memberUserIds` may be empty array or omitted

### User (existing entity, read-only for this feature)

Used for manager and member selection. Fetched from existing users API.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string (GUID) | Yes | Unique identifier |
| firstName | string | Yes | User's first name |
| lastName | string | Yes | User's last name |
| email | string | Yes | User's email address |
| isActive | boolean | Yes | Whether the user account is active |
| canAccess | boolean | Yes | Whether the user has app access |
| roles | UserRole[] | Yes | Assigned roles |

## API Contracts

### Create Team

```
POST ${API_BASE_URL}/A3F7B2C1

Request Body:
{
  "name": "Sales Team West",
  "managerUserId": "MANAGER_USER_GUID",
  "memberUserIds": ["MEMBER1_GUID", "MEMBER2_GUID"]
}

Response: Team object (assumed)
```

### Get All Teams

```
GET ${API_BASE_URL}/B4E8C3D2

Response: Team[] (array of team objects with resolved user data)
```

### Update Team

```
PUT ${API_BASE_URL}/D6A0E5F4/{teamId}

Request Body:
{
  "name": "Sales Team West Coast",
  "managerUserId": "NEW_MANAGER_GUID",
  "memberUserIds": ["MEMBER1_GUID", "MEMBER2_GUID", "MEMBER3_GUID"]
}

Response: Updated Team object (assumed)
```

### Delete Team

```
DELETE ${API_BASE_URL}/E7B1F6A5/{teamId}

Response: 200 OK (assumed)
```

### Get Users (existing, reused)

```
GET ${API_BASE_URL}/345C8531

Response: User[] (array of all users)
```

## TypeScript Types

```typescript
// New type to add to src/types/index.ts
export type Team = {
  id: string;
  name: string;
  managerUserId: string;
  managerUser?: User;        // Resolved manager details (if API returns populated)
  memberUserIds: string[];
  memberUsers?: User[];      // Resolved member details (if API returns populated)
};
```

## State Shape (Dashboard.tsx)

```typescript
// New state variables needed
const [teams, setTeams] = useState<Team[]>([]);
const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
const [loadingTeams, setLoadingTeams] = useState(false);
```
