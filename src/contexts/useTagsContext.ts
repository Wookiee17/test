import { useContext } from 'react';
import { TagsContext } from './TagsContext';
import { TagsContextType } from './TagsTypes';

export const useTagsContext = (): TagsContextType => {
  const context = useContext(TagsContext);
  if (context === undefined) {
    throw new Error('useTagsContext must be used within a TagsProvider');
  }
  return context;
};
