import { X, Loader2 } from "lucide-react";

interface TimezoneUpdateModalProps {
  isOpen: boolean;
  storedTimezone: string;
  currentTimezone: string;
  isUpdating: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

export function TimezoneUpdateModal({
  isOpen,
  storedTimezone,
  currentTimezone,
  isUpdating,
  onUpdate,
  onDismiss,
}: TimezoneUpdateModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-teams rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Update Timezone</h3>
          <button
            onClick={onDismiss}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            disabled={isUpdating}
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>
        <p className="text-sm mb-6">
          Your profile timezone <strong>({storedTimezone})</strong> differs from
          your current timezone <strong>({currentTimezone})</strong>. Do you want
          to update it?
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onDismiss}
            className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
            disabled={isUpdating}
          >
            Cancel
          </button>
          <button
            onClick={onUpdate}
            className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
            disabled={isUpdating}
          >
            {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Timezone
          </button>
        </div>
      </div>
    </div>
  );
}
