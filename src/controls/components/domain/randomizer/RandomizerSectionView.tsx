import { Dices, Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import { ToolbarSelect } from '../../ui/select/ToolbarSelect';
import {
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  type InstrumentRandomizerFocus,
} from './randomizerControlOptions';
import './RandomizerSectionView.css';

export function RandomizerSectionView({
  actionBar,
  onConfigure,
  onRandomize,
  onRandomizeAll,
  selectedInstrumentFocus,
  sectionId,
  onInstrumentFocusChange,
}: {
  actionBar: ReactNode;
  onConfigure: () => void;
  onInstrumentFocusChange: (focus: InstrumentRandomizerFocus) => void;
  onRandomize: () => void;
  onRandomizeAll: () => void;
  selectedInstrumentFocus: InstrumentRandomizerFocus;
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
              ariaLabel="Instrument randomizer focus"
              maxWidth={76}
              options={RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS}
              value={selectedInstrumentFocus}
              onChange={onInstrumentFocusChange}
            />
          ),
        },
        {
          icon: Dices,
          label: 'Randomize all',
          visibility: 'collapsed',
          onClick: onRandomizeAll,
        },
        {
          icon: Shuffle,
          label: 'Randomize instrument',
          visibility: 'collapsed',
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
