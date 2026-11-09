import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RandomizerActionBarView,
} from '../components/domain/randomizer/RandomizerActionBar';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';

export function VolumeRandomizerActionBar({
  onConfigure,
  showResetActions = true,
}: {
  onConfigure?: () => void;
  showResetActions?: boolean;
}) {
  const randomizeAllInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const resetRandomizerStrategies = useVolumeRandomizerStore(
    (state) => state.resetRandomizerStrategies,
  );
  const resetRandomizerLocks = useVolumeRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useVolumeRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );

  return (
    <RandomizerActionBarView
      focusOptions={VOLUME_RANDOMIZER_FOCUS_OPTIONS}
      onConfigure={onConfigure}
      onInstrumentFocusChange={(focus) =>
        setRandomizerStrategy('instrument', focus)}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      onResetStrategies={resetRandomizerStrategies}
      onResetLocks={resetRandomizerLocks}
      selectedInstrumentFocus={selectedInstrumentFocus}
      showResetActions={showResetActions}
    />
  );
}
