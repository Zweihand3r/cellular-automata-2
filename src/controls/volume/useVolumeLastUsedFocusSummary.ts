import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { formatLastUsedFocusSummary } from '../components/domain/randomizer/lastUsedFocusSummary';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';

// The focus the last Volume Randomize used: Any's pick or the chosen focus.
export function useVolumeLastUsedFocusSummary() {
  const lastUsedFocus = useVolumeRandomizerStore((state) => state.lastUsedFocus);

  return formatLastUsedFocusSummary(
    lastUsedFocus,
    VOLUME_RANDOMIZER_FOCUS_OPTIONS,
  );
}
