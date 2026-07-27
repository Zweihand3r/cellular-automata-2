import {
  AGE_GRADIENT_ARCHETYPES,
} from '../../../constants/visualPresets';
import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import {
  RandomizerGradientRow,
} from '../../components/domain/randomizer/RandomizerGradientRow';
import {
  RandomizerControlGroupGap,
} from '../../components/domain/randomizer/RandomizerControlGroupGap';
import {
  RandomizerSectionShell,
} from '../../components/domain/randomizer/RandomizerSectionShell';
import {
  VolumeRandomizerFieldLock,
} from '../../volume/VolumeRandomizerFieldLock';

export function VolumeRandomizerVisualSection() {
  const ageLength = useVolumeInstrumentStore(
    (state) => state.ageLength,
  );
  const ageLoop = useVolumeInstrumentStore(
    (state) => state.ageLoop,
  );
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore(
    (state) => state.colorMode,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.visual,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeVisualSection = useVolumeRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize visual"
      sectionId="volume-randomizer-visual"
      title="Visual"
      onLockToggle={() => toggleRandomizerLock('visual')}
      onRandomize={randomizeVisualSection}
    >
      <VolumeRandomizerFieldLock
        lockTarget="backgroundColor"
        title="Background"
        value={backgroundColor.toUpperCase()}
      />
      <VolumeRandomizerFieldLock
        lockTarget="colorMode"
        title="Shading Mode"
        value={colorMode === 'age' ? 'Age' : 'Mono'}
      />
      <RandomizerControlGroupGap />
      <VolumeRandomizerFieldLock
        lockTarget="ageLoop"
        title="Age Loop"
        value={ageLoop ? 'Loop' : 'Hold'}
      />
      <VolumeRandomizerFieldLock
        lockTarget="ageLength"
        title="Age Length"
        value={`${ageLength} steps`}
      />
      <RandomizerGradientRow
        ariaLabel="Volume age gradient randomizer archetype"
        label="Age Gradient"
        options={AGE_GRADIENT_ARCHETYPES}
        value={selectedAgeArchetype}
        onChange={(archetype) =>
          setRandomizerArchetype('ageGradient', archetype)}
        onRandomize={randomizeAgeGradient}
      />
    </RandomizerSectionShell>
  );
}
