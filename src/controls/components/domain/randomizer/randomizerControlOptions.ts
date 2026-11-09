import type {
  InstrumentRandomizerFocus,
  VolumeRandomizerFocus,
} from '../../../../state/randomizer/randomizerStrategyTypes';

export type RandomizerFocusOption<TFocus extends string> = {
  label: string;
  value: TFocus;
};

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'structured', label: 'Structured' },
  { value: 'bloom', label: 'Bloom' },
] as const satisfies readonly RandomizerFocusOption<InstrumentRandomizerFocus>[];

export const VOLUME_RANDOMIZER_FOCUS_OPTIONS = [
  { value: 'random', label: 'Random' },
  { value: 'structured', label: 'Structured' },
] as const satisfies readonly RandomizerFocusOption<VolumeRandomizerFocus>[];
