# API Contracts: Reports Page

**Date**: 2025-11-07
**Branch**: 001-reports-page

Base URL: from app configuration (ENV) and `authToken` from localStorage
Auth: Bearer token in `Authorization` header (same as rest of app)
Params: All endpoints accept `range`, `from`, `to` (ISO, UTC) unless specified

---

## 1) GetTotalNumberOfDMSent

- Endpoint: `/4659CA33`
- Methods: GET
- Query:
  - With range: `?range={daily|weekly|monthly|custom}&from={ISO_UTC}&to={ISO_UTC}`
  - Without range: none (returns multiple buckets)
- Responses:
  - 200 OK (Range mode):
    ```json
    { "Range": "weekly", "From": "2025-10-31T00:00:00Z", "To": "2025-11-07T23:59:59Z", "Count": 124 }
    ```
  - 200 OK (No range):
    ```json
    { "Yesterday": 12, "7Days": 124, "14Days": 231, "30Days": 683, "90Days": 2012 }
    ```

---

## 2) GetDMSentPerAccount

- Endpoint: `/9F3C21A8`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-08T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "Items": [ { "Account": "Acme Corp", "Count": 57 } ]
  }
  ```
- Notes: Normalize domains to company names when mapping exists; otherwise display provided value. Group/sort by final label.

---

## 3) GetDMSentByTitle

- Endpoint: `/7A52E3F9`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-08T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "CLevel": 12,
    "Director": 28,
    "Manager": 54,
    "Other": 101
  }
  ```
- Notes: Fixed buckets; labels must match API fields.

---

## 4) GetContactsPerStage

- Endpoint: `/8C4D2A17`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-31T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "Items": [ { "UserId": "uuid", "Name": "Jane Doe", "Green": 5, "Yellow": 2, "Red": 1 } ]
  }
  ```

---

## 5) GetAccountsWithOrgChartBuilt

- Endpoint: `/A1B2C3D4`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-31T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "Items": [ { "CompanyId": "uuid", "LastUpdated": "2025-11-06T14:22:10Z" } ]
  }
  ```

---

## 6) GetOrgChartContactsCountPerAccount

- Endpoint: `/B2C3D4E5`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-08T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "Items": [ { "CompanyId": "uuid", "ContactCount": 42 } ]
  }
  ```

---

## 7) GetProspectingStatusPerAccount

- Endpoint: `/C3D4E5F6`
- Methods: GET
- Query: `?range={...}&from={ISO_UTC}&to={ISO_UTC}`
- Response 200 OK:
  ```json
  {
    "From": "2025-10-24T00:00:00Z",
    "To": "2025-11-07T23:59:59Z",
    "Items": [
      {
        "CompanyId": "uuid",
        "TotalContacts": 10,
        "ProspectedCount": 7,
        "AllProspected": false,
        "Contacts": [
          { "ContactId": "uuid", "LastDmSentOn": "2025-11-01T12:00:00Z" },
          { "ContactId": "uuid", "LastDmSentOn": null }
        ]
      }
    ]
  }
  ```

---

## Cards Configuration API

- Endpoint: `/2EAE28A9`
- Purpose: Returns enabled/disabled cards for Reports page
- Contract: Implementation-dependent; must include identifiers to map to endpoint keys above
- Behavior: Only enabled cards render; disabled cards do not trigger network calls
