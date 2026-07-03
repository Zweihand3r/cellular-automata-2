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
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const isLocked = useRandomizerStore((state) => state.locks.visual);
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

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
        lockTarget="shadingMode"
        title="Shading Mode"
        value={formatShadingMode(shadingMode)}
      />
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

function formatShadingMode(shadingMode: ShadingMode) {
  const labels: Record<ShadingMode, string> = {
    age: 'Age',
    decay: 'Decay',
    lifecycle: 'Lifecycle',
    mono: 'Mono',
  };

  return labels[shadingMode];
}
