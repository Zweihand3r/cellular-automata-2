import {
  AGE_GRADIENT_STYLES,
  DECAY_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
  type ShadingMode,
} from '../../../constants/visualPresets';
import {
  selectIndexedLineageControlsAvailable,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { RandomizerControlGroupGap } from '../../components/domain/randomizer/RandomizerControlGroupGap';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerGradientRow } from '../../components/domain/randomizer/RandomizerGradientRow';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';

export function RandomizerVisualSection() {
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const lineageFeaturesAvailable = useInstrumentStore(
    selectIndexedLineageControlsAvailable,
  );
  const isLocked = useRandomizerStore((state) => state.locks.visual);
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedDecayGradientStyle = useRandomizerStore(
    (state) => state.strategies.decayGradient,
  );
  const selectedLifecycleGradientStyle = useRandomizerStore(
    (state) => state.strategies.lifecycleGradient,
  );
  const visualRandomizerOverride = useRandomizerStore(
    (state) => state.visualRandomizerOverride,
  );
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  return (
    <RandomizerSectionShell
      isLocked={isLocked}
      randomizeLabel="Randomize visual"
      sectionId="randomizer-visual"
      title="Visual"
      onLockToggle={() => toggleRandomizerLock('visual')}
      onRandomize={randomizeVisualSection}
    >
      {lineageFeaturesAvailable &&
      visualRandomizerOverride === 'lineage-tonal' ? (
        <ControlOverrideNote>
          Visual randomization is currently driven by the Lineages tonal generator.
        </ControlOverrideNote>
      ) : null}
      <RandomizerFieldLock
        lockTarget="backgroundColor"
        title="Background"
        value={backgroundColor.toUpperCase()}
      />
      <RandomizerFieldLock
        lockTarget="shadingMode"
        title="Shading Mode"
        value={formatShadingMode(shadingMode)}
      />
      <RandomizerControlGroupGap />
      <RandomizerFieldLock
        lockTarget="ageLoop"
        title="Age Loop"
        value={formatLoop(ageLoop)}
      />
      <RandomizerFieldLock
        lockTarget="ageLength"
        title="Age Length"
        value={formatLength(ageLength)}
      />
      <RandomizerGradientRow
        ariaLabel="Age randomizer style"
        label="Age Gradient"
        options={AGE_GRADIENT_STYLES}
        value={selectedAgeGradientStyle}
        onChange={(style) => setRandomizerStrategy('ageGradient', style)}
        onRandomize={randomizeAgeGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerFieldLock
        lockTarget="decayLoop"
        title="Decay Loop"
        value={formatLoop(decayLoop)}
      />
      <RandomizerFieldLock
        lockTarget="decayLength"
        title="Decay Length"
        value={formatLength(decayLength)}
      />
      <RandomizerGradientRow
        ariaLabel="Decay randomizer style"
        label="Decay Gradient"
        options={DECAY_GRADIENT_STYLES}
        value={selectedDecayGradientStyle}
        onChange={(style) => setRandomizerStrategy('decayGradient', style)}
        onRandomize={randomizeDecayGradient}
      />
      <RandomizerControlGroupGap />
      <RandomizerGradientRow
        ariaLabel="Lifecycle randomizer style"
        label="Lifecycle Gradient"
        options={LIFECYCLE_GRADIENT_STYLES}
        value={selectedLifecycleGradientStyle}
        onChange={(style) => setRandomizerStrategy('lifecycleGradient', style)}
        onRandomize={randomizeLifecycleGradient}
      />
    </RandomizerSectionShell>
  );
}

function formatLoop(loop: boolean) {
  return loop ? 'Loop' : 'Hold';
}

function formatLength(length: number) {
  return `${length} steps`;
}

function formatShadingMode(shadingMode: ShadingMode) {
  const labels: Record<ShadingMode, string> = {
    age: 'Age',
    decay: 'Decay',
    lifecycle: 'Lifecycle',
    mono: 'Mono',
    refractory: 'Refractory',
  };

  return labels[shadingMode];
}
