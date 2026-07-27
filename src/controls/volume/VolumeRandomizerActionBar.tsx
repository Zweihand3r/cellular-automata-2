import {
  useVolumeRandomizerStore,
  type VolumeInstrumentArchetypeSelection,
} from '../../state/useVolumeRandomizerStore';
import {
  RandomizerActionBarView,
} from '../components/domain/randomizer/RandomizerActionBar';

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
  const resetRandomizerArchetypes = useVolumeRandomizerStore(
    (state) => state.resetRandomizerArchetypes,
  );
  const resetRandomizerLocks = useVolumeRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useVolumeRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <RandomizerActionBarView
      onConfigure={onConfigure}
      onInstrumentFocusChange={(focus) =>
        setRandomizerArchetype(
          'instrument',
          focus as VolumeInstrumentArchetypeSelection,
        )}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      onResetArchetypes={resetRandomizerArchetypes}
      onResetLocks={resetRandomizerLocks}
      selectedInstrumentFocus={selectedInstrumentFocus}
      showResetActions={showResetActions}
    />
  );
}
