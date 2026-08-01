import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { MonoVisualControlsView } from '../components/domain/visual/MonoVisualControlsView';

export function VolumeMonoVisualControls() {
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const setLiveColor = useVolumeInstrumentStore(
    (state) => state.setLiveColor,
  );

  return (
    <MonoVisualControlsView
      color={liveColor}
      onChange={setLiveColor}
    />
  );
}
