import {
  AGE_GRADIENT_STYLES,
  TRAIL_GRADIENT_STYLES,
  LIFECYCLE_GRADIENT_STYLES,
} from '../../constants/visualPresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SHADING_MODE_OPTIONS } from '../components/domain/visual/visualModeOptions';
import { AgeVisualControls } from './visual/AgeVisualControls';
import { TrailVisualControls } from './visual/TrailVisualControls';
import { MonoVisualControls } from './visual/MonoVisualControls';
import { RefractoryVisualControls } from './visual/RefractoryVisualControls';
import { ShadingModeSelect } from './visual/ShadingModeSelect';
import { PersistenceVisualControls } from './visual/PersistenceVisualControls';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';
import './VisualSection.css';
import { visualLayersToLegacyShadingMode } from '../../visual/visualLayerCompatibility';

export type VisualSectionProps = {
  onVisualCustomizationOpen: () => void;
};

export function VisualSection({ onVisualCustomizationOpen }: VisualSectionProps) {
  const backgroundColor = useInstrumentStore((state) => state.backgroundColor);
  const visualLayers = useInstrumentStore((state) => state.visualLayers);
  const shadingMode = visualLayersToLegacyShadingMode(visualLayers);
  const setBackgroundColor = useInstrumentStore((state) => state.setBackgroundColor);
  const applyLegacyShadingMode = useInstrumentStore(
    (state) => state.applyLegacyShadingMode,
  );
  const isRandomizerLocked = useRandomizerStore((state) => state.locks.visual);
  const selectedAgeGradientStyle = useRandomizerStore(
    (state) => state.strategies.ageGradient,
  );
  const selectedTrailGradientStyle = useRandomizerStore(
    (state) => state.strategies.trailGradient,
  );
  const selectedLifecycleGradientStyle = useRandomizerStore(
    (state) => state.strategies.lifecycleGradient,
  );
  const randomizeAgeGradient = useRandomizerStore((state) => state.randomizeAgeGradient);
  const randomizeTrailGradient = useRandomizerStore((state) => state.randomizeTrailGradient);
  const randomizeLifecycleGradient = useRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeVisualSection = useRandomizerStore((state) => state.randomizeVisualSection);
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);

  const handleAgeRandomize = () => {
    randomizeAgeGradient();
  };

  const handleTrailRandomize = () => {
    randomizeTrailGradient();
  };

  const handleLifecycleRandomize = () => {
    randomizeLifecycleGradient();
  };

  const showsPersistenceControls = ![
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
              onChange={applyLegacyShadingMode}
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
          ariaLabel="Age randomizer style"
          buttonLabel="Randomize age gradient"
          options={AGE_GRADIENT_STYLES}
          value={selectedAgeGradientStyle}
          onChange={(value) => setRandomizerStrategy('ageGradient', value)}
          onRandomize={handleAgeRandomize}
        />
      )}
      {shadingMode === 'decay' && (
        <VisualRandomizerControls
          ariaLabel="Trails randomizer style"
          buttonLabel="Randomize Trails gradient"
          options={TRAIL_GRADIENT_STYLES}
          value={selectedTrailGradientStyle}
          onChange={(value) => setRandomizerStrategy('trailGradient', value)}
          onRandomize={handleTrailRandomize}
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
          ariaLabel="Lifecycle randomizer style"
          buttonLabel="Randomize lifecycle gradients"
          options={LIFECYCLE_GRADIENT_STYLES}
          value={selectedLifecycleGradientStyle}
          onChange={(value) => setRandomizerStrategy('lifecycleGradient', value)}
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
          <TrailVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
        </>
      )}
      {shadingMode === 'decay' && (
        <TrailVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}

      {showsPersistenceControls && <PersistenceVisualControls />}
    </CollapsibleSection>
  );
}
