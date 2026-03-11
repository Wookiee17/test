# Quickstart: Help & Support Dialog

## Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/components/support/SupportDialog.tsx` | CREATE | Support dialog component with form |
| `src/components/AppHeader.tsx` | MODIFY | Add help icon button after theme toggle |
| `src/App.tsx` | MODIFY | Add `/support` route for direct URL access |

## Key Integration Points

1. **AppHeader** (line ~448): Insert help icon button right after the theme toggle `</button>` closing tag
2. **App.tsx** (routes section): Add `/support` route wrapping Dashboard with support flag
3. **Toast notifications**: Import `toast` from `@/hooks/use-toast`
4. **Theme**: Use existing CSS variables (`bg-teams-header`, `text-foreground`, `border-teams-divider`, etc.)
5. **User data**: `localStorage.getItem('email')` for email, `profileData` for display name

## Dependencies (all existing)

- `lucide-react` — `HelpCircle`, `Paperclip`, `Send`, `Loader2` icons
- `@/components/ui/dialog` — Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
- `@/components/ui/button` — Button component
- `@/hooks/use-toast` — Toast notifications
- `next-themes` via `@/hooks/useTeamsTheme` — Theme awareness

## Quick Test

1. Run `npm run dev`
2. Log in to the app
3. Look for the `?` icon in the header (right of theme toggle)
4. Click it — dialog should open with pre-filled subject
5. Type a message, optionally attach a file
6. Click Send — should see success toast (mock API)
7. Toggle dark/light mode — dialog should match theme
8. Navigate to `/support` directly — dialog should auto-open
