# Contracts: KB URL Management & Org Chart Source Tracking

No external contracts required for this feature.

**Reason**: This is a pure frontend feature that:
- Consumes existing backend APIs (no new API design needed)
- Adds a `source` field to existing API payloads (backend already supports it)
- Integrates a new list/delete UI using existing API patterns

All API endpoint IDs and payload shapes are documented in `data-model.md`.
