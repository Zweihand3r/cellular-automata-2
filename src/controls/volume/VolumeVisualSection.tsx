import { RefreshCw } from 'lucide-react';
import {
  AGE_GRADIENT_ARCHETYPES,
  LIFECYCLE_GRADIENT_ARCHETYPES,
} from '../../constants/visualPresets';
import {
  REFRACTORY_GRADIENT_ARCHETYPES,
} from '../../constants/volumeVisualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import type { VolumeColorMode } from '../../state/volume/volumeTypes';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { VolumeAgeVisualControls } from './VolumeAgeVisualControls';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeMonoVisualControls } from './VolumeMonoVisualControls';
import { VolumeRefractoryVisualControls } from './VolumeRefractoryVisualControls';
import { VolumeShadingModeSelect } from './VolumeShadingModeSelect';
import './VolumeVisualSection.css';

const VISUAL_MODE_SEQUENCE: VolumeColorMode[] = [
  'mono',
  'age',
  'lifecycle',
  'refractory',
];

export function VolumeVisualSection({
  onVisualCustomizationOpen,
}: {
  onVisualCustomizationOpen: () => void;
}) {
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setColorMode = useVolumeInstrumentStore(
    (state) => state.setColorMode,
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

  const cycleVisualMode = (direction: 1 | -1) => {
    const currentIndex = VISUAL_MODE_SEQUENCE.indexOf(colorMode);
    const nextIndex = currentIndex === -1
      ? 0
      : (
          currentIndex
          + direction
          + VISUAL_MODE_SEQUENCE.length
        ) % VISUAL_MODE_SEQUENCE.length;

    setColorMode(VISUAL_MODE_SEQUENCE[nextIndex]);
  };

  return (
    <CollapsibleSection
      controls={[
        {
          icon: RefreshCw,
          label: 'Cycle visual mode',
          tooltipActions: [
            { input: 'lmb', label: 'Cycle visual mode' },
            { input: 'rmb', label: 'Cycle visual mode backward' },
          ],
          onClick: () => cycleVisualMode(1),
          onContextMenu: () => cycleVisualMode(-1),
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
          buttonLabel="Randomize refractory gradient"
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
        <VolumeRefractoryVisualControls
          onCustomizeOpen={onVisualCustomizationOpen}
          variant="compact"
        />
      )}
    </CollapsibleSection>
  );
}
