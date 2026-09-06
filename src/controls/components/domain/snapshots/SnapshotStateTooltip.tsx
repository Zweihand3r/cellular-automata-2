import type { InstrumentSnapshot } from '../../../../state/snapshots/snapshotTypes';
import { DetailTooltip } from '../../ui/DetailTooltip';
import { createSnapshotStateDetails } from './snapshotPresentation';

type SnapshotStateTooltipProps = {
  snapshot: InstrumentSnapshot;
};

export function SnapshotStateTooltip({ snapshot }: SnapshotStateTooltipProps) {
  const details = createSnapshotStateDetails(snapshot);

  return (
    <DetailTooltip
      details={details}
      heading={snapshot.type === '3d' ? '3D instrument' : '2D instrument'}
    />
  );
}
