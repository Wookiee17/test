import { useContext } from 'react';
import { SoundbitesContext } from './SoundbitesContext';
import { SoundbitesContextType } from './SoundbitesTypes';

export const useSoundbitesContext = (): SoundbitesContextType => {
  const context = useContext(SoundbitesContext);
  
  if (context === undefined) {
    throw new Error('useSoundbitesContext must be used within a SoundbitesProvider');
  }
  
  return context;
};
