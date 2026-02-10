---
description: Version Toast Suppression in Non-Production Environments
---

# Version Toast Suppression in Non-Production Environments

## Overview
The version check feature displays a "New version available" toast when the live version differs from the bundled version. This toast should only appear in production environments to avoid disrupting development and staging workflows.

## User Stories

### User Story 1 - Prevent version toast in development (Priority: P1)

**As a** developer  
**I want to** work in development environments without seeing version update notifications  
**So that** I can focus on development tasks without unnecessary interruptions.

#### Acceptance Criteria
1. **Development Environment**: No version toast appears when VITE_APP_ENV=development
2. **Staging Environment**: No version toast appears when VITE_APP_ENV=staging
3. **Production Only**: Version toast only appears in production environment
4. **Debug Logging**: Appropriate debug messages in non-production environments
5. **Early Return**: Version check logic exits early in non-production
6. **No API Calls**: Prevent unnecessary version check API calls in dev/staging

### User Story 2 - Accurate environment detection (Priority: P1)

**As a** system administrator  
**I want to** ensure the application correctly identifies its environment  
**So that** version checking behavior matches the deployment context.

#### Acceptance Criteria
1. **VITE_APP_ENV Priority**: Environment variable takes precedence over build flags
2. **Staging Detection**: Properly identify staging environment
3. **Fallback Logic**: Graceful fallback to import.meta.env.PROD when needed
4. **Version Suffix**: App version includes environment identifier
5. **Case Insensitive**: Environment detection handles case variations

## Technical Requirements

### Environment Detection
- Respect `VITE_APP_ENV` environment variable
- Support development, staging, and production environments
- Case-insensitive environment string handling
- Proper fallback to build-time flags

### Version Check Behavior
- Early return for non-production environments
- Prevent API calls to version endpoint
- Maintain debug logging for development
- Preserve existing production behavior

### Version String Format
- Include environment suffix in version string
- Format: `1.3.3-{environment}`
- Stable version across builds per environment

## Edge Cases
- Missing VITE_APP_ENV variable
- Invalid environment values
- Mixed case environment strings
- Build-only deployments without environment variables

## Dependencies
- Environment variables: VITE_APP_ENV
- Build flags: import.meta.env.PROD
- Version service: fetchLiveVersion
- Toast system: useToast

## Out of Scope
- Changing the version check API endpoint
- Modifying the toast appearance or behavior
- Adding new environment types
- Changing the version comparison logic
