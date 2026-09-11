import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { MonoVisualControlsView } from '../components/domain/visual/MonoVisualControlsView';

export function VolumeMonoVisualControls() {
  const monoColor = useVolumeInstrumentStore((state) => state.monoColor);
  const monoColorEnabled = useVolumeInstrumentStore(
    (state) => state.monoColorEnabled,
  );
  const setMonoColor = useVolumeInstrumentStore(
    (state) => state.setMonoColor,
  );
  const setMonoColorEnabled = useVolumeInstrumentStore(
    (state) => state.setMonoColorEnabled,
  );

  return (
    <MonoVisualControlsView
      color={monoColor}
      visibilityControl={{
        enabled: monoColorEnabled,
        onToggle: () => setMonoColorEnabled(!monoColorEnabled),
      }}
      onChange={setMonoColor}
    />
  );
}
