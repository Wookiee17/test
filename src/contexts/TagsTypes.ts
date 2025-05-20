export interface WebSocketTag {
  id: string;
  name: string;
  type_id: string;
  type_name: string;
}

export interface TagsContextType {
  wsTagsReceived: WebSocketTag[];
  addWsTag: (tag: WebSocketTag) => void;
  clearWsTags: () => void;
}
