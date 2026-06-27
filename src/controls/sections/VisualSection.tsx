import { useState } from 'react';
import { ExternalLink, Palette } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  NEIGHBOR_GRADIENT_ARCHETYPES,
  type AgeGradientArchetypeId,
  type DecayGradientArchetypeId,
  type NeighborGradientArchetypeId,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { DecayVisualControls } from './visual/DecayVisualControls';
import { EventVisualControls } from './visual/EventVisualControls';
import { LineageStrengthControl } from './visual/LineageStrengthControl';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { NeighborCountVisualControls } from './visual/NeighborCountVisualControls';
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
  const [selectedNeighborArchetype, setSelectedNeighborArchetype] =
    useState<NeighborGradientArchetypeSelection>('any');
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const neighborCountTarget = useInstrumentStore((state) => state.neighborCountTarget);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const isRandomizerLocked = useInstrumentStore((state) => state.randomizerLocks.visual);
  const randomizeAgeGradient = useInstrumentStore((state) => state.randomizeAgeGradient);
  const randomizeNeighborGradient = useInstrumentStore(
    (state) => state.randomizeNeighborGradient,
  );
  const randomizeDecayGradient = useInstrumentStore((state) => state.randomizeDecayGradient);
  const randomizeVisualSection = useInstrumentStore((state) => state.randomizeVisualSection);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const toggleRandomizerLock = useInstrumentStore((state) => state.toggleRandomizerLock);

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

  const handleNeighborRandomize = () => {
    randomizeNeighborGradient(
      selectedNeighborArchetype === 'any' ? undefined : selectedNeighborArchetype,
    );
  };
  const showsTrailControls =
    shadingMode !== 'event' &&
    shadingMode !== 'decay' &&
    !(shadingMode === 'neighbor-count' && neighborCountTarget === 'dead');
  const showsLineageStrength =
    lineageColorEnabled &&
    (shadingMode === 'age' || shadingMode === 'neighbor-count');

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: ExternalLink,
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
      {shadingMode === 'neighbor-count' && (
        <VisualRandomizerControls
          ariaLabel="Neighbor randomizer archetype"
          buttonLabel="Randomize neighbor gradient"
          options={NEIGHBOR_GRADIENT_ARCHETYPES}
          value={selectedNeighborArchetype}
          onChange={(value) => setSelectedNeighborArchetype(value)}
          onRandomize={handleNeighborRandomize}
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
      {shadingMode === 'event' && <EventVisualControls />}
      {shadingMode === 'age' && (
        <AgeVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}
      {shadingMode === 'neighbor-count' && (
        <NeighborCountVisualControls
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

      {showsLineageStrength && <LineageStrengthControl />}
      {showsTrailControls && <TrailVisualControls />}
    </CollapsibleSection>
  );
}

type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
type NeighborGradientArchetypeSelection = 'any' | NeighborGradientArchetypeId;
