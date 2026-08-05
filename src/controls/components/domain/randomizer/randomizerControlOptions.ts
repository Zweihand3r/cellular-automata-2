export const RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'structured', label: 'Structured' },
] as const;

export type RandomizerInstrumentFocus =
  (typeof RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS)[number]['value'];
