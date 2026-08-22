import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
  type ShadingMode,
} from '../../../constants/visualPresets';
import { visualLayersToLegacyShadingMode } from '../../../visual/visualLayerCompatibility';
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
  const trailLength = useInstrumentStore((state) => state.trailLength);
  const trailLoop = useInstrumentStore((state) => state.trailLoop);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const lineageFeaturesAvailable = useInstrumentStore(
    selectIndexedLineageControlsAvailable,
  );
  const isLocked = useRandomizerStore((state) => state.locks.visual);
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedTrailGradientStyle = useRandomizerStore(
    (state) => state.strategies.trailGradient,
  );
  const selectedLifecycleGradientStyle = useRandomizerStore(
    (state) => state.strategies.lifecycleGradient,
  );
  const visualRandomizerOverride = useRandomizerStore(
    (state) => state.visualRandomizerOverride,
  );
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeTrailGradient = useRandomizerStore((state) => state.randomizeTrailGradient);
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
        lockTarget="composition"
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
        lockTarget="trailLoop"
        title="Trails Loop"
        value={formatLoop(trailLoop)}
      />
      <RandomizerFieldLock
        lockTarget="trailLength"
        title="Trails Length"
        value={formatLength(trailLength)}
      />
      <RandomizerGradientRow
        ariaLabel="Trails randomizer style"
        label="Trails Gradient"
        options={TRAIL_GRADIENT_STYLES}
        value={selectedTrailGradientStyle}
        onChange={(style) => setRandomizerStrategy('trailGradient', style)}
        onRandomize={randomizeTrailGradient}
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
    decay: 'Trails',
    lifecycle: 'Lifecycle',
    mono: 'Mono',
    refractory: 'Refractory',
  };

  return labels[shadingMode];
}
