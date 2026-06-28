import { Camera } from 'lucide-react';
import { CollapsibleSection } from '../components/CollapsibleSection';

export type SnapshotsSectionProps = {
  onSnapshotsOpen: () => void;
};

export function SnapshotsSection({ onSnapshotsOpen }: SnapshotsSectionProps) {
  return (
    <CollapsibleSection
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
