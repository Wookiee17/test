# Quickstart: Meeting Summary Delivery

**Branch**: `018-meeting-summary-delivery` | **Date**: 2026-05-21

---

## Scenario 1 — Basic WS-push happy path (US1)

The rep opens the post-meeting view. The hook auto-triggers, WS push arrives, consumer renders payload.

```tsx
// In PostMeetingSummaryPage.tsx (or any post-meeting consumer)
import { useSummaryDelivery } from "@/components/meetings/hooks/useSummaryDelivery"
import { useMeetingCache } from "@/components/meetings/hooks/useMeetingCache"

function PostMeetingSummaryPage({ callId }: { callId: string }) {
  const { refreshSummary } = useMeetingCache(callId)

  const { status, payload, error, retry } = useSummaryDelivery(callId, "meeting_summary")

  // When polling completes, re-fetch the payload via the existing data layer
  useEffect(() => {
    if (status === "completed_payload_pending") {
      refreshSummary()
    }
  }, [status, refreshSummary])

  if (status === "idle" || status === "processing") {
    return <SummarySkeleton />
  }
  if (status === "error") {
    return <SummaryError message={error} onRetry={retry} />
  }
  // status === "completed" — payload from WS push
  // status === "completed_payload_pending" — useMeetingCache data will update via refreshSummary
  return <SummaryContent />
}
```

---

## Scenario 2 — Two concurrent jobs for the same call (US2)

Two consumers mount simultaneously for meeting + cumulative summary. Each gets its own state object; pushes are routed by `job_id`.

```tsx
function PostMeetingDualSummary({ callId }: { callId: string }) {
  const meeting = useSummaryDelivery(callId, "meeting_summary")
  const cumulative = useSummaryDelivery(callId, "cumulative_summary")

  // Each hook instance tracks its own job_id.
  // When the meeting_summary push arrives first, only `meeting.status` → "completed".
  // `cumulative.status` stays "processing" until its own push arrives.
  return (
    <>
      <MeetingSummaryCard status={meeting.status} payload={meeting.payload} />
      <CumulativeSummaryCard status={cumulative.status} payload={cumulative.payload} />
    </>
  )
}
```

---

## Scenario 3 — Polling fallback (US3, US5)

WS is unavailable (firewall). The service skips WS, triggers REST immediately, polls until completed.
Consumer experience is identical — only the timing differs.

```tsx
// Same consumer code as Scenario 1.
// The service handles the WS-unavailable detection internally.
// Consumer sees: "idle" → "processing" → "completed_payload_pending"
// Then: refreshSummary() in the useEffect fetches the actual payload.
```

---

## Scenario 4 — Error state + retry (US6)

```tsx
function SummaryWithRetry({ callId }: { callId: string }) {
  const { status, error, retry } = useSummaryDelivery(callId, "meeting_summary")

  if (status === "error") {
    return (
      <div>
        <p>Summary generation failed: {error}</p>
        <button onClick={retry}>Try again</button>
      </div>
    )
  }
  return <SummaryContent />
}
```

`retry()` resets state to `"processing"` and re-runs the full flow (WS subscribe → REST trigger → push/poll).

---

## Scenario 5 — Two components sharing the same summary (fan-out, US2 edge case)

If two components mount for the same `(call_id, type)`, only one REST trigger fires. Both receive the push.

```tsx
// Component A — summary tab
const summaryA = useSummaryDelivery(callId, "meeting_summary")

// Component B — SAL-435 Other Attendee surfacing (reads from payload)
const summaryB = useSummaryDelivery(callId, "meeting_summary")

// Both summaryA.status and summaryB.status transition to "completed" at the same time.
// summaryA.payload === summaryB.payload (same push dispatched to both via fan-out).
```

---

## Test integration (Vitest + mock WS)

```typescript
import { createMockWsServer } from "vitest-websocket-mock"
import { renderHook, act } from "@testing-library/react"
import { useSummaryDelivery } from "@/components/meetings/hooks/useSummaryDelivery"

it("transitions to completed when WS push arrives", async () => {
  const server = createMockWsServer("wss://test-api/api/v1/ws/summary")

  const { result } = renderHook(() =>
    useSummaryDelivery("call-123", "meeting_summary")
  )

  // Mock REST 202 response
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 202,
    json: async () => ({ data: { job_id: "job-abc" } }),
  })

  // Wait for subscribe message
  await server.connected
  await expect(server).toReceiveMessage(
    JSON.stringify({ action: "subscribe", call_id: "call-123" })
  )

  // Push completion
  act(() => {
    server.send(JSON.stringify({
      type: "meeting_summary",
      job_id: "job-abc",
      call_id: "call-123",
      status: "completed",
      payload: { overview: "Great call" },
      error: null,
    }))
  })

  expect(result.current.status).toBe("completed")
  expect(result.current.payload).toEqual({ overview: "Great call" })

  server.close()
})
```

---

## Analytics events emitted

| Event | When | Properties |
|-------|------|------------|
| `summary_delivery_completed_ws` | WS push success | `type`, `duration_ms` |
| `summary_delivery_completed_poll` | Poll confirms completed | `type`, `duration_ms` |
| `summary_delivery_error` | Terminal error state | `type`, `error_kind` |
| `summary_ws_unavailable_fallback` | WS skipped, polling from start | `call_id` |
