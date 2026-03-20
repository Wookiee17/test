# Data Model: Fix Org Chart Email Field Missing from API

**Date**: 2026-03-20

## Existing Entities (No Changes Required)

### OrgChartPosition (types.tsx)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | Yes | Unique identifier |
| fullName | string | Yes | Contact full name |
| title | string | No | Job title |
| email | string | No | **Already defined** — just missing from payloads |
| linkedInUrl | string | No | LinkedIn profile URL |
| managerId | string | No | Parent node in org chart |

### NewPersonData (types.tsx)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| fullName | string | Yes | Contact full name |
| title | string | Yes | Job title |
| email | string | No | **Already defined** — just missing from payloads |
| linkedInUrl | string | No | LinkedIn profile URL |
| managerId | string | No | Manager reference |
| notes | string | No | Additional notes |
| manages | string[] | No | Subordinate IDs |

## No Schema Changes

The data model already supports the `email` field in all relevant interfaces. The bug is purely in payload construction code, not in the type definitions.
