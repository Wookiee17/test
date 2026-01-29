# Quickstart: Meeting List Past & Upcoming Accordions

## Goal

Show meetings grouped into two accordions on the meeting list page:

- Upcoming meetings (existing lists)
- Past meetings (new `pastEventList` field)

Both accordions are expanded by default.

## How to verify locally

1. Open the Meetings page in the app.
2. Ensure the meeting list shows:
   - "Upcoming Meetings" accordion
   - "Past Meetings" accordion
3. Confirm both sections are expanded on first load.
4. Confirm collapsing/expanding each accordion hides/shows only its own section.

## Troubleshooting

- If past meetings do not show, confirm `/CD2B5156` response includes `pastEventList`.
- If UI renders but shows empty state, confirm the list is non-empty and items have valid `id`/`start` fields.
