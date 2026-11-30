import { Camera, Trash2 } from 'lucide-react';
import { useSnapshotStore } from '../../state/useSnapshotStore';
import { useUiStore } from '../../state/useUiStore';
import { Switch } from '../components/ui/Switch';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { SnapshotClipboardActions } from '../components/domain/snapshots/SnapshotClipboardActions';
import { SnapshotList } from '../components/domain/snapshots/SnapshotList';
import { SnapshotSaveForm } from '../components/domain/snapshots/SnapshotSaveForm';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './SnapshotsScreen.css';

type SnapshotsScreenProps = {
  onBack: () => void;
};

export function SnapshotsScreen({ onBack }: SnapshotsScreenProps) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'snapshots',
  });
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
  const nameFocusRequested = useUiStore((state) => state.snapshotNameFocusRequested);
  const setNameFocusRequested = useUiStore((state) => state.setSnapshotNameFocusRequested);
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
    <PanelScreen>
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
        title="Snapshots"
        onBack={onBack}
      />

      <PanelScreenContent
        className="snapshots-screen-content"
        ref={contentRef}
      >
        <PanelScreenInset>
          <Switch
            checked={applySnapshotGrid}
            label="Apply snapshot grid"
            onChange={setApplySnapshotGrid}
          />
        </PanelScreenInset>

        <PanelScreenInset>
          <SnapshotClipboardActions />
        </PanelScreenInset>

        <CollapsibleSectionStack>
          <CollapsibleSection
            className="snapshot-list-section"
            sectionId="snapshots-saved"
            title="Saved snapshots"
          >
            <SnapshotSaveForm
              autoFocus={nameFocusRequested}
              onAutoFocus={() => setNameFocusRequested(false)}
              onSave={saveSnapshot}
            />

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
            sectionId="snapshots-quick"
            title="Quick snapshots"
            controls={[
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
              sectionId="snapshots-clipboard"
              title="Clipboard snapshots"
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
            sectionId="snapshots-randomizer"
            title="Randomizer snapshots"
            controls={[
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
        </CollapsibleSectionStack>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
