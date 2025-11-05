# Org Chart API Contracts

## Overview
This document outlines the API contracts used by the OrgChart component. All existing API contracts are preserved and must continue to function without modification.

## API Endpoints

### 1. Get Organization Data
**Endpoint**: `GET /api/v1/739D87F5`
**Purpose**: Retrieve organization chart data for a company domain

**Request**:
```http
GET /api/v1/739D87F5?domain={domain}&x-client={clientEnv}
Headers:
  accept: application/json
  authToken: {token}
```

**Parameters**:
- `domain` (string): URL-encoded company domain
- `x-client` (string): Client environment identifier

**Response**:
```json
{
  "data": {
    "data": [
      {
        "id": "string",
        "positionId": 0,
        "fullName": "string",
        "title": "string",
        "linkedInUrl": "string",
        "managerId": "string",
        "externalId": "string",
        "isApproved": boolean,
        "isInserted": boolean,
        "nodeType": "position",
        "isAlumni": boolean,
        "addedDate": "string",
        "alumniDate": "string",
        "placeList": ["string"] | null
      }
    ]
  }
}
```

**Contract Requirements**:
- Response structure must remain unchanged
- All fields must be present (may be empty/null)
- Array structure must be maintained

### 2. Add Person to Organization
**Endpoint**: `POST /api/v1/3F53259B`
**Purpose**: Add a new person to the organization chart

**Request**:
```http
POST /api/v1/3F53259B?x-client={clientEnv}
Headers:
  accept: application/json
  Content-Type: application/json
  authToken: {token}
Body:
{
  "domain": "string",
  "fullName": "string",
  "linkedInUrl": "string",
  "managerId": "string",
  "title": "string"
}
```

**Response**: Standard success/error response

### 3. Update Person in Organization
**Endpoint**: `PATCH /api/v1/17DE284B`
**Purpose**: Update an existing person's information

**Request**:
```http
PATCH /api/v1/17DE284B?x-client={clientEnv}
Headers:
  accept: application/json
  Content-Type: application/json
  authToken: {token}
Body:
{
  "id": "string",
  "domain": "string",
  "fullName": "string",
  "linkedInUrl": "string",
  "managerId": "string",
  "title": "string"
}
```

### 4. Mark/Unmark Person as Alumni
**Endpoint**: `POST /api/v1/{endpoint}`
**Purpose**: Mark or unmark a person as alumni

**Note**: Specific endpoint varies by operation but follows same pattern

## Data Types

### OrgChartPosition
```typescript
interface OrgChartPosition {
  id: string;
  positionId: number;
  fullName: string;
  title: string;
  linkedInUrl: string;
  managerId: string;
  externalId: string;
  isApproved: boolean;
  isInserted: boolean;
  nodeType: 'position' | 'person';
  isAlumni: boolean;
  addedDate: string;
  children: OrgChartPosition[];
  level: number;
  alumniDate?: string;
  placeList?: string[] | null;
}
```

### ContactResponse
```typescript
interface ContactResponse {
  contactId?: string;
  name: string;
  email: string;
  linkedin: string;
}
```

## Contract Compliance Requirements

1. **API Response Stability**: All existing API responses must maintain their current structure
2. **Error Handling**: Existing error response formats must be preserved
3. **Authentication**: All endpoints require valid `authToken` header
4. **Client Environment**: `x-client` parameter must be provided for environment-specific behavior

## Testing Requirements

- All existing API calls must continue to work
- Response parsing must handle all current data variations
- Error states must be handled gracefully
- Authentication failures must be managed appropriately
