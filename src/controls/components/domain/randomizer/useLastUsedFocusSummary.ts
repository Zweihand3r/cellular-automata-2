import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';

// The focus the last 2D Randomize used, whatever the Focus select shows now:
// Any's pick, the chosen focus, or Random when it fell back. Undefined until
// the first Randomize this session.
export function useLastUsedFocusSummary() {
  const lastUsedFocus = useRandomizerStore((state) => state.lastUsedFocus);

  if (lastUsedFocus === null) {
    return undefined;
  }

  const label = RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS.find(
    (option) => option.value === lastUsedFocus,
  )?.label ?? lastUsedFocus;

  return `Last used: ${label}`;
}
