import { useState, useEffect } from "react";
import { DateTime } from "luxon";
import { API_BASE_URL } from "@/lib/utils";

interface TimezoneData {
  stored: string;
  current: string;
}

export function useTimezoneCheck() {
  const [showTimezoneModal, setShowTimezoneModal] = useState(false);
  const [timezoneData, setTimezoneData] = useState<TimezoneData | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const checkTimezone = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) return;

        // If user previously chose to keep their current profile timezone for this login,
        // don't show the modal again until they log out (logout clears localStorage).
        const timezoneDismissed = localStorage.getItem("timezoneDismissed");
        if (timezoneDismissed === "true") {
          return;
        }

        const settingId = "019642f3-12a7-797f-a9fa-a05bf03bf60e";

        // Fetch stored timezone(s)
        const getRes = await fetch(
          `${API_BASE_URL}/52CF3957?settingId=${settingId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              authToken: authToken,
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (!getRes.ok) {
          console.debug("Failed to fetch stored timezone setting");
          return;
        }

        const storedText = await getRes.text();
        const storedOffsets = storedText
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        // Compute current timezone offset in +HH:MM / -HH:MM format
        const dt = DateTime.local();
        const offsetMinutes = dt.offset; // minutes
        const sign = offsetMinutes >= 0 ? "+" : "-";
        const hours = Math.floor(Math.abs(offsetMinutes) / 60)
          .toString()
          .padStart(2, "0");
        const minutes = (Math.abs(offsetMinutes) % 60)
          .toString()
          .padStart(2, "0");
        const currentOffset = `${sign}${hours}:${minutes}`;

        // Normalize stored offsets to always have +/- sign for comparison
        const normalizedStoredOffsets = storedOffsets.map((offset) => {
          if (!offset.startsWith("+") && !offset.startsWith("-")) {
            return `+${offset}`;
          }
          return offset;
        });

        const matches = normalizedStoredOffsets.includes(currentOffset);
        if (matches) return; // nothing to do

        // Show modal
        setTimezoneData({
          stored: storedOffsets.join(", "),
          current: currentOffset,
        });
        setShowTimezoneModal(true);
      } catch (err) {
        console.error("Timezone check failed:", err);
      }
    };

    checkTimezone();
  }, []);

  const handleTimezoneUpdate = async () => {
    if (!timezoneData) return;

    setIsUpdating(true);
    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) return;

      const settingId = "019642f3-12a7-797f-a9fa-a05bf03bf60e";

      const postRes = await fetch(
        `${API_BASE_URL}/8D4196C7?settingId=${settingId}&settingValue=${encodeURIComponent(
          timezoneData.current
        )}&isForced=true`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!postRes.ok) {
        console.error("Failed to save updated timezone setting");
      }
    } catch (err) {
      console.error("Timezone update failed:", err);
    } finally {
      setIsUpdating(false);
      setShowTimezoneModal(false);
      setTimezoneData(null);
    }
  };

  const handleDismiss = () => {
    // Remember the user's choice to keep current profile timezone for this login session
    try {
      localStorage.setItem("timezoneDismissed", "true");
    } catch (err) {
      console.debug("Failed to persist timezone dismissal flag", err);
    }
    setShowTimezoneModal(false);
    setTimezoneData(null);
  };

  return {
    showTimezoneModal,
    timezoneData,
    isUpdating,
    handleTimezoneUpdate,
    handleDismiss,
  };
}
