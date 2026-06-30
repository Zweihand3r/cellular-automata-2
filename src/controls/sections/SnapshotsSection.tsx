import { Camera, Redo, Settings2, Undo } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { SnapshotList } from '../components/SnapshotList';

export type SnapshotsSectionProps = {
  onSnapshotsOpen: () => void;
};

export function SnapshotsSection({ onSnapshotsOpen }: SnapshotsSectionProps) {
  const activeSnapshotId = useInstrumentStore((state) => state.activeSnapshotId);
  const applySnapshotGrid = useInstrumentStore((state) => state.applySnapshotGrid);
  const snapshotItems = useInstrumentStore((state) => state.snapshotItems);
  const applySnapshot = useInstrumentStore((state) => state.applySnapshot);
  const applyNextSnapshot = useInstrumentStore((state) => state.applyNextSnapshot);
  const applyPreviousSnapshot = useInstrumentStore((state) => state.applyPreviousSnapshot);
  const captureSnapshot = useInstrumentStore((state) => state.captureSnapshot);
  const setApplySnapshotGrid = useInstrumentStore((state) => state.setApplySnapshotGrid);
  const activeSnapshotIndex = activeSnapshotId
    ? snapshotItems.findIndex((item) => item.id === activeSnapshotId)
    : -1;
  const canApplyPreviousSnapshot =
    activeSnapshotIndex === -1
      ? snapshotItems.length > 0
      : activeSnapshotIndex < snapshotItems.length - 1;
  const canApplyNextSnapshot = activeSnapshotIndex > 0;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Settings2,
          label: 'Open snapshots',
          onClick: onSnapshotsOpen,
        },
        {
          icon: Undo,
          label: 'Previous snapshot',
          disabled: !canApplyPreviousSnapshot,
          onClick: applyPreviousSnapshot,
        },
        {
          icon: Redo,
          label: 'Next snapshot',
          disabled: !canApplyNextSnapshot,
          onClick: applyNextSnapshot,
        },
        {
          icon: Camera,
          label: 'Save current snapshot',
          onClick: () => captureSnapshot('manual'),
        },
      ]}
      className="snapshots-section"
      icon={Camera}
      sectionId="snapshots"
      title="Snapshots"
    >
      <Checkbox
        checked={applySnapshotGrid}
        label="Apply snapshot grid"
        onChange={setApplySnapshotGrid}
      />

      <SnapshotList
        activeSnapshotId={activeSnapshotId}
        emptyText="No snapshots yet."
        items={snapshotItems.slice(0, 3)}
        onApply={applySnapshot}
      />

      <button
        type="button"
        className="secondary-action snapshots-open-button"
        onClick={onSnapshotsOpen}
      >
        <Settings2 size={14} strokeWidth={2.4} />
        Open snapshots
      </button>
    </CollapsibleSection>
  );
}
