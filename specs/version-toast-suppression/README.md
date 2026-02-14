# Version Toast Suppression

Feature specification and implementation for suppressing version update notifications in non-production environments.

## Files
- `spec.md` - Feature specification with user stories and requirements
- `plan.md` - Technical implementation plan and strategy
- `tasks.md` - Detailed task breakdown and implementation order

## Summary
Prevents the "New version available" toast from appearing in development and staging environments by improving environment detection and adding early return logic to the version check hook.

## Status
✅ Implemented - Changes applied to `src/hooks/useVersionCheck.ts` and `src/version.ts`
