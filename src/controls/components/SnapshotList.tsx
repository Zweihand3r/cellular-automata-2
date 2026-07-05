import type { CSSProperties } from 'react';
import { Trash2 } from 'lucide-react';
import type { ShadingMode } from '../../constants/visualPresets';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotGradientStop,
  InstrumentSnapshotItem,
} from '../../state/snapshots/snapshotTypes';
import { formatRule } from '../../simulation/rules/moore8Rule';
import {
  DEFAULT_RULE_NEIGHBORHOOD,
  getRuleNeighborhood,
} from '../../simulation/rules/ruleNeighborhood';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { Button } from './Button';
import '../sections/SnapshotsSection.css';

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
  const title = item.source === 'saved' && item.name ? item.name : descriptor;
  const subtitle = item.source === 'saved' ? descriptor : null;
  const createdAt = new Date(item.createdAt).toLocaleTimeString([], {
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
            {subtitle && <span>{subtitle}</span>}
          </span>
          <span>{createdAt}</span>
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
  const previewStyle = {
    '--snapshot-preview-bg': backgroundColor,
    '--snapshot-preview-strip': createSnapshotPreviewBackground(snapshot),
  } as CSSProperties;

  return (
    <div className="snapshot-visual-preview" style={previewStyle} aria-hidden="true">
      <span className="snapshot-background-swatch" />
      <span className="snapshot-gradient-strip" />
    </div>
  );
}

function createSnapshotDescriptor(snapshot: InstrumentSnapshot) {
  const ruleLabel = formatRule(snapshot.state.rule);
  const neighborhoodLabel = getRuleNeighborhood(
    snapshot.state.ruleNeighborhood ?? DEFAULT_RULE_NEIGHBORHOOD,
  ).label;
  const shadingLabel = shadingModeLabels[snapshot.state.shadingMode];
  const seedPattern = getSeedPattern(snapshot.state.seedPatternId);

  return [ruleLabel, neighborhoodLabel, shadingLabel, seedPattern.name].join(' / ');
}

function createSnapshotPreviewBackground(snapshot: InstrumentSnapshot) {
  switch (snapshot.state.shadingMode) {
    case 'age':
      return createGradientBackground(snapshot.state.ageGradientStops);
    case 'lifecycle':
      return createLifecyclePreviewBackground(
        snapshot.state.ageGradientStops,
        snapshot.state.decayGradientStops,
      );
    case 'decay':
      return createGradientBackground(snapshot.state.decayGradientStops);
    case 'mono':
    default:
      return snapshot.state.monoColor;
  }
}

function createLifecyclePreviewBackground(
  ageStops: InstrumentSnapshotGradientStop[],
  decayStops: InstrumentSnapshotGradientStop[],
) {
  const normalizedAgeStops = normalizeGradientStops(ageStops, 0, 50);
  const normalizedDecayStops = normalizeGradientStops(decayStops, 50, 100);
  const gradientStops = [...normalizedAgeStops, ...normalizedDecayStops].join(', ');

  return gradientStops.length > 0 ? `linear-gradient(90deg, ${gradientStops})` : 'transparent';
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

function normalizeGradientStops(
  stops: InstrumentSnapshotGradientStop[],
  minPercent: number,
  maxPercent: number,
) {
  const span = maxPercent - minPercent;

  return [...stops]
    .sort((left, right) => left[1] - right[1])
    .map(([color, position]) => `${color} ${minPercent + (position / 100) * span}%`);
}
