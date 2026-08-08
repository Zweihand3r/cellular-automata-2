import {
  AGE_GRADIENT_ARCHETYPES,
  DECAY_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ToolbarSelect } from '../components/ui/ToolbarSelect';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SHADING_MODE_OPTIONS } from '../components/domain/visual/visualModeOptions';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { DecayVisualControls } from './visual/DecayVisualControls';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { RefractoryVisualControls } from './visual/RefractoryVisualControls';
import { ShadingModeSelect } from './visual/ShadingModeSelect';
import { TrailVisualControls } from './visual/TrailVisualControls';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';
import './VisualSection.css';

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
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

  const showsTrailControls = ![
    'decay',
    'lifecycle',
    'refractory',
  ].includes(shadingMode);

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'visual-mode',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Shading mode"
              maxWidth={66}
              options={SHADING_MODE_OPTIONS}
              value={shadingMode}
              onChange={setShadingMode}
            />
          ),
        },
      ]}
      className={`visual-section is-${shadingMode}`}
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
      titleContextAction={{
        label: 'Open visual customization',
        onClick: onVisualCustomizationOpen,
      }}
      title="Visual"
    >
      <ControlFieldRow
        label={<ControlLockLabel label="Background" target="backgroundColor" />}
      >
        <ColorPicker
          aria-label="Background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>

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
      {shadingMode === 'refractory' && (
        <RefractoryVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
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

      {showsTrailControls && <TrailVisualControls />}
    </CollapsibleSection>
  );
}
