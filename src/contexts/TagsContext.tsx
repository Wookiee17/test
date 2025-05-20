import React, { createContext, useState, ReactNode } from 'react';
import { WebSocketTag, TagsContextType } from '@/contexts/TagsTypes';

const TagsContext = createContext<TagsContextType | undefined>(undefined);

export const TagsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wsTagsReceived, setWsTagsReceived] = useState<WebSocketTag[]>([]);

  const addWsTag = (tag: WebSocketTag) => {
    setWsTagsReceived(prevTags => {
      // Check if tag already exists to avoid duplicates
      if (prevTags.some(t => t.id === tag.id)) {
        return prevTags;
      }
      return [...prevTags, tag];
    });
  };

  const clearWsTags = () => {
    setWsTagsReceived([]);
  };

  return (
    <TagsContext.Provider value={{ wsTagsReceived, addWsTag, clearWsTags }}>
      {children}
    </TagsContext.Provider>
  );
};

export { TagsContext };
