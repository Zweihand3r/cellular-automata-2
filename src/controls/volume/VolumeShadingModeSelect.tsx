import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { VisualModeSelectView } from '../components/domain/visual/VisualModeSelectView';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

const VOLUME_SHADING_MODE_OPTIONS = [
  { label: 'Mono', value: 'mono' },
  { label: 'Age', value: 'age' },
  { label: 'Lifecycle', value: 'lifecycle' },
  { label: 'Refractory', value: 'refractory' },
] as const;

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
