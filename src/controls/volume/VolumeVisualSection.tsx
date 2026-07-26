import { VOLUME_COLOR_MODE_OPTIONS } from '../../constants/volumeDefaults';
import { MAX_PHASE_LENGTH_STEPS } from '../../constants/visualPresets';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import type { VolumeColorMode } from '../../state/volume/volumeTypes';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ColorPicker } from '../components/ColorPicker';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlSummary } from '../components/ControlSummary';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';
import { GradientStopEditor } from '../sections/visual/GradientStopEditor';
import { PhaseLengthControl } from '../sections/visual/PhaseLengthControl';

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

  return (
    <CollapsibleSection sectionId="volume-visual" title="Visual">
      <ControlFieldRow label="Color mode">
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
          <Switch
            checked={ageLoop}
            label="Age loop"
            onChange={setAgeLoop}
          />

          <PhaseLengthControl
            label="Age length"
            max={MAX_PHASE_LENGTH_STEPS}
            value={ageLength}
            onChange={setAgeLength}
          />

          <GradientStopEditor
            addStop={addAgeGradientStop}
            applyTimingPreset={applyAgeGradientTimingPreset}
            removeStop={removeAgeGradientStop}
            stops={ageGradientStops}
            title="Age stops"
            updateStop={updateAgeGradientStop}
          />
        </>
      )}

      <ControlFieldRow label="Background">
        <ColorPicker
          aria-label="Volume background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>
    </CollapsibleSection>
  );
}
