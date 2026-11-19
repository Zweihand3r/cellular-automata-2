import { Dices, Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import { ToolbarSelect } from '../../ui/select/ToolbarSelect';
import {
  createFocusSelectItems,
  type RandomizerFocusOption,
} from './randomizerControlOptions';
import './RandomizerSectionView.css';

export function RandomizerSectionView<TFocus extends string>({
  actionBar,
  focusOptions,
  onConfigure,
  onForceRandomize,
  onRandomize,
  selectedInstrumentFocus,
  sectionId,
  onInstrumentFocusChange,
}: {
  actionBar: ReactNode;
  focusOptions: readonly RandomizerFocusOption<TFocus>[];
  onConfigure: () => void;
  onForceRandomize: () => void;
  onInstrumentFocusChange: (focus: TFocus) => void;
  onRandomize: () => void;
  selectedInstrumentFocus: TFocus;
  sectionId: ControlSectionId;
}) {
  return (
    <CollapsibleSection
      controls={[
        {
          id: 'randomizer-focus',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Randomizer focus"
              maxWidth={76}
              options={createFocusSelectItems(focusOptions)}
              value={selectedInstrumentFocus}
              onChange={onInstrumentFocusChange}
            />
          ),
        },
        {
          icon: Shuffle,
          label: 'Randomize',
          visibility: 'collapsed',
          onClick: onRandomize,
        },
        {
          icon: Dices,
          label: 'Force randomize (ignores locks)',
          visibility: 'collapsed',
          onClick: onForceRandomize,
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
