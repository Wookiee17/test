import React, { createContext, useState, ReactNode } from 'react';
import { WebSocketSoundbite, SoundbitesContextType } from '@/contexts/SoundbitesTypes';

const SoundbitesContext = createContext<SoundbitesContextType | undefined>(undefined);

export const SoundbitesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wsSoundbites, setWsSoundbites] = useState<WebSocketSoundbite[]>([]);

  const addWsSoundbite = (soundbite: WebSocketSoundbite) => {
    setWsSoundbites(prevSoundbites => {
      // Check if soundbite already exists to avoid duplicates
      if (prevSoundbites.some(s => s.id === soundbite.id)) {
        return prevSoundbites;
      }
      return [...prevSoundbites, soundbite];
    });
  };

  const clearWsSoundbites = () => {
    setWsSoundbites([]);
  };

  return (
    <SoundbitesContext.Provider value={{ wsSoundbites, addWsSoundbite, clearWsSoundbites }}>
      {children}
    </SoundbitesContext.Provider>
  );
};

export { SoundbitesContext };
