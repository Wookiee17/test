import { API_BASE_URL, GetMenuItems } from "@/lib/utils";

const VERSION_ENDPOINT = GetMenuItems;
const VERSION_BASE_URL =
  API_BASE_URL?.trim() ||
  import.meta.env.VITE_VERSION_CHECK_BASE_URL?.trim() ||
  "https://saleslifedevelop.azurewebsites.net";

type VersionResponse = {
  version?: string;
  appVersion?: string;
  data?: {
    version?: string;
    appVersion?: string;
  };
};

interface FetchVersionOptions {
  signal?: AbortSignal;
}

export const fetchLiveVersion = async (
  options: FetchVersionOptions = {}
): Promise<string | null> => {
  if (typeof window === "undefined") {
    return null;
  }

  const baseUrl = VERSION_BASE_URL;

  const authToken = localStorage.getItem("authToken") || "";

  const response = await fetch(`${baseUrl}/${VERSION_ENDPOINT}`, {
    method: "GET",
    headers: {
      accept: "application/json",
      ...(authToken ? { authToken } : {}),
    },
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch live version (${response.status})`);
  }

  const payload = (await response.json()) as VersionResponse;

  const version =
    payload?.version ??
    payload?.appVersion ??
    payload?.data?.version ??
    payload?.data?.appVersion ??
    null;

  if (typeof version === "string" && version.trim().length > 0) {
    return version.trim();
  }

  console.warn("Version check response did not include a version identifier");
  return null;
};
