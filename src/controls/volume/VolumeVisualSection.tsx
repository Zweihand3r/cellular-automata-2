import {
  AGE_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { VOLUME_SHADING_MODE_OPTIONS } from '../components/domain/visual/visualModeOptions';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ToolbarSelect } from '../components/ui/ToolbarSelect';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { VolumeAgeVisualControls } from './VolumeAgeVisualControls';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeMonoVisualControls } from './VolumeMonoVisualControls';
import { VolumeRefractoryVisualControls } from './VolumeRefractoryVisualControls';
import { VolumeShadingModeSelect } from './VolumeShadingModeSelect';

export function VolumeVisualSection({
  onVisualCustomizationOpen,
}: {
  onVisualCustomizationOpen: () => void;
}) {
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const refractoryAliveColor = useVolumeInstrumentStore(
    (state) => state.refractoryAliveColor,
  );
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setColorMode = useVolumeInstrumentStore(
    (state) => state.setColorMode,
  );
  const setRefractoryAliveColor = useVolumeInstrumentStore(
    (state) => state.setRefractoryAliveColor,
  );
  const isRandomizerLocked = useVolumeRandomizerStore(
    (state) => state.locks.visual,
  );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeLifecycleGradient = useVolumeRandomizerStore(
    (state) => state.randomizeLifecycleGradient,
  );
  const randomizeRefractoryGradient = useVolumeRandomizerStore(
    (state) => state.randomizeRefractoryGradient,
  );
  const randomizeVisualSection = useVolumeRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const selectedLifecycleArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.lifecycleGradient,
  );
  const selectedRefractoryArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.refractoryGradient,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'volume-visual-mode',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Volume shading mode"
              maxWidth={72}
              options={VOLUME_SHADING_MODE_OPTIONS}
              value={colorMode}
              onChange={setColorMode}
            />
          ),
        },
      ]}
      className={`volume-visual-section is-${colorMode}`}
      sectionId="volume-visual"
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
        label={(
          <VolumeControlLockLabel
            label="Background"
            target="backgroundColor"
          />
        )}
      >
        <ColorPicker
          aria-label="Background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>

      <VolumeShadingModeSelect />

      {colorMode === 'age' && (
        <VisualRandomizerControls
          ariaLabel="Age randomizer archetype"
          buttonLabel="Randomize age gradient"
          options={AGE_GRADIENT_ARCHETYPES}
          value={selectedAgeArchetype}
          onChange={(value) => (
            setRandomizerArchetype('ageGradient', value)
          )}
          onRandomize={randomizeAgeGradient}
        />
      )}
      {colorMode === 'refractory' && (
        <VisualRandomizerControls
          ariaLabel="Refractory randomizer archetype"
          buttonLabel="Generate refractory visual"
          options={REFRACTORY_GRADIENT_ARCHETYPES}
          value={selectedRefractoryArchetype}
          onChange={(value) => (
            setRandomizerArchetype('refractoryGradient', value)
          )}
          onRandomize={randomizeRefractoryGradient}
        />
      )}
      {colorMode === 'lifecycle' && (
        <VisualRandomizerControls
          ariaLabel="Lifecycle randomizer archetype"
          buttonLabel="Randomize lifecycle gradients"
          options={LIFECYCLE_GRADIENT_ARCHETYPES}
          value={selectedLifecycleArchetype}
          onChange={(value) => (
            setRandomizerArchetype('lifecycleGradient', value)
          )}
          onRandomize={randomizeLifecycleGradient}
        />
      )}

      {colorMode === 'mono' && <VolumeMonoVisualControls />}
      {colorMode === 'age' && (
        <VolumeAgeVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}
      {colorMode === 'lifecycle' && (
        <>
          <VolumeAgeVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
          <VolumeRefractoryVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
        </>
      )}
      {colorMode === 'refractory' && (
        <>
          <ControlFieldRow label="Alive color">
            <ColorPicker
              aria-label="Refractory alive color"
              value={refractoryAliveColor}
              onChange={setRefractoryAliveColor}
            />
          </ControlFieldRow>
          <VolumeRefractoryVisualControls
            onCustomizeOpen={onVisualCustomizationOpen}
            variant="compact"
          />
        </>
      )}
    </CollapsibleSection>
  );
}
