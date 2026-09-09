import { Trash2 } from 'lucide-react';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotGradientStop,
  InstrumentSnapshotItem,
} from '../../../../state/snapshots/snapshotTypes';
import { Button } from '../../ui/Button';
import { ColorStripPreview } from '../../ui/ColorStripPreview';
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
  const visual = createSnapshotVisual(snapshot);

  return (
    <ColorStripPreview
      backgroundColor={visual.backgroundColor}
      strips={visual.isLifecycle
        ? [
            { background: visual.age },
            { background: visual.secondary },
          ]
        : [{ background: visual.primary }]}
    />
  );
}

function createSnapshotVisual(snapshot: InstrumentSnapshot) {
  if (snapshot.type === '3d') {
    const age = createGradientBackground(snapshot.state.ageGradientStops);
    const refractory = createGradientBackground(
      snapshot.state.refractoryGradientStops,
    );

    return {
      age,
      backgroundColor: snapshot.state.backgroundColor,
      isLifecycle: snapshot.state.colorMode === 'lifecycle',
      primary: createVolumeSnapshotPreviewBackground(snapshot),
      secondary: refractory,
    };
  }

  return {
    age: createGradientBackground(snapshot.state.ageGradientStops),
    backgroundColor: snapshot.state.backgroundColor,
    isLifecycle:
      snapshot.state.visualLayers.age
      && (
        snapshot.state.visualLayers.refractory
        || snapshot.state.visualLayers.trails
      ),
    primary: createFlatSnapshotPreviewBackground(snapshot),
    secondary: createGradientBackground(
      snapshot.state.visualLayers.refractory
        ? snapshot.state.refractoryGradientStops
        : snapshot.state.trailGradientStops,
    ),
  };
}

function createFlatSnapshotPreviewBackground(
  snapshot: Extract<InstrumentSnapshot, { type: '2d' }>,
) {
  const { visualLayers } = snapshot.state;

  if (visualLayers.age && (visualLayers.refractory || visualLayers.trails)) {
    return 'transparent';
  }

  if (visualLayers.age) {
    return createGradientBackground(snapshot.state.ageGradientStops);
  }

  if (visualLayers.refractory) {
    return createGradientBackground(snapshot.state.refractoryGradientStops);
  }

  if (visualLayers.trails) {
    return createGradientBackground(snapshot.state.trailGradientStops);
  }

  return snapshot.state.monoColorEnabled
    ? snapshot.state.monoColor
    : snapshot.state.backgroundColor;
}

function createVolumeSnapshotPreviewBackground(
  snapshot: Extract<InstrumentSnapshot, { type: '3d' }>,
) {
  switch (snapshot.state.colorMode) {
    case 'age':
      return createGradientBackground(snapshot.state.ageGradientStops);
    case 'lifecycle':
      return 'transparent';
    case 'refractory':
      return createGradientBackground(snapshot.state.refractoryGradientStops);
    case 'mono':
    default:
      return snapshot.state.liveColor;
  }
}

function createGradientBackground(stops: InstrumentSnapshotGradientStop[]) {
  if (stops.length === 0) {
    return 'transparent';
  }

  if (stops.length === 1) {
    return stops[0][0];
  }

  const gradientStops = [...stops]
    .sort((left, right) => left[1] - right[1])
    .map(([color, position]) => `${color} ${position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}

