import { getInstrumentViewMode, type InstrumentViewMode } from '../constants/instrumentModes';
import { useInstrumentModeStore } from './useInstrumentModeStore';
import { useInstrumentStore } from './useInstrumentStore';

export function useInstrumentViewMode() {
  const instrumentMode = useInstrumentModeStore((state) => state.instrumentMode);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  return getInstrumentViewMode(instrumentMode, displayMode);
}

export function setInstrumentViewMode(mode: InstrumentViewMode) {
  if (mode !== '3d') {
    useInstrumentStore.getState().setDisplayMode(mode === '2.5d' ? 'landscape' : 'flat');
  }
  useInstrumentModeStore.getState().setInstrumentMode(mode === '3d' ? '3d' : '2d');
}
