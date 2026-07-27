import { Dices, Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import './RandomizerSectionView.css';

export function RandomizerSectionView({
  actionBar,
  onConfigure,
  onRandomize,
  onRandomizeAll,
  sectionId,
}: {
  actionBar: ReactNode;
  onConfigure: () => void;
  onRandomize: () => void;
  onRandomizeAll: () => void;
  sectionId: ControlSectionId;
}) {
  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Dices,
          label: 'Randomize all',
          onClick: onRandomizeAll,
        },
        {
          icon: Shuffle,
          label: 'Randomize instrument',
          onClick: onRandomize,
        },
      ]}
      className="randomizer-section-view"
      sectionId={sectionId}
      titleContextAction={{
        label: 'Open randomizer controls',
        onClick: onConfigure,
      }}
      title="Randomizer"
    >
      {actionBar}
    </CollapsibleSection>
  );
}
