import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createOtherAttendee,
  type AddOtherAttendeeRequest,
  type AddOtherAttendeeResponse,
  type AddOtherAttendeeError,
} from "@/api/attendeesApi";

interface UseAddOtherAttendeeOptions {
  meetingId: string;
  onSuccess?: (response: AddOtherAttendeeResponse) => void;
  onError?: (error: AddOtherAttendeeError) => void;
}

// SAL-435 — wraps the POST /F4A3B8C2 call as a TanStack mutation and invalidates
// any meeting-detail queries keyed by meetingId so the Attendees card re-renders
// with the newly-linked attendee.
export function useAddOtherAttendee({ meetingId, onSuccess, onError }: UseAddOtherAttendeeOptions) {
  const queryClient = useQueryClient();
  return useMutation<AddOtherAttendeeResponse, AddOtherAttendeeError, AddOtherAttendeeRequest>({
    mutationFn: (body) => createOtherAttendee(body),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["meeting", meetingId] });
      queryClient.invalidateQueries({ queryKey: ["meetingDetail", meetingId] });
      onSuccess?.(response);
    },
    onError: (err) => onError?.(err),
  });
}
