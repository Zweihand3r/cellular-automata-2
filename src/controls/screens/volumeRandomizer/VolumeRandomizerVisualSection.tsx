import {
  AGE_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../../constants/visualPresets';
import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../../constants/volumeVisualPresets';
import type { VolumeColorMode } from '../../../state/volume/volumeTypes';
import {
  getVolumeRefractoryStateCount,
} from '../../../simulation/volume/rules/volumeRule';
import {
  useVolumeInstrumentStore,
} from '../../../state/useVolumeInstrumentStore';
import {
  useVolumeRandomizerStore,
} from '../../../state/useVolumeRandomizerStore';
import {
  RandomizerGradientRow,
} from '../../components/domain/randomizer/RandomizerGradientRow';
import { ControlSummary } from '../../components/layout/ControlSummary';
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
  const stateCount = useVolumeInstrumentStore(
    (state) => state.stateCount,
  );
  const isLocked = useVolumeRandomizerStore(
    (state) => state.locks.visual,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedLifecycleArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const selectedRefractoryArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.refractoryGradient,
  );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeLifecycleGradient = useVolumeRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeRefractoryGradient = useVolumeRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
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
        value={formatColorMode(colorMode)}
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
      <RandomizerControlGroupGap />
      <ControlSummary
        detail={`${getVolumeRefractoryStateCount(stateCount)} refractory`}
        title="Rule States"
      >
        <output>C{stateCount}</output>
      </ControlSummary>
      <RandomizerGradientRow
        ariaLabel="Volume refractory gradient randomizer archetype"
        label="Refractory Gradient"
        options={REFRACTORY_GRADIENT_ARCHETYPES}
        value={selectedRefractoryArchetype}
        onChange={(archetype) =>
          setRandomizerArchetype('refractoryGradient', archetype)}
        onRandomize={randomizeRefractoryGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerGradientRow
        ariaLabel="Volume lifecycle gradient randomizer archetype"
        label="Lifecycle Gradient"
        options={LIFECYCLE_GRADIENT_ARCHETYPES}
        value={selectedLifecycleArchetype}
        onChange={(archetype) =>
          setRandomizerArchetype('lifecycleGradient', archetype)}
        onRandomize={randomizeLifecycleGradient}
      />
    </RandomizerSectionShell>
  );
}

function formatColorMode(colorMode: VolumeColorMode) {
  const labels: Record<VolumeColorMode, string> = {
    age: 'Age',
    lifecycle: 'Lifecycle',
    mono: 'Mono',
    refractory: 'Refractory',
  };

  return labels[colorMode];
}
