import { useState } from 'react';
import { Palette } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  type AgeGradientArchetypeId,
  type DecayGradientArchetypeId,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SectionHeading } from '../components/SectionHeading';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { DecayVisualControls } from './visual/DecayVisualControls';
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
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const randomizeAgeGradient = useInstrumentStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useInstrumentStore((state) => state.randomizeDecayGradient);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);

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

  return (
    <div className={`control-group visual-section is-${shadingMode}`}>
      <SectionHeading icon={Palette}>Visual</SectionHeading>

      <label className="color-row">
        <span>Background</span>
        <input
          type="color"
          value={backgroundColor}
          onChange={(event) => setBackgroundColor(event.currentTarget.value)}
        />
      </label>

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

      {shadingMode === 'mono' && <MonoVisualControls />}
      {shadingMode === 'age' && (
        <AgeVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}
      {shadingMode === 'decay' && (
        <DecayVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}

      {shadingMode !== 'decay' && <TrailVisualControls />}
    </div>
  );
}

type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
