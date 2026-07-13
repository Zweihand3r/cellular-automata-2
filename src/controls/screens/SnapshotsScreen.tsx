import { Camera, Clipboard, Shuffle, Trash2 } from 'lucide-react';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { SnapshotClipboardActions } from '../components/SnapshotClipboardActions';
import { SnapshotList } from '../components/SnapshotList';
import { SnapshotSaveForm } from '../components/SnapshotSaveForm';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import '../sections/SnapshotsSection.css';
import './SnapshotsScreen.css';

type SnapshotsScreenProps = {
  onBack: () => void;
};

export function SnapshotsScreen({ onBack }: SnapshotsScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('snapshots');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);
  const activeSnapshotId = useSnapshotStore((state) => state.activeSnapshotId);
  const applySnapshotGrid = useSnapshotStore((state) => state.applySnapshotGrid);
  const snapshotItems = useSnapshotStore((state) => state.snapshotItems);
  const captureSnapshot = useSnapshotStore((state) => state.captureSnapshot);
  const applySnapshot = useSnapshotStore((state) => state.applySnapshot);
  const deleteSnapshot = useSnapshotStore((state) => state.deleteSnapshot);
  const saveSnapshot = useSnapshotStore((state) => state.saveSnapshot);
  const setApplySnapshotGrid = useSnapshotStore((state) => state.setApplySnapshotGrid);
  const clearRandomizerSnapshots = useSnapshotStore(
    (state) => state.clearRandomizerSnapshots,
  );
  const savedSnapshots = snapshotItems.filter((item) => item.source === 'saved');
  const quickSnapshots = snapshotItems.filter((item) => item.source === 'quick');
  const clipboardSnapshots = snapshotItems.filter((item) => item.source === 'clipboard');
  const randomizerSnapshots = snapshotItems.filter(
    (item) =>
      item.source !== 'quick' &&
      item.source !== 'saved' &&
      item.source !== 'clipboard',
  );

  return (
    <div className="panel-screen snapshots-screen overlay-scrollbar-host">
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton
            sectionIds={[
              'snapshots-saved',
              'snapshots-quick',
              'snapshots-clipboard',
              'snapshots-randomizer',
            ]}
          />
        )}
        className="snapshots-screen-header"
        title="Snapshots"
        onBack={onBack}
      />

      <div
        className="panel-screen-content snapshots-screen-content"
        ref={contentRef}
      >
        <Checkbox
          checked={applySnapshotGrid}
          label="Apply snapshot grid"
          onChange={setApplySnapshotGrid}
        />

        <SnapshotClipboardActions />

        <CollapsibleSection
          className="snapshot-list-section"
          icon={Camera}
          sectionId="snapshots-saved"
          title="Saved Snapshots"
        >
          <SnapshotSaveForm onSave={saveSnapshot} />

          <SnapshotList
            activeSnapshotId={activeSnapshotId}
            emptyText="No saved snapshots yet."
            items={savedSnapshots}
            onApply={applySnapshot}
            onDelete={deleteSnapshot}
          />
        </CollapsibleSection>

        <CollapsibleSection
          className="snapshot-list-section"
          icon={Camera}
          sectionId="snapshots-quick"
          title="Quick Snapshots"
          buttons={[
            {
              icon: Camera,
              label: 'Take quick snapshot',
              onClick: () => captureSnapshot('quick'),
            },
          ]}
        >
          <SnapshotList
            activeSnapshotId={activeSnapshotId}
            emptyText="No quick snapshots yet."
            items={quickSnapshots}
            onApply={applySnapshot}
            onDelete={deleteSnapshot}
          />
        </CollapsibleSection>

        {clipboardSnapshots.length > 0 && (
          <CollapsibleSection
            className="snapshot-list-section"
            icon={Clipboard}
            sectionId="snapshots-clipboard"
            title="Clipboard Snapshots"
          >
            <SnapshotList
              activeSnapshotId={activeSnapshotId}
              emptyText="No clipboard snapshots yet."
              items={clipboardSnapshots}
              onApply={applySnapshot}
              onDelete={deleteSnapshot}
            />
          </CollapsibleSection>
        )}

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
      {scrollbar}
    </div>
  );
}
