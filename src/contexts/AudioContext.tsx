import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { audioManager, type AudioSnapshot } from '../utils/audioManager';

const AudioStateContext = createContext<AudioSnapshot | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const snapshot = useSyncExternalStore(
    audioManager.subscribe,
    audioManager.getSnapshot,
    audioManager.getSnapshot,
  );

  // Buka kunci audio sesuai kebijakan autoplay browser pada interaksi pertama pengguna
  useEffect(() => {
    const unlock = () => {
      audioManager.markUserInteraction();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioManager.disposeAll();
    };
  }, []);

  return (
    <AudioStateContext.Provider value={snapshot}>
      {children}
    </AudioStateContext.Provider>
  );
};

export function useAudioSnapshot(): AudioSnapshot {
  const ctx = useContext(AudioStateContext);
  if (!ctx) {
    return audioManager.getSnapshot();
  }
  return ctx;
}
