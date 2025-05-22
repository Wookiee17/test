export interface WebSocketSoundbite {
  id: string;
  phrase: string;
  context: string;
}

export interface SoundbitesContextType {
  wsSoundbites: WebSocketSoundbite[];
  addWsSoundbite: (soundbite: WebSocketSoundbite) => void;
  clearWsSoundbites: () => void;
}
