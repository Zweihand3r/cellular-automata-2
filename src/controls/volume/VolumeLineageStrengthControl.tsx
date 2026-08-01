import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { LineageStrengthControlView } from '../components/domain/lineage/LineageStrengthControlView';

export function VolumeLineageStrengthControl() {
  const lineageMixAmount = useVolumeInstrumentStore(
    (state) => state.lineageMixAmount,
  );
  const setLineageMixAmount = useVolumeInstrumentStore(
    (state) => state.setLineageMixAmount,
  );

  return (
    <LineageStrengthControlView
      value={lineageMixAmount}
      onChange={setLineageMixAmount}
    />
  );
}
