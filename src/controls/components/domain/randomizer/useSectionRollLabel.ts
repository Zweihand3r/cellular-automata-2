import { resolveKnownRollFocus } from '../../../../state/randomizer/focusSupport';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';
import { formatSectionRollLabel } from './sectionRollLabel';

// Label for a 2D Randomizer screen section button, naming the focus its
// focus-following roll will use.
export function useSectionRollLabel(action: string, keepsNeighborhood: boolean) {
  const selection = useRandomizerStore((state) => state.strategies.instrument);
  const lastUsedFocus = useRandomizerStore((state) => state.lastUsedFocus);
  const mask = useInstrumentStore((state) => state.ruleNeighborhoodMask);

  return formatSectionRollLabel(
    action,
    resolveKnownRollFocus(selection, lastUsedFocus, mask, keepsNeighborhood),
    RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  );
}
