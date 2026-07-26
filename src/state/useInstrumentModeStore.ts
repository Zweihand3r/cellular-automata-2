import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DEFAULT_INSTRUMENT_MODE,
  type InstrumentMode,
} from '../constants/instrumentModes';

type InstrumentModeState = {
  instrumentMode: InstrumentMode;
};

type InstrumentModeActions = {
  setInstrumentMode: (instrumentMode: InstrumentMode) => void;
};

type InstrumentModeStore = InstrumentModeState & InstrumentModeActions;

export const useInstrumentModeStore = create<InstrumentModeStore>()(
  persist(
    (set) => ({
      instrumentMode: DEFAULT_INSTRUMENT_MODE,
      setInstrumentMode: (instrumentMode) => {
        set({ instrumentMode });
      },
    }),
    {
      name: 'ca2-instrument-mode-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        instrumentMode: state.instrumentMode,
      }),
      merge: (persistedState, currentState) => {
        const persistedModeState = persistedState as
          | Partial<InstrumentModeState>
          | undefined;
        const instrumentMode = persistedModeState?.instrumentMode;

        return {
          ...currentState,
          instrumentMode:
            instrumentMode === '3d'
              ? instrumentMode
              : DEFAULT_INSTRUMENT_MODE,
        };
      },
    },
  ),
);
