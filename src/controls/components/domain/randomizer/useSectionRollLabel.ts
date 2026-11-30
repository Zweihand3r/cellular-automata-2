import { resolveKnownRollFocus } from '../../../../state/randomizer/focusSupport';
import {
  canRollSpecimens,
  type SpecimenRollKind,
} from '../../../../state/randomizer/specimenRandomizer';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';
import { formatSectionRollLabel } from './sectionRollLabel';
import { usePatternLoadVersion } from './specimenAvailability';

// Label for a 2D Randomizer screen section button, naming the focus its
// focus-following roll will use (`kind`: which section it rolls).
export function useSectionRollLabel(
  action: string,
  keepsNeighborhood: boolean,
  kind: SpecimenRollKind,
) {
  const selection = useRandomizerStore((state) => state.strategies.instrument);
  const lastUsedFocus = useRandomizerStore((state) => state.lastUsedFocus);
  const locks = useRandomizerStore((state) => state.locks);
  const mask = useInstrumentStore((state) => state.ruleNeighborhoodMask);
  // Re-read Specimens availability when its payloads load.
  usePatternLoadVersion();
  const specimensRollable = useInstrumentStore(
    (state) => canRollSpecimens(state, locks, kind),
  );

  return formatSectionRollLabel(
    action,
    resolveKnownRollFocus(
      selection,
      lastUsedFocus,
      mask,
      keepsNeighborhood,
      (focus) => focus !== 'specimens' || specimensRollable,
    ),
    RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  );
}
