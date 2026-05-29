import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CORE_API_BASE_URL, API_ENDPOINTS } from "@/lib/utils"
import { useToast } from "@/components/ui/use-toast"
import type { UnhandledEventsFilter, UnhandledEventsPage } from "@/types"

interface MarkEventHandledVariables {
  id: string
  handled: boolean
}

/**
 * SAL-130: Mutation hook for PATCH /api/v1/D7B25E3C.
 *
 * Applies an optimistic update to the query cache on mutate,
 * reverts on error (with a toast), and invalidates on settle.
 *
 * Only the event owner can mark events — the server returns 404
 * for non-owner attempts (conflated with not-found for security).
 */
export function useMarkEventHandled(filter: UnhandledEventsFilter) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const queryKey = ["unhandledEvents", filter]

  return useMutation<void, Error & { status?: number }, MarkEventHandledVariables, { prev: unknown }>({
    mutationFn: async ({ id, handled }) => {
      const authToken = localStorage.getItem("authToken") ?? ""
      const url = `${CORE_API_BASE_URL}/${API_ENDPOINTS.MARK_UNHANDLED_EVENT}?id=${encodeURIComponent(id)}&handled=${handled}`

      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          authToken,
          "Content-Type": "application/json",
          accept: "application/json",
        },
      })

      if (!response.ok) {
        const err = new Error(`Failed to update event: ${response.status}`) as Error & { status: number }
        err.status = response.status
        throw err
      }
    },

    onMutate: async ({ id, handled }) => {
      // Cancel any in-flight refetches to prevent them overwriting the optimistic update
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value for rollback
      const prev = queryClient.getQueryData(queryKey)

      // Optimistically update the cache
      queryClient.setQueryData<UnhandledEventsPage>(queryKey, (old) => {
        if (!old) return old
        return {
          ...old,
          items: old.items.map((e) =>
            e.id === id ? { ...e, handled } : e
          ),
        }
      })

      return { prev }
    },

    onError: (_error, _variables, context) => {
      // Revert to the snapshot
      if (context?.prev !== undefined) {
        queryClient.setQueryData(queryKey, context.prev)
      }

      toast({
        variant: "destructive",
        title: "Couldn't update",
        description: "Please try again.",
      })
    },

    onSettled: () => {
      // Sync with server state
      queryClient.invalidateQueries({ queryKey })
    },
  })
}
