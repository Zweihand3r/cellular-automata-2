import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import {
  RandomizerTargetSection,
} from '../../components/RandomizerTargetSection';
import {
  ControlSummary,
} from '../../components/ControlSummary';

export function VolumeRandomizerLineagesSection() {
  const lineageColorEnabled = useVolumeInstrumentStore(
    (state) => state.lineageColorEnabled,
  );
  const lineageMixAmount = useVolumeInstrumentStore(
    (state) => state.lineageMixAmount,
  );
  const lineages = useVolumeInstrumentStore(
    (state) => state.lineages,
  );
  const seedLineageStampMode = useVolumeInstrumentStore(
    (state) => state.seedLineageStampMode,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.lineages,
  );
  const randomizeLineageSection = useVolumeRandomizerStore(
    (state) => state.randomizeLineageSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <RandomizerTargetSection
      isLocked={isLocked}
      randomizeLabel="Randomize volume lineages"
      sectionId="volume-randomizer-lineages"
      title="Lineages"
      onLockToggle={() => toggleRandomizerLock('lineages')}
      onRandomize={randomizeLineageSection}
    >
      <ControlSummary
        detail={lineages.length > 1
          ? `${lineageColorEnabled ? 'Tint on' : 'Tint off'} · ${
              Math.round(lineageMixAmount * 100)
            }% strength · ${seedLineageStampMode} seed assignment`
          : 'Lineage inheritance and tint are inactive'}
        title={lineages.length > 1
          ? `${lineages.length} indexed lineages`
          : 'Single neutral lineage'}
      />
    </RandomizerTargetSection>
  );
}
