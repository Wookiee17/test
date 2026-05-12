# Data Model: Meetings Join Button — Stop Listening State & Persistence

**Branch**: `5166-join-stop-listening` | **Date**: 2026-05-07

## ButtonState Enum

```
ButtonState = 'idle' | 'joining' | 'listening'
```

| Value | Display | Enabled | Persisted |
|-------|---------|---------|-----------|
| `idle` | "Join" | Yes (if joinable) | No |
| `joining` | "Joining..." | No | No |
| `listening` | "Stop Listening" | Yes (always) | Yes (`recording_{id}` = 'true') |

## State Transitions

```
idle ──[click Join, joinable]──► joining ──[API success]──► listening
                                          └──[API failure]──► idle

listening ──[click Stop Listening]──► idle
```

## localStorage Keys (per meeting)

| Key | Value | Set when | Cleared when |
|-----|-------|----------|--------------|
| `recording_{meetingId}` | `'true'` | Join API succeeds | Stop clicked OR join API fails |
| `callId` | meeting ID or API callId | Join API called | Stop clicked (if matches meeting ID) |
| `playbook_{meetingId}` | playbook ID | Playbook selected for join | Not cleared (historical) |

## Hydration on Mount

`MeetingCard` initializes `buttonState` from localStorage in the `useState` lazy initializer:

```
if localStorage.getItem(`recording_${meeting.id}`) === 'true'
  → ButtonState = 'listening'
else
  → ButtonState = 'idle'
```

No `useEffect` needed — synchronous check runs once at component mount.

## Props Delta (MeetingCardProps)

**Removed**: `joiningMeetingId: string | null`, `onJoin: (meetingId: string) => void`  
**Added**: nothing (state moves into the card)

**MeetingsPanel**: Remove `joiningMeetingId` state and `setJoiningMeetingId` callback.
