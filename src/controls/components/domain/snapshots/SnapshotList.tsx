import type { CSSProperties } from 'react';
import { Trash2 } from 'lucide-react';
import type { ShadingMode } from '../../../../constants/visualPresets';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotGradientStop,
  InstrumentSnapshotItem,
} from '../../../../state/snapshots/snapshotTypes';
import { getRuleNeighborhood } from '../../../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../../../simulation/rules/ruleNotation';
import { getSeedPattern } from '../../../../simulation/seeding/seedPatterns';
import { Button } from '../../ui/Button';
import './SnapshotList.css';

const shadingModeLabels: Record<ShadingMode, string> = {
  age: 'Age',
  decay: 'Decay',
  lifecycle: 'Lifecycle',
  mono: 'Mono',
};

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
  const { snapshot } = item;
  const descriptor = createSnapshotDescriptor(snapshot);
  const isManualSnapshot = item.source === 'saved';
  const title = isManualSnapshot && item.name ? item.name : descriptor;
  const meta = isManualSnapshot ? descriptor : new Date(item.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className={`snapshot-list-item ${isActive ? 'is-active' : ''}`}>
      <button
        type="button"
        className="snapshot-list-item-content"
        aria-current={isActive ? 'true' : undefined}
        onClick={() => {
          if (!isActive) {
            onApply(item.id);
          }
        }}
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
  );
}

type SnapshotVisualPreviewProps = {
  snapshot: InstrumentSnapshot;
};

function SnapshotVisualPreview({ snapshot }: SnapshotVisualPreviewProps) {
  const backgroundColor = snapshot.state.backgroundColor;
  const isLifecycle = snapshot.state.shadingMode === 'lifecycle';
  const previewStyle = {
    '--snapshot-preview-bg': backgroundColor,
    '--snapshot-preview-strip': createSnapshotPreviewBackground(snapshot),
    '--snapshot-preview-age-strip': createGradientBackground(snapshot.state.ageGradientStops),
    '--snapshot-preview-decay-strip': createGradientBackground(snapshot.state.decayGradientStops),
  } as CSSProperties;

  return (
    <div className="snapshot-visual-preview" style={previewStyle} aria-hidden="true">
      <span className="snapshot-background-swatch" />
      {isLifecycle ? (
        <span className="snapshot-lifecycle-strips">
          <span className="snapshot-gradient-strip snapshot-age-strip" />
          <span className="snapshot-gradient-strip snapshot-decay-strip" />
        </span>
      ) : (
        <span className="snapshot-gradient-strip" />
      )}
    </div>
  );
}

function createSnapshotDescriptor(snapshot: InstrumentSnapshot) {
  const neighborhood = getRuleNeighborhood(snapshot.state.ruleNeighborhood);
  const ruleLabel = formatRuleNotation(snapshot.state.rule, {
    maxNeighborCount: neighborhood.maxNeighborCount,
    neighborhoodLabel: neighborhood.notationLabel,
  });
  const shadingLabel = shadingModeLabels[snapshot.state.shadingMode];
  const seedPattern = getSeedPattern(snapshot.state.seedPatternId);

  return [ruleLabel, seedPattern.name, shadingLabel].join(' • ');
}

function createSnapshotPreviewBackground(snapshot: InstrumentSnapshot) {
  switch (snapshot.state.shadingMode) {
    case 'age':
      return createGradientBackground(snapshot.state.ageGradientStops);
    case 'lifecycle':
      return 'transparent';
    case 'decay':
      return createGradientBackground(snapshot.state.decayGradientStops);
    case 'mono':
    default:
      return snapshot.state.monoColor;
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

