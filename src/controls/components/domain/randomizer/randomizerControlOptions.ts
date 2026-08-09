import type {
  InstrumentRandomizerFocus,
} from '../../../../state/randomizer/randomizerStrategyTypes';

export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'structured', label: 'Structured' },
] as const satisfies readonly {
  label: string;
  value: InstrumentRandomizerFocus;
}[];

export type {
  InstrumentRandomizerFocus,
} from '../../../../state/randomizer/randomizerStrategyTypes';
