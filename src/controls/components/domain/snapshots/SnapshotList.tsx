import { Trash2 } from 'lucide-react';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotItem,
} from '../../../../state/snapshots/snapshotTypes';
import { Button } from '../../ui/Button';
import { VisualCompositionPreview } from '../visual/VisualCompositionPreview';
import { PreviewCard } from '../../ui/PreviewCard';
import { createSnapshotDescriptor } from './snapshotPresentation';
import { SnapshotStateTooltip } from './SnapshotStateTooltip';
import './SnapshotList.css';

export type SnapshotListProps = {
  activeSnapshotId: string | null;
  emptyText: string;
  items: InstrumentSnapshotItem[];
  onApply: (snapshotId: string) => void | Promise<void>;
  onDelete?: (snapshotId: string) => void;
};

export function SnapshotList({
  activeSnapshotId,
  emptyText,
  items,
  onApply,
  onDelete,
}: SnapshotListProps) {
  if (items.length === 0) {
    return <div className="snapshots-empty">{emptyText}</div>;
  }

  return (
    <div className="snapshot-list">
      {items.map((item) => (
        <SnapshotListItem
          key={item.id}
          isActive={item.id === activeSnapshotId}
          item={item}
          onApply={onApply}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

type SnapshotListItemProps = {
  isActive: boolean;
  item: InstrumentSnapshotItem;
  onApply: (snapshotId: string) => void | Promise<void>;
  onDelete?: (snapshotId: string) => void;
};

function SnapshotListItem({
  isActive,
  item,
  onApply,
  onDelete,
}: SnapshotListItemProps) {
  const { snapshot } = item;
  const descriptor = createSnapshotDescriptor(snapshot);
  const isManualSnapshot = item.source === 'saved';
  const title = isManualSnapshot && item.name ? item.name : descriptor;
  const meta = isManualSnapshot ? descriptor : new Date(item.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <PreviewCard
      actions={onDelete ? (
        <Button
          aria-label="Delete snapshot"
          className="snapshot-delete-button"
          icon={<Trash2 size={14} strokeWidth={2.4} />}
          onClick={() => onDelete(item.id)}
        />
      ) : undefined}
      isActive={isActive}
      preview={<SnapshotVisualPreview snapshot={snapshot} />}
      summary={meta}
      title={title}
      tooltip={<SnapshotStateTooltip snapshot={snapshot} />}
      onSelect={() => {
        if (!isActive) {
          onApply(item.id);
        }
      }}
    />
  );
}

type SnapshotVisualPreviewProps = {
  snapshot: InstrumentSnapshot;
};

function SnapshotVisualPreview({ snapshot }: SnapshotVisualPreviewProps) {
  if (snapshot.type === '2d') {
    return (
      <VisualCompositionPreview
        ageGradientStops={toGradientStops(snapshot.state.ageGradientStops)}
        backgroundColor={snapshot.state.backgroundColor}
        monoColor={snapshot.state.monoColor}
        monoColorEnabled={snapshot.state.monoColorEnabled}
        refractoryGradientStops={toGradientStops(
          snapshot.state.refractoryGradientStops,
        )}
        trailGradientStops={toGradientStops(snapshot.state.trailGradientStops)}
        visualLayers={snapshot.state.visualLayers}
      />
    );
  }

  return (
    <VisualCompositionPreview
      ageGradientStops={toGradientStops(snapshot.state.ageGradientStops)}
      backgroundColor={snapshot.state.backgroundColor}
      monoColor={snapshot.state.monoColor}
      monoColorEnabled={snapshot.state.monoColorEnabled}
      refractoryGradientStops={toGradientStops(
        snapshot.state.refractoryGradientStops,
      )}
      trailGradientStops={toGradientStops(snapshot.state.trailGradientStops)}
      visualLayers={snapshot.state.visualLayers}
    />
  );
}

function toGradientStops(stops: readonly [string, number][]) {
  return stops.map(([color, position]) => ({ color, position }));
}

