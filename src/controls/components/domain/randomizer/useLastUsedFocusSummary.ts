import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { formatLastUsedFocusSummary } from './lastUsedFocusSummary';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';

// The focus the last 2D Randomize used: Any's pick, the chosen focus, or
// Random when it fell back.
export function useLastUsedFocusSummary() {
  const lastUsedFocus = useRandomizerStore((state) => state.lastUsedFocus);

  return formatLastUsedFocusSummary(
    lastUsedFocus,
    RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  );
}
