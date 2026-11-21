import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RandomizerActionBarView,
} from '../components/domain/randomizer/RandomizerActionBar';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import { useVolumeLastUsedFocusSummary } from './useVolumeLastUsedFocusSummary';
import { VolumeUnsupportedFocusNote } from './VolumeUnsupportedFocusNote';

export function VolumeRandomizerActionBar({
  onConfigure,
  showResetLocks = true,
}: {
  onConfigure?: () => void;
  showResetLocks?: boolean;
}) {
  const randomizeAllInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const preferCuratedRules = useVolumeRandomizerStore(
    (state) => state.preferCuratedRules,
  );
  const resetRandomizerLocks = useVolumeRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useVolumeRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setPreferCuratedRules = useVolumeRandomizerStore(
    (state) => state.setPreferCuratedRules,
  );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const focusSummary = useVolumeLastUsedFocusSummary();

  return (
    <RandomizerActionBarView
      focusNote={<VolumeUnsupportedFocusNote />}
      focusSummary={focusSummary}
      focusOptions={VOLUME_RANDOMIZER_FOCUS_OPTIONS}
      onConfigure={onConfigure}
      onForceRandomize={randomizeAllInstrument}
      onInstrumentFocusChange={(focus) =>
        setRandomizerStrategy('instrument', focus)}
      onPreferCuratedRulesChange={setPreferCuratedRules}
      onRandomize={randomizeInstrument}
      onResetLocks={resetRandomizerLocks}
      preferCuratedRules={preferCuratedRules}
      selectedInstrumentFocus={selectedInstrumentFocus}
      showResetLocks={showResetLocks}
    />
  );
}
