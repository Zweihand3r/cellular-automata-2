import { Camera, Redo, Settings2, Undo } from 'lucide-react';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { NavigationButton } from '../components/ui/NavigationButton';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { SnapshotClipboardActions } from '../components/domain/snapshots/SnapshotClipboardActions';
import { SnapshotList } from '../components/domain/snapshots/SnapshotList';
import { SnapshotSaveForm } from '../components/domain/snapshots/SnapshotSaveForm';

export type SnapshotsSectionProps = {
  onSnapshotsOpen: () => void;
};

export function SnapshotsSection({ onSnapshotsOpen }: SnapshotsSectionProps) {
  const activeSnapshotId = useSnapshotStore((state) => state.activeSnapshotId);
  const applySnapshotGrid = useSnapshotStore((state) => state.applySnapshotGrid);
  const snapshotItems = useSnapshotStore((state) => state.snapshotItems);
  const applySnapshot = useSnapshotStore((state) => state.applySnapshot);
  const applyNextSnapshot = useSnapshotStore((state) => state.applyNextSnapshot);
  const applyPreviousSnapshot = useSnapshotStore((state) => state.applyPreviousSnapshot);
  const captureSnapshot = useSnapshotStore((state) => state.captureSnapshot);
  const saveSnapshot = useSnapshotStore((state) => state.saveSnapshot);
  const setApplySnapshotGrid = useSnapshotStore((state) => state.setApplySnapshotGrid);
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
      controls={[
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
          label: 'Take quick snapshot',
          onClick: () => captureSnapshot('quick'),
        },
      ]}
      className="snapshots-section"
      sectionId="snapshots"
      titleContextAction={{
        label: 'Open snapshots',
        onClick: onSnapshotsOpen,
      }}
      title="Snapshots"
    >
      <Switch
        checked={applySnapshotGrid}
        label="Apply snapshot grid"
        onChange={setApplySnapshotGrid}
      />

      <SnapshotSaveForm onSave={saveSnapshot} />

      <SnapshotList
        activeSnapshotId={activeSnapshotId}
        emptyText="No snapshots yet."
        items={snapshotItems.slice(0, 3)}
        onApply={applySnapshot}
      />

      <NavigationButton
        className="snapshots-open-button"
        fullWidth
        icon={<Settings2 size={14} strokeWidth={2.4} />}
        onClick={onSnapshotsOpen}
      >
        Open snapshots
      </NavigationButton>

      <SnapshotClipboardActions />
    </CollapsibleSection>
  );
}
