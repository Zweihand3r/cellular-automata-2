import { VOLUME_COLOR_MODE_OPTIONS } from '../../constants/volumeDefaults';
import {
  AGE_GRADIENT_ARCHETYPES,
  MAX_PHASE_LENGTH_STEPS,
} from '../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import type { VolumeColorMode } from '../../state/volume/volumeTypes';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { GradientStopEditor } from '../sections/visual/GradientStopEditor';
import { PhaseLengthControl } from '../sections/visual/PhaseLengthControl';
import { VisualRandomizerControls } from '../sections/visual/VisualRandomizerControls';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeVisualSection() {
  const ageGradientStops = useVolumeInstrumentStore(
    (state) => state.ageGradientStops,
  );
  const ageLength = useVolumeInstrumentStore((state) => state.ageLength);
  const ageLoop = useVolumeInstrumentStore((state) => state.ageLoop);
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const addAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.addAgeGradientStop,
  );
  const applyAgeGradientTimingPreset = useVolumeInstrumentStore(
    (state) => state.applyAgeGradientTimingPreset,
  );
  const removeAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.removeAgeGradientStop,
  );
  const setAgeLength = useVolumeInstrumentStore(
    (state) => state.setAgeLength,
  );
  const setAgeLoop = useVolumeInstrumentStore(
    (state) => state.setAgeLoop,
  );
  const setColorMode = useVolumeInstrumentStore(
    (state) => state.setColorMode,
  );
  const setLiveColor = useVolumeInstrumentStore(
    (state) => state.setLiveColor,
  );
  const updateAgeGradientStop = useVolumeInstrumentStore(
    (state) => state.updateAgeGradientStop,
  );
  const isRandomizerLocked = useVolumeRandomizerStore(
    (state) => state.locks.visual,
  );
  const randomizeAgeGradientStopColors =
    useVolumeRandomizerStore(
      (state) => state.randomizeAgeGradientStopColors,
    );
  const randomizeAgeGradient = useVolumeRandomizerStore(
    (state) => state.randomizeAgeGradient,
  );
  const randomizeVisualSection = useVolumeRandomizerStore(
    (state) => state.randomizeVisualSection,
  );
  const selectedAgeArchetype = useVolumeRandomizerStore(
    (state) => state.archetypes.ageGradient,
  );
  const setRandomizerArchetype = useVolumeRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <CollapsibleSection
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Visual randomizer',
        onToggle: () => toggleRandomizerLock('visual'),
      }}
      randomize={{
        label: 'Randomize visual',
        onClick: randomizeVisualSection,
      }}
      sectionId="volume-visual"
      title="Visual"
    >
      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Shading mode"
            target="colorMode"
          />
        )}
      >
        <Select
          ariaLabel="Volume voxel color mode"
          options={VOLUME_COLOR_MODE_OPTIONS}
          value={colorMode}
          onChange={(value) => setColorMode(value as VolumeColorMode)}
        />
      </ControlFieldRow>

      <ControlSummary
        detail={colorMode === 'age'
          ? `${ageLength} steps · ${ageLoop ? 'loop' : 'hold'} · ${
              ageGradientStops.length
            } stops`
          : 'One color before lineage tint and lighting'}
        title={colorMode === 'age' ? 'Age gradient' : 'Mono voxels'}
      />

      {colorMode === 'mono' ? (
        <ControlFieldRow label="Voxel color">
          <ColorPicker
            aria-label="Volume live cell color"
            value={liveColor}
            onChange={setLiveColor}
          />
        </ControlFieldRow>
      ) : (
        <>
          <VisualRandomizerControls
            ariaLabel="Age randomizer archetype"
            buttonLabel="Randomize age gradient"
            options={AGE_GRADIENT_ARCHETYPES}
            value={selectedAgeArchetype}
            onChange={(value) =>
              setRandomizerArchetype('ageGradient', value)}
            onRandomize={randomizeAgeGradient}
          />

          <Switch
            checked={ageLoop}
            label="Age loop"
            lockControl={<VolumeLockToggle target="ageLoop" />}
            onChange={setAgeLoop}
          />

          <PhaseLengthControl
            label="Age length"
            lockControl={<VolumeLockToggle target="ageLength" />}
            max={MAX_PHASE_LENGTH_STEPS}
            value={ageLength}
            onChange={setAgeLength}
          />

          <GradientStopEditor
            addStop={addAgeGradientStop}
            applyTimingPreset={applyAgeGradientTimingPreset}
            colorRandomizeLabel="Randomize volume age stop colors"
            randomizeStopColors={randomizeAgeGradientStopColors}
            removeStop={removeAgeGradientStop}
            stops={ageGradientStops}
            title="Age stops"
            updateStop={updateAgeGradientStop}
          />
        </>
      )}

      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Background"
            target="backgroundColor"
          />
        )}
      >
        <ColorPicker
          aria-label="Volume background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>
    </CollapsibleSection>
  );
}
