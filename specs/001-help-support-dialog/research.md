# Research: Help & Support Dialog

**Date**: 2026-03-10 | **Branch**: `001-help-support-dialog`

## R1: User Identity Access Pattern

**Decision**: Use `profileData?.displayName` for display name and `localStorage.getItem('email')` for email, matching the existing AppHeader pattern.

**Rationale**: AppHeader already loads profile data including `displayName` and `email` from localStorage/API. The SupportDialog will receive these as props from AppHeader or read localStorage directly, following the same established pattern at `AppHeader.tsx:135` and `AppHeader.tsx:568`.

**Alternatives considered**:
- Creating a new user context → Rejected: CLAUDE.md says "Don't create new Context providers unless absolutely necessary"
- Fetching user profile from API → Rejected: Data is already available in localStorage from login flow

## R2: Dialog Component Pattern

**Decision**: Use shadcn/ui `Dialog` from `@/components/ui/dialog` (Radix-based) with controlled open state.

**Rationale**: The project already uses shadcn/ui Dialog (`src/components/ui/dialog.tsx`) with Radix primitives. It includes built-in close button, overlay, animations, and proper focus management. Fully theme-aware via CSS variables.

**Alternatives considered**:
- `createPortal` with custom modal (AppHeader profile modal pattern) → Rejected: Dialog component provides accessibility, focus trapping, and keyboard handling out of the box
- Material UI Dialog → Rejected: Project prefers shadcn/ui per CLAUDE.md

## R3: Toast/Notification Pattern

**Decision**: Use `toast()` from `@/hooks/use-toast` for success/error feedback after send.

**Rationale**: Multiple components already import toast from this path (e.g., `IntegrationHeader.tsx:5`, `CompanyTabularView.tsx:64`). Consistent with project patterns.

**Alternatives considered**:
- Sonner toast → Available but less commonly used in existing components
- Inline success/error messages → Less visible, breaks pattern

## R4: URL Update Strategy

**Decision**: Use `window.history.pushState` on dialog open and `window.history.back()` or `replaceState` on close, rather than React Router navigation.

**Rationale**: The dialog is a modal overlay, not a page navigation. Using React Router `navigate('/support')` would unmount the current page and mount a new route — losing the user's current context. `pushState` updates the URL cosmetically without triggering route changes. For direct navigation to `/support`, add a route in App.tsx that renders Dashboard with a flag to auto-open the dialog.

**Alternatives considered**:
- React Router navigate → Rejected: Would unmount current page content behind the dialog
- Query parameter (`?support=open`) → Rejected: Spec explicitly says URL should be `/support`

## R5: File Attachment Handling

**Decision**: Use a hidden `<input type="file">` triggered by a paperclip button. Store the File object in component state. Send as `FormData` (multipart) when the API is ready.

**Rationale**: Standard web pattern for file uploads. The accept attribute restricts to allowed types (pdf, doc, docx, xls, xlsx, png, jpg, gif, txt, csv). Client-side size validation (10MB) before API call.

**Alternatives considered**:
- Drag-and-drop upload zone → Rejected: Wireframe shows a simple attachment input, not a drop zone
- Base64 encoding → Rejected: Inefficient for files, FormData/multipart is standard

## R6: API Placeholder Design

**Decision**: Create the fetch call structure with a clearly marked placeholder URL and TODO comment. Use the project's standard `fetch` + `authToken` pattern. Return a mock success response when the placeholder is in use.

**Rationale**: User will provide the API endpoint later. The placeholder should be easy to find and swap — a single constant at the top of the component or in a dedicated api file.

**Alternatives considered**:
- Creating a new api file in `src/api/` → Could do this, but a single function in the component is simpler until the real API shape is known
- Using a feature flag → Over-engineering for a placeholder
