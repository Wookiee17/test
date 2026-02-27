import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/utils";

export function useCurrentUserRole(): { roleId: string; isLoading: boolean } {
  const [roleId, setRoleId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) {
          setIsLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/345C8531`, {
          headers: { authToken: localStorage.getItem("authToken") || "" },
        });

        if (res.ok) {
          const users: any[] = await res.json();
          const currentUser = users.find((u: any) => u.id === userId);
          // roles[].id is the role ID (confirmed from API response)
          const roleArray = currentUser?.roles || [];
          if (roleArray.length > 0) {
            setRoleId(roleArray[0].id || "");
          }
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
