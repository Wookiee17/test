import type { Location } from "react-router-dom";

export type FilesMode = "my-files" | "content-manager";

interface BuildFilesLinkOptions {
  fileId: string;
  mode?: FilesMode;
  search?: string;
  status?: string;
  source?: string;
  highlight?: boolean;
}

export interface FilesDeepLinkQuery {
  fileId?: string;
  search?: string;
  status?: string;
  highlight: boolean;
  source?: string;
}

export const buildFilesDeepLink = ({
  fileId,
  mode = "my-files",
  search,
  status,
  source,
  highlight = true,
}: BuildFilesLinkOptions) => {
  const params = new URLSearchParams();
  params.set("fileId", fileId);

  if (search) {
    params.set("search", search);
  }

  if (status) {
    params.set("status", status);
  }

  if (source) {
    params.set("source", source);
  }

  if (!highlight) {
    params.set("highlight", "0");
  }

  const queryString = params.toString();
  return queryString ? `/${mode}?${queryString}` : `/${mode}`;
};

export const parseFilesDeepLink = (search: string): FilesDeepLinkQuery => {
  const params = new URLSearchParams(search);
  const fileId = params.get("fileId") || undefined;
  const searchValue = params.get("search") || undefined;
  const status = params.get("status") || undefined;
  const highlightParam = params.get("highlight");
  const source = params.get("source") || undefined;

  return {
    fileId,
    search: searchValue,
    status,
    source,
    highlight: highlightParam !== "0" && highlightParam !== "false",
  };
};

export const shouldClearFilesQuery = (location: Location) => Boolean(location.search);
