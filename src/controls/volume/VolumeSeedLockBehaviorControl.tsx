import {
  useVolumeRandomizerStore,
} from '../../state/useVolumeRandomizerStore';
import {
  SeedLockBehaviorControlView,
} from '../components/domain/randomizer/SeedLockBehaviorControl';

export function VolumeSeedLockBehaviorControl() {
  const seedLockBehavior = useVolumeRandomizerStore(
    (state) => state.seedLockBehavior,
  );
  const setSeedLockBehavior = useVolumeRandomizerStore(
    (state) => state.setSeedLockBehavior,
  );

  return (
    <SeedLockBehaviorControlView
      keepLabel="Keep volume"
      keepValue="keep-volume"
      reapplyLabel="Reapply seed"
      value={seedLockBehavior}
      onChange={(behavior) => {
        if (behavior !== 'keep-grid') {
          setSeedLockBehavior(behavior);
        }
      }}
    />
  );
}
