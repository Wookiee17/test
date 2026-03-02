import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/utils";

export function useCurrentUserRole(): { roleId: string; isLoading: boolean } {
  const [roleId, setRoleId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/3F7E2A91`, {
          headers: { authToken: localStorage.getItem("authToken") || "" },
        });

        if (res.ok) {
          const data = await res.json();
          // Handle { roleId: "..." } or { id: "..." } or array shapes
          const id = data?.roleId || data?.id || (Array.isArray(data) && data[0]?.id) || "";
          setRoleId(id);
        }
      } catch (e) {
        console.error("Failed to fetch current user role", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRole();
  }, []);

  return { roleId, isLoading };
}
