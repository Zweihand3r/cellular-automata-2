import type {
  InstrumentRandomizerFocusSelection,
  VolumeRandomizerFocus,
} from '../../../../state/randomizer/randomizerStrategyTypes';

export type RandomizerFocusOption<TFocus extends string> = {
  label: string;
  value: TFocus;
};

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'random', label: 'Random' },
  { value: 'maze', label: 'Maze' },
  { value: 'bloom', label: 'Bloom' },
  { value: 'circuit', label: 'Circuit' },
  { value: 'traces', label: 'Traces' },
  { value: 'domains', label: 'Domains' },
  { value: 'waves', label: 'Waves' },
] as const satisfies readonly RandomizerFocusOption<InstrumentRandomizerFocusSelection>[];

export const VOLUME_RANDOMIZER_FOCUS_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'structured', label: 'Structured' },
] as const satisfies readonly RandomizerFocusOption<VolumeRandomizerFocus>[];
