import type { CSSProperties } from 'react';
import { Camera, Shuffle, Trash2 } from 'lucide-react';
import type { ShadingMode } from '../../constants/visualPresets';
import {
  createInstrumentSnapshot,
  getInstrumentSnapshotKey,
} from '../../state/snapshots/instrumentSnapshot';
import type {
  InstrumentSnapshot,
  InstrumentSnapshotItem,
} from '../../state/snapshots/snapshotTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { formatRule } from '../../simulation/rules/lifeLikeRule';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { IconButton } from '../components/IconButton';
import { ScreenBackButton } from '../components/ScreenBackButton';
import '../sections/SnapshotsSection.css';
import './SnapshotsScreen.css';

const shadingModeLabels: Record<ShadingMode, string> = {
  age: 'Age',
  decay: 'Decay',
  event: 'Event',
  mono: 'Mono',
  'neighbor-count': 'Neighbor',
};

type SnapshotsScreenProps = {
  onBack: () => void;
};

export function SnapshotsScreen({ onBack }: SnapshotsScreenProps) {
  const snapshotItems = useInstrumentStore((state) => state.snapshotItems);
  const captureSnapshot = useInstrumentStore((state) => state.captureSnapshot);
  const applySnapshot = useInstrumentStore((state) => state.applySnapshot);
  const deleteSnapshot = useInstrumentStore((state) => state.deleteSnapshot);
  const clearRandomizerSnapshots = useInstrumentStore(
    (state) => state.clearRandomizerSnapshots,
  );
  const currentSnapshotKey = useInstrumentStore((state) =>
    getInstrumentSnapshotKey(createInstrumentSnapshot(state)),
  );
  const manualSnapshots = snapshotItems.filter((item) => item.source === 'manual');
  const randomizerSnapshots = snapshotItems.filter((item) => item.source !== 'manual');

  return (
    <div className="panel-screen snapshots-screen">
      <div className="panel-screen-header snapshots-screen-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title">
            <span>Snapshots</span>
          </div>
        </div>
      </div>

      <div className="panel-screen-content snapshots-screen-content">
        <CollapsibleSection
          className="snapshot-list-section"
          icon={Camera}
          sectionId="snapshots-manual"
          title="Manual Snapshots"
          buttons={[
            {
              icon: Camera,
              label: 'Save current snapshot',
              onClick: () => captureSnapshot('manual'),
            },
          ]}
        >
          <SnapshotList
            currentSnapshotKey={currentSnapshotKey}
            emptyText="No manual snapshots yet."
            items={manualSnapshots}
            onApply={applySnapshot}
            onDelete={deleteSnapshot}
          />
        </CollapsibleSection>

        <CollapsibleSection
          className="snapshot-list-section"
          icon={Shuffle}
          sectionId="snapshots-randomizer"
          title="Randomizer Snapshots"
          buttons={[
            {
              icon: Trash2,
              label: 'Clear randomizer snapshots',
              disabled: randomizerSnapshots.length === 0,
              onClick: clearRandomizerSnapshots,
            },
          ]}
        >
          <SnapshotList
            currentSnapshotKey={currentSnapshotKey}
            emptyText="No randomizer snapshots yet."
            items={randomizerSnapshots}
            onApply={applySnapshot}
            onDelete={deleteSnapshot}
          />
        </CollapsibleSection>
      </div>
    </div>
  );
}

type SnapshotListProps = {
  currentSnapshotKey: string;
  emptyText: string;
  items: InstrumentSnapshotItem[];
  onApply: (snapshotId: string) => void;
  onDelete: (snapshotId: string) => void;
};

function SnapshotList({
  currentSnapshotKey,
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
          isActive={getInstrumentSnapshotKey(item.snapshot) === currentSnapshotKey}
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
  onDelete: (snapshotId: string) => void;
};

function SnapshotListItem({
  isActive,
  item,
  onApply,
  onDelete,
}: SnapshotListItemProps) {
  const { snapshot } = item;
  const descriptor = createSnapshotDescriptor(snapshot);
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
          <span>{descriptor}</span>
          <span>{createdAt}</span>
        </div>
        <SnapshotVisualPreview snapshot={snapshot} />
      </button>

      <div className="snapshot-list-item-actions">
        <IconButton
          label="Delete snapshot"
          size={30}
          onClick={() => onDelete(item.id)}
        >
          <Trash2 size={14} strokeWidth={2.4} />
        </IconButton>
      </div>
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
  const shadingLabel = shadingModeLabels[snapshot.state.shadingMode];
  const seedPattern = getSeedPattern(snapshot.state.seedPatternId);

  return `${ruleLabel} · ${shadingLabel} · ${seedPattern.name}`;
}

function createSnapshotPreviewBackground(snapshot: InstrumentSnapshot) {
  switch (snapshot.state.shadingMode) {
    case 'age':
      return createGradientBackground(snapshot.state.ageGradientStops);
    case 'decay':
      return createGradientBackground(snapshot.state.decayGradientStops);
    case 'event':
      return createGradientBackground(snapshot.state.eventGradientStops);
    case 'neighbor-count':
      return createGradientBackground(snapshot.state.neighborGradientStops);
    case 'mono':
    default:
      return snapshot.state.monoColor;
  }
}

function createGradientBackground(stops: { color: string; position: number }[]) {
  if (stops.length === 0) {
    return 'transparent';
  }

  if (stops.length === 1) {
    return stops[0].color;
  }

  const gradientStops = [...stops]
    .sort((left, right) => left.position - right.position)
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  return `linear-gradient(90deg, ${gradientStops})`;
}
