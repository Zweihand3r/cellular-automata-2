import { Palette, RefreshCw, Settings2 } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  type ShadingMode,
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

const VISUAL_MODE_SEQUENCE: ShadingMode[] = ['mono', 'age', 'lifecycle', 'decay'];

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const lineageColorEnabled = useInstrumentStore((state) => state.lineageColorEnabled);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.visual);
  const selectedAgeArchetype = useRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedDecayArchetype = useRandomizerStore(
    (state) => state.archetypes.decayGradient,
  );
  const selectedLifecycleArchetype = useRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeDecayGradient = useRandomizerStore((state) => state.randomizeDecayGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  const handleAgeRandomize = () => {
    randomizeAgeGradient();
  };

  const handleDecayRandomize = () => {
    randomizeDecayGradient();
  };

  const handleLifecycleRandomize = () => {
    randomizeLifecycleGradient();
  };

  const cycleVisualMode = (direction: 1 | -1) => {
    const currentIndex = VISUAL_MODE_SEQUENCE.indexOf(shadingMode);
    const nextIndex = currentIndex === -1
      ? 0
      : (currentIndex + direction + VISUAL_MODE_SEQUENCE.length) % VISUAL_MODE_SEQUENCE.length;

    setShadingMode(VISUAL_MODE_SEQUENCE[nextIndex]);
  };

  const showsTrailControls = shadingMode !== 'decay' && shadingMode !== 'lifecycle';
  const showsLineageStrength = lineageColorEnabled;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Settings2,
          label: 'Open visual customization',
          onClick: onVisualCustomizationOpen,
        },
        {
          icon: RefreshCw,
          label: 'Cycle visual mode',
          title: 'Cycle visual mode. Right-click to cycle backward.',
          onClick: () => cycleVisualMode(1),
          onContextMenu: () => cycleVisualMode(-1),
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
          onChange={(value) => setRandomizerArchetype('ageGradient', value)}
          onRandomize={handleAgeRandomize}
        />
      )}
      {shadingMode === 'decay' && (
        <VisualRandomizerControls
          ariaLabel="Decay randomizer archetype"
          buttonLabel="Randomize decay gradient"
          options={DECAY_GRADIENT_ARCHETYPES}
          value={selectedDecayArchetype}
          onChange={(value) => setRandomizerArchetype('decayGradient', value)}
          onRandomize={handleDecayRandomize}
        />
      )}
      {shadingMode === 'lifecycle' && (
        <VisualRandomizerControls
          ariaLabel="Lifecycle randomizer archetype"
          buttonLabel="Randomize lifecycle gradients"
          options={LIFECYCLE_GRADIENT_ARCHETYPES}
          value={selectedLifecycleArchetype}
          onChange={(value) => setRandomizerArchetype('lifecycleGradient', value)}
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
