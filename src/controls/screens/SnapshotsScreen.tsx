import { Camera, Shuffle, Trash2 } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ScreenBackButton } from '../components/ScreenBackButton';
import { SnapshotList } from '../components/SnapshotList';
import '../sections/SnapshotsSection.css';
import './SnapshotsScreen.css';

type SnapshotsScreenProps = {
  onBack: () => void;
};

export function SnapshotsScreen({ onBack }: SnapshotsScreenProps) {
  const activeSnapshotId = useInstrumentStore((state) => state.activeSnapshotId);
  const applySnapshotGrid = useInstrumentStore((state) => state.applySnapshotGrid);
  const snapshotItems = useInstrumentStore((state) => state.snapshotItems);
  const captureSnapshot = useInstrumentStore((state) => state.captureSnapshot);
  const applySnapshot = useInstrumentStore((state) => state.applySnapshot);
  const deleteSnapshot = useInstrumentStore((state) => state.deleteSnapshot);
  const setApplySnapshotGrid = useInstrumentStore((state) => state.setApplySnapshotGrid);
  const clearRandomizerSnapshots = useInstrumentStore(
    (state) => state.clearRandomizerSnapshots,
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
        <Checkbox
          checked={applySnapshotGrid}
          label="Apply snapshot grid"
          onChange={setApplySnapshotGrid}
        />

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
            activeSnapshotId={activeSnapshotId}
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
            activeSnapshotId={activeSnapshotId}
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
