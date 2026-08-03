import type { InstrumentSnapshot } from '../../../../state/snapshots/snapshotTypes';
import { createSnapshotStateDetails } from './snapshotPresentation';
import './SnapshotStateTooltip.css';

type SnapshotStateTooltipProps = {
  snapshot: InstrumentSnapshot;
};

export function SnapshotStateTooltip({ snapshot }: SnapshotStateTooltipProps) {
  const details = createSnapshotStateDetails(snapshot);

  return (
    <span className="snapshot-state-tooltip">
      <span className="snapshot-state-tooltip-heading">
        {snapshot.type === '3d' ? '3D instrument' : '2D instrument'}
      </span>
      <span className="snapshot-state-tooltip-grid">
        {details.map((detail) => (
          <span key={detail.label} className="snapshot-state-tooltip-row">
            <span>{detail.label}</span>
            <span>{detail.value}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
