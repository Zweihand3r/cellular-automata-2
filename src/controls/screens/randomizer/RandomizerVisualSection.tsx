import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  type ShadingMode,
} from '../../../constants/visualPresets';
import {
  selectIndexedLineageControlsAvailable,
  useInstrumentStore,
} from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { ControlOverrideNote } from '../../components/layout/ControlOverrideNote';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import { RandomizerGradientRow } from '../../components/domain/randomizer/RandomizerGradientRow';
import { RandomizerSectionShell } from '../../components/domain/randomizer/RandomizerSectionShell';
import './RandomizerVisualSection.css';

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
  const selectedAgeArchetype = useRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedDecayArchetype = useRandomizerStore(
    (state) => state.archetypes.decayGradient,
  );
  const selectedLifecycleArchetype = useRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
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
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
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
      <div className="randomizer-visual-group-gap" aria-hidden="true" />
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
        ariaLabel="Age randomizer archetype"
        label="Age Gradient"
        options={AGE_GRADIENT_ARCHETYPES}
        value={selectedAgeArchetype}
        onChange={(archetype) => setRandomizerArchetype('ageGradient', archetype)}
        onRandomize={randomizeAgeGradient}
      />
      <div className="randomizer-visual-group-gap" aria-hidden="true" />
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
        ariaLabel="Decay randomizer archetype"
        label="Decay Gradient"
        options={DECAY_GRADIENT_ARCHETYPES}
        value={selectedDecayArchetype}
        onChange={(archetype) => setRandomizerArchetype('decayGradient', archetype)}
        onRandomize={randomizeDecayGradient}
      />
      <div className="randomizer-visual-group-gap" aria-hidden="true" />
      <RandomizerGradientRow
        ariaLabel="Lifecycle randomizer archetype"
        label="Lifecycle Gradient"
        options={LIFECYCLE_GRADIENT_ARCHETYPES}
        value={selectedLifecycleArchetype}
        onChange={(archetype) => setRandomizerArchetype('lifecycleGradient', archetype)}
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
  };

  return labels[shadingMode];
}
