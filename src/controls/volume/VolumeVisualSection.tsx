import { VOLUME_COLOR_MODE_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import type { VolumeColorMode } from '../../state/volume/volumeTypes';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ColorPicker } from '../components/ColorPicker';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { Select } from '../components/Select';

export function VolumeVisualSection() {
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setColorMode = useVolumeInstrumentStore(
    (state) => state.setColorMode,
  );
  const setLiveColor = useVolumeInstrumentStore(
    (state) => state.setLiveColor,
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

      <ControlFieldRow label="Voxel color">
        <ColorPicker
          aria-label="Volume live cell color"
          value={liveColor}
          onChange={setLiveColor}
        />
      </ControlFieldRow>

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
