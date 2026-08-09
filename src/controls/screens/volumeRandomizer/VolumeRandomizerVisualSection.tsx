import {
  AGE_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
  REFRACTORY_GRADIENT_STYLES,
} from '../../../constants/visualPresets';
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
  const selectedAgeGradientStyle = useVolumeRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedLifecycleGradientStyle = useVolumeRandomizerStore(
    (state) => state.strategies.lifecycleGradient,
  );
  const selectedRefractoryGradientStyle = useVolumeRandomizerStore(
    (state) => state.strategies.refractoryGradient,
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
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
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
        ariaLabel="Volume age gradient randomizer style"
        label="Age Gradient"
        options={AGE_GRADIENT_STYLES}
        value={selectedAgeGradientStyle}
        onChange={(style) =>
          setRandomizerStrategy('ageGradient', style)}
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
        ariaLabel="Volume refractory gradient randomizer style"
        label="Refractory Gradient"
        options={REFRACTORY_GRADIENT_STYLES}
        value={selectedRefractoryGradientStyle}
        onChange={(style) =>
          setRandomizerStrategy('refractoryGradient', style)}
        onRandomize={randomizeRefractoryGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerGradientRow
        ariaLabel="Volume lifecycle gradient randomizer style"
        label="Lifecycle Gradient"
        options={LIFECYCLE_GRADIENT_STYLES}
        value={selectedLifecycleGradientStyle}
        onChange={(style) =>
          setRandomizerStrategy('lifecycleGradient', style)}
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
