import { Camera, Redo, Undo } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/CollapsibleSection';

export type SnapshotsSectionProps = {
  onSnapshotsOpen: () => void;
};

export function SnapshotsSection({ onSnapshotsOpen }: SnapshotsSectionProps) {
  const activeSnapshotId = useInstrumentStore((state) => state.activeSnapshotId);
  const snapshotItems = useInstrumentStore((state) => state.snapshotItems);
  const applyNextSnapshot = useInstrumentStore((state) => state.applyNextSnapshot);
  const applyPreviousSnapshot = useInstrumentStore((state) => state.applyPreviousSnapshot);
  const captureSnapshot = useInstrumentStore((state) => state.captureSnapshot);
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
      titleAction={{
        label: 'Open snapshots',
        onClick: onSnapshotsOpen,
      }}
    >
      {null}
    </CollapsibleSection>
  );
}
