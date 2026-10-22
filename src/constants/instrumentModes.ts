import type { DisplayMode } from './displayModes';

export type InstrumentMode = '2d' | '3d';
export type InstrumentViewMode = InstrumentMode | '2.5d';

export const DEFAULT_INSTRUMENT_MODE: InstrumentMode = '2d';

export function getInstrumentViewMode(
  instrumentMode: InstrumentMode,
  displayMode: DisplayMode,
): InstrumentViewMode {
  return instrumentMode === '2d' && displayMode === 'landscape'
    ? '2.5d'
    : instrumentMode;
}
