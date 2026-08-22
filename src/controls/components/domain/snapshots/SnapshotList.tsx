import { useRef, useState, type CSSProperties } from 'react';
import { Trash2 } from 'lucide-react';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotGradientStop,
  InstrumentSnapshotItem,
} from '../../../../state/snapshots/snapshotTypes';
import { Button } from '../../ui/Button';
import { FloatingTooltip } from '../../ui/FloatingTooltip';
import { createSnapshotDescriptor } from './snapshotPresentation';
import { SnapshotStateTooltip } from './SnapshotStateTooltip';
import './SnapshotList.css';

const TOOLTIP_DELAY_MS = 350;

export type SnapshotListProps = {
  activeSnapshotId: string | null;
  emptyText: string;
  items: InstrumentSnapshotItem[];
  onApply: (snapshotId: string) => void;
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
  onApply: (snapshotId: string) => void;
  onDelete?: (snapshotId: string) => void;
};

function SnapshotListItem({
  isActive,
  item,
  onApply,
  onDelete,
}: SnapshotListItemProps) {
  const contentRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const { snapshot } = item;
  const descriptor = createSnapshotDescriptor(snapshot);
  const isManualSnapshot = item.source === 'saved';
  const title = isManualSnapshot && item.name ? item.name : descriptor;
  const meta = isManualSnapshot ? descriptor : new Date(item.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <>
      <article className={`snapshot-list-item ${isActive ? 'is-active' : ''}`}>
        <button
          ref={contentRef}
          type="button"
          className="snapshot-list-item-content"
          aria-current={isActive ? 'true' : undefined}
          onBlur={() => setIsTooltipVisible(false)}
          onClick={() => {
            setIsTooltipVisible(false);
            if (!isActive) {
              onApply(item.id);
            }
          }}
          onFocus={() => setIsTooltipVisible(true)}
          onPointerEnter={() => setIsTooltipVisible(true)}
          onPointerLeave={() => setIsTooltipVisible(false)}
        >
          <div className="snapshot-list-item-text">
            <span className="snapshot-list-item-title">
              <span>{title}</span>
            </span>
            <span>{meta}</span>
          </div>
          <SnapshotVisualPreview snapshot={snapshot} />
        </button>

        {onDelete && (
          <div className="snapshot-list-item-actions">
            <Button
              aria-label="Delete snapshot"
              className="snapshot-delete-button"
              icon={<Trash2 size={14} strokeWidth={2.4} />}
              onClick={() => onDelete(item.id)}
            />
          </div>
        )}
      </article>
      <FloatingTooltip
        anchorRef={contentRef}
        delay={TOOLTIP_DELAY_MS}
        label={<SnapshotStateTooltip snapshot={snapshot} />}
        visible={isTooltipVisible}
      />
    </>
  );
}

type SnapshotVisualPreviewProps = {
  snapshot: InstrumentSnapshot;
};

function SnapshotVisualPreview({ snapshot }: SnapshotVisualPreviewProps) {
  const visual = createSnapshotVisual(snapshot);
  const previewStyle = {
    '--snapshot-preview-bg': visual.backgroundColor,
    '--snapshot-preview-strip': visual.primary,
    '--snapshot-preview-age-strip': visual.age,
    '--snapshot-preview-secondary-strip': visual.secondary,
  } as CSSProperties;

  return (
    <div className="snapshot-visual-preview" style={previewStyle} aria-hidden="true">
      <span className="snapshot-background-swatch" />
      {visual.isLifecycle ? (
        <span className="snapshot-lifecycle-strips">
          <span className="snapshot-gradient-strip snapshot-age-strip" />
          <span className="snapshot-gradient-strip snapshot-secondary-strip" />
        </span>
      ) : (
        <span className="snapshot-gradient-strip" />
      )}
    </div>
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

  return snapshot.state.monoColor;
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

