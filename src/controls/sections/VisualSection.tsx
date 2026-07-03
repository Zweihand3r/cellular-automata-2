import { useState } from 'react';
import { Palette, Settings2 } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  type AgeGradientArchetypeId,
  type DecayGradientArchetypeId,
  type LifecycleGradientArchetypeId,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { LockToggle } from '../components/LockToggle';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { DecayVisualControls } from './visual/DecayVisualControls';
import { LineageStrengthControl } from './visual/LineageStrengthControl';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { ShadingModeSelect } from './visual/ShadingModeSelect';
import { TrailVisualControls } from './visual/TrailVisualControls';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';
import './VisualSection.css';

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const [selectedAgeArchetype, setSelectedAgeArchetype] =
    useState<AgeGradientArchetypeSelection>('any');
  const [selectedDecayArchetype, setSelectedDecayArchetype] =
    useState<DecayGradientArchetypeSelection>('any');
  const [selectedLifecycleArchetype, setSelectedLifecycleArchetype] =
    useState<LifecycleGradientArchetypeSelection>('any');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.visual);
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  const handleAgeRandomize = () => {
    randomizeAgeGradient(
      selectedAgeArchetype === 'any' ? undefined : selectedAgeArchetype,
    );
  };

  const handleDecayRandomize = () => {
    randomizeDecayGradient(
      selectedDecayArchetype === 'any' ? undefined : selectedDecayArchetype,
    );
  };

  const handleLifecycleRandomize = () => {
    randomizeLifecycleGradient(
      selectedLifecycleArchetype === 'any' ? undefined : selectedLifecycleArchetype,
    );
  };

  const showsTrailControls = shadingMode !== 'decay' && shadingMode !== 'lifecycle';
  const showsLineageStrength =
    lineageColorEnabled &&
    shadingMode === 'age';

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Settings2,
          label: 'Open visual customization',
          onClick: onVisualCustomizationOpen,
        },
      ]}
      className={`visual-section is-${shadingMode}`}
      icon={Palette}
      sectionId="visual"
      randomize={{
        label: 'Randomize visual',
        onClick: randomizeVisualSection,
      }}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Visual randomizer',
        onToggle: () => toggleRandomizerLock('visual'),
      }}
      title="Visual"
    >
      <div className="color-row">
        <span className="visual-lock-label">
          <span>Background</span>
          <LockToggle target="backgroundColor" />
        </span>
        <input
          aria-label="Background color"
          type="color"
          value={backgroundColor}
          onChange={(event) => setBackgroundColor(event.currentTarget.value)}
        />
      </div>

      <ShadingModeSelect />

      {shadingMode === 'age' && (
        <VisualRandomizerControls
          ariaLabel="Age randomizer archetype"
          buttonLabel="Randomize age gradient"
          options={AGE_GRADIENT_ARCHETYPES}
          value={selectedAgeArchetype}
          onChange={(value) => setSelectedAgeArchetype(value)}
          onRandomize={handleAgeRandomize}
        />
      )}
      {shadingMode === 'decay' && (
        <VisualRandomizerControls
          ariaLabel="Decay randomizer archetype"
          buttonLabel="Randomize decay gradient"
          options={DECAY_GRADIENT_ARCHETYPES}
          value={selectedDecayArchetype}
          onChange={(value) => setSelectedDecayArchetype(value)}
          onRandomize={handleDecayRandomize}
        />
      )}
      {shadingMode === 'lifecycle' && (
        <VisualRandomizerControls
          ariaLabel="Lifecycle randomizer archetype"
          buttonLabel="Randomize lifecycle gradients"
          options={LIFECYCLE_GRADIENT_ARCHETYPES}
          value={selectedLifecycleArchetype}
          onChange={(value) => setSelectedLifecycleArchetype(value)}
          onRandomize={handleLifecycleRandomize}
        />
      )}

      {shadingMode === 'mono' && <MonoVisualControls />}
      {shadingMode === 'age' && (
        <AgeVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}
      {shadingMode === 'lifecycle' && (
        <>
          <AgeVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
          <DecayVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
        </>
      )}
      {shadingMode === 'decay' && (
        <DecayVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}

      {showsLineageStrength && <LineageStrengthControl />}
      {showsTrailControls && <TrailVisualControls />}
    </CollapsibleSection>
  );
}

type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
type LifecycleGradientArchetypeSelection = 'any' | LifecycleGradientArchetypeId;
