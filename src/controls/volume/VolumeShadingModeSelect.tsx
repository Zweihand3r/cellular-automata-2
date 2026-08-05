import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { VisualModeSelectView } from '../components/domain/visual/VisualModeSelectView';
import { VOLUME_SHADING_MODE_OPTIONS } from '../components/domain/visual/visualModeOptions';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

export function VolumeShadingModeSelect() {
  const colorMode = useVolumeInstrumentStore((state) => state.colorMode);
  const setColorMode = useVolumeInstrumentStore(
    (state) => state.setColorMode,
  );

  return (
    <VisualModeSelectView
      label={(
        <VolumeControlLockLabel
          label="Shading"
          target="colorMode"
        />
      )}
      options={VOLUME_SHADING_MODE_OPTIONS}
      value={colorMode}
      onChange={setColorMode}
    />
  );
}
