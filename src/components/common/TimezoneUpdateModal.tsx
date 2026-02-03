import { X, Loader2 } from "lucide-react";

interface TimezoneUpdateModalProps {
  isOpen: boolean;
  storedTimezone: string;
  currentTimezone: string;
  isUpdating: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

// Helper function to format timezone offset like UTC+05:30
function formatTimezoneDisplay(timezone: string): string {
  try {
    const now = new Date();
    
    // Get the offset in minutes
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    });

    // Force formatter usage so invalid timezones throw
    formatter.format(now);

    // Calculate UTC offset
    const localDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const offsetMinutes = (localDate.getTime() - utcDate.getTime()) / (1000 * 60);
    const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
    const offsetMins = Math.abs(offsetMinutes) % 60;
    const offsetSign = offsetMinutes >= 0 ? '+' : '-';
    const offsetString = `UTC${offsetSign}${String(offsetHours).padStart(2, '0')}:${String(offsetMins).padStart(2, '0')}`;

    return offsetString;
  } catch (error) {
    return timezone;
  }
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

  const formattedStoredTimezone = formatTimezoneDisplay(storedTimezone);
  const formattedCurrentTimezone = formatTimezoneDisplay(currentTimezone);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-teams rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-semibold">Time Zone Mismatch</h3>
          <button
            onClick={onDismiss}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
            disabled={isUpdating}
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>
        <div className="text-xs mb-6 space-y-4">
          <div className="space-y-1">
            <p>Your device time zone doesn't match your profile settings.</p>
            <p>Would you like to update your profile?</p>
          </div>
          <div className="border-t border-teams-hover/60 pt-4 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-foreground/70">Profile time zone:</span>
              <span className="font-mono text-sm">{formattedStoredTimezone}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-foreground/70">Current device time zone:</span>
              <span className="font-mono text-sm">{formattedCurrentTimezone}</span>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onDismiss}
            className="px-4 py-2 rounded-md bg-teams-hover teams-transition"
            disabled={isUpdating}
          >
            Keep Current
          </button>
          <button
            onClick={onUpdate}
            className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
            disabled={isUpdating}
          >
            {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Time Zone
          </button>
        </div>
      </div>
    </div>
  );
}

