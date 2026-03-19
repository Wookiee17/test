# Implementation Plan: Fix Company Popup, Deal CRM Icon, Contact Org Chart Title

**Branch**: `5158-fix-orgchart-race` | **Date**: 2026-03-17 | **Spec**: [spec-additional-bugs.md](spec-additional-bugs.md)

## Summary

Fix 3 independent bugs:
1. **Company add popup**: Missing state resets for industry selection fields after form submission
2. **Deal CRM icon**: `crmProviderId` from 368E0B86 API not captured/passed to DealView/DealHeader
3. **Contact org chart title**: `designation` not passed through tab data, and `currentWork.position` not used as fallback

## Bug 1: Company Add Popup Not Clearing

**Root Cause**: `handleSubmit` in CompanyListSimple.tsx resets `newCompany` and `newCompanyErrors` but omits `selectedIndustryForAdd`, `industrySearchAdd`, and `industryPopoverAddOpen`.

**Fix**: Add 3 state reset calls after the existing form reset logic.

**File**: `src/components/company/CompanyListSimple.tsx` (lines 813-869)

## Bug 2: Deal Page Missing HubSpot Icon

**Root Cause**: The `368E0B86` API returns `crmProviderId` at the top level (not per-deal), but Dashboard.tsx never captures it. TabManager creates deal tabs without `crmRedirectUrl` or `providerId` in the tab data. DealHeader already has CRM icon rendering code.

**Fix**:
1. Dashboard.tsx: Capture `crmProviderId` from API response, store in state, set it on each deal object
2. TabManager.tsx: Include `crmRedirectUrl` and `providerId` in deal tab data
3. DealView: Already passes `deal.crmRedirectUrl` and `deal.providerid` — just needs data to be populated

**Files**: `src/pages/Dashboard.tsx`, `src/components/tabs/TabManager.tsx`

## Bug 3: Contact Org Chart Title Empty

**Root Cause**: `designation` prop is defined on ContactTabularView but never passed from TabContent. Additionally, the fallback `currentWork?.title` doesn't match the actual data shape (`position`/`role` fields).

**Fix**:
1. TabManager.tsx: Include `designation` in contact tab data
2. TabContent.tsx: Pass `designation` prop to ContactTabularView
3. ContactTabularView.tsx: Add `currentWork?.position || currentWork?.role` as fallback

**Files**: `src/components/tabs/TabManager.tsx`, `src/components/tabs/TabContent.tsx`, `src/components/contact/ContactTabularView.tsx`
