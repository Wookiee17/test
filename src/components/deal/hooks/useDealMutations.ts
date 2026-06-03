import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { Deal, CreateDealRequest, UpdateDealRequest } from "@/types";

export function useDealMutations() {
  const getAuthToken = () => localStorage.getItem("authToken") || "";

  const createDeal = async (payload: CreateDealRequest): Promise<Deal> => {
    const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_CREATE}`, {
      method: "POST",
      headers: {
        authToken: getAuthToken(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to create deal: ${response.status}`);
    }

    return response.json();
  };

  const updateDeal = async (id: string, payload: UpdateDealRequest): Promise<Deal> => {
    const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_UPDATE}/${id}`, {
      method: "PATCH",
      headers: {
        authToken: getAuthToken(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to update deal: ${response.status}`);
    }

    return response.json();
  };

  const deleteDeal = async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.DEAL_DELETE}/${id}`, {
      method: "DELETE",
      headers: {
        authToken: getAuthToken(),
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete deal: ${response.status}`);
    }
  };

  return { createDeal, updateDeal, deleteDeal };
}
