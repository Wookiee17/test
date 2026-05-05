import { useState } from "react";
import type { MeetingSummaryData } from "@/types/index";
import { MEETINGS_DATA_API_BASE_URL } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { trackEvent } from "@/utils/tracking";

interface UseMeetingSummaryEditProps {
  meetingId: string | undefined;
  summaryData: MeetingSummaryData | null;
  onSummaryUpdate: (data: MeetingSummaryData) => void;
}

interface UseMeetingSummaryEditReturn {
  isEditing: boolean;
  isSaving: boolean;
  editData: MeetingSummaryData | null;
  setEditData: React.Dispatch<React.SetStateAction<MeetingSummaryData | null>>;
  /** Data returned by the last successful save — use this to display updated content immediately */
  savedSummaryData: MeetingSummaryData | null;
  handleEdit: () => void;
  handleCancel: () => void;
  handleSave: () => Promise<void>;
}

export function useMeetingSummaryEdit({
  meetingId,
  summaryData,
  onSummaryUpdate,
}: UseMeetingSummaryEditProps): UseMeetingSummaryEditReturn {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<MeetingSummaryData | null>(null);
  // Holds the data returned by the most recent successful save so the UI can
  // update immediately without waiting for the parent prop to re-render.
  const [savedSummaryData, setSavedSummaryData] = useState<MeetingSummaryData | null>(null);
  const { toast } = useToast();

  // T003: Deep-copy summaryData into editData, enter edit mode
  // Prefer savedSummaryData (last API response) over the prop which may lag behind
  const handleEdit = () => {
    const source = savedSummaryData ?? summaryData;
    if (!source) return;
    setEditData(JSON.parse(JSON.stringify(source)));
    setIsEditing(true);

    trackEvent({
      page: "MeetingSummary",
      element: "EditButton",
      pageAction: "editClick",
      meetingId,
    });
  };

  // T003: Discard editData, exit edit mode without API call
  const handleCancel = () => {
    setIsEditing(false);
    setEditData(null);
    trackEvent({
      page: "MeetingSummary",
      element: "CancelButton",
      pageAction: "cancelClick",
      meetingId,
    });
  };

  // T004 + T005: PUT to B2F94A3C, handle success/error, update cache
  const handleSave = async () => {
    if (!editData || !meetingId) return;

    const authToken = localStorage.getItem("authToken");
    if (!authToken) return;

    setIsSaving(true);
    try {
      const response = await fetch(
        `${MEETINGS_DATA_API_BASE_URL}/api/v1/B2F94A3C?callID=${meetingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken,
          },
          body: JSON.stringify(editData),
        }
      );

      if (response.ok) {
        // T005: Success — parse response and update UI with returned data
        const responseBody = await response.json();
        const updatedData: MeetingSummaryData =
          responseBody?.data ?? editData;
        toast({
          title: "Summary saved successfully",
          variant: "default",
        });
        // Update local state immediately so UI reflects saved data right away
        setSavedSummaryData(updatedData);
        // Also propagate to parent cache (MeetingDetail → useMeetingCache)
        onSummaryUpdate(updatedData);
        setIsEditing(false);
        setEditData(null);
        // T006: Analytics — save success
        trackEvent({
          page: "MeetingSummary",
          element: "SaveButton",
          pageAction: "saveSuccess",
          meetingId,
        });
      } else {
        // T005: Error differentiation by status code
        let message = "Failed to save summary. Please try again.";
        if (response.status === 403) {
          message = "You don't have permission to edit this summary";
        } else if (response.status === 404) {
          message = "Meeting not found";
        }
        toast({ title: message, variant: "destructive" });
        // T006: Analytics — save error
        trackEvent({
          page: "MeetingSummary",
          element: "SaveButton",
          pageAction: "saveError",
          meetingId,
        });
      }
    } catch {
      // T005: Network failure
      toast({
        title: "Failed to save summary. Please try again.",
        variant: "destructive",
      });
      trackEvent({
        page: "MeetingSummary",
        element: "SaveButton",
        pageAction: "saveError",
        meetingId,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isEditing,
    isSaving,
    editData,
    setEditData,
    savedSummaryData,
    handleEdit,
    handleCancel,
    handleSave,
  };
}
