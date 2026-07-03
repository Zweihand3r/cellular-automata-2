import { Palette } from 'lucide-react';
import { useState } from 'react';
import type { ShadingMode } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import { RandomizerFieldLock } from './RandomizerFieldLock';
import {
  RandomizerGradientRow,
  type AgeGradientArchetypeSelection,
  type DecayGradientArchetypeSelection,
  type LifecycleGradientArchetypeSelection,
} from './RandomizerGradientRow';
import { RandomizerTargetSection } from './RandomizerTargetSection';

export function RandomizerVisualSection() {
  const [selectedAgeArchetype, setSelectedAgeArchetype] =
    useState<AgeGradientArchetypeSelection>('any');
  const [selectedDecayArchetype, setSelectedDecayArchetype] =
    useState<DecayGradientArchetypeSelection>('any');
  const [selectedLifecycleArchetype, setSelectedLifecycleArchetype] =
    useState<LifecycleGradientArchetypeSelection>('any');
  const ageLength = useInstrumentStore((state) => state.ageLength);
  const ageLoop = useInstrumentStore((state) => state.ageLoop);
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const decayLength = useInstrumentStore((state) => state.decayLength);
  const decayLoop = useInstrumentStore((state) => state.decayLoop);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const isLocked = useRandomizerStore((state) => state.locks.visual);
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const showAgeTiming = shadingMode === 'age' || shadingMode === 'lifecycle';
  const showDecayTiming = shadingMode === 'decay' || shadingMode === 'lifecycle';

  const randomizeCurrentGradient = () => {
    if (shadingMode === 'age') {
      randomizeAgeGradient(
        selectedAgeArchetype === 'any' ? undefined : selectedAgeArchetype,
      );
      return;
    }

    if (shadingMode === 'decay') {
      randomizeDecayGradient(
        selectedDecayArchetype === 'any' ? undefined : selectedDecayArchetype,
      );
      return;
    }

    if (shadingMode === 'lifecycle') {
      randomizeLifecycleGradient(
        selectedLifecycleArchetype === 'any' ? undefined : selectedLifecycleArchetype,
      );
    }
  };

  return (
    <RandomizerTargetSection
      icon={Palette}
      isLocked={isLocked}
      lockSection="visual"
      randomizeLabel="Randomize visual"
      sectionId="randomizer-visual"
      title="Visual"
      onLockToggle={toggleRandomizerLock}
      onRandomize={randomizeVisualSection}
    >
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
      {showAgeTiming ? (
        <>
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
        </>
      ) : null}
      {showDecayTiming ? (
        <>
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
        </>
      ) : null}
      <RandomizerGradientRow
        selectedAgeArchetype={selectedAgeArchetype}
        selectedDecayArchetype={selectedDecayArchetype}
        selectedLifecycleArchetype={selectedLifecycleArchetype}
        shadingMode={shadingMode}
        onAgeArchetypeChange={setSelectedAgeArchetype}
        onDecayArchetypeChange={setSelectedDecayArchetype}
        onLifecycleArchetypeChange={setSelectedLifecycleArchetype}
        onRandomize={randomizeCurrentGradient}
      />
    </RandomizerTargetSection>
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
