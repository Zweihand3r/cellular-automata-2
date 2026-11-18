import {
  getRuleNeighborhood,
  type StandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import {
  getFocusSupportedNeighborhoodIds,
  globalRollKeepsNeighborhood,
  isFocusSupportedInNeighborhood,
} from '../../../../state/randomizer/focusSupport';
import type { InstrumentRandomizerFocus } from '../../../../state/randomizer/randomizerStrategyTypes';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';

export type UnsupportedFocusNoteContent = {
  focusLabel: string;
  // True when the suggestion is the only neighbourhood the Focus supports.
  onlySupportedNeighborhood: boolean;
  // Moore 8 when the Focus supports it, its first supported one otherwise.
  suggestedNeighborhoodId: StandardRuleNeighborhoodId;
  suggestedNeighborhoodLabel: string;
  // Plain-text form for labels.
  text: string;
};

// 2D Focus note, shown while global rolls keep a neighbourhood the Focus
// does not support, so they use Random instead.
export function useUnsupportedFocusNote() {
  const focus = useRandomizerStore((state) => state.strategies.instrument);
  const keepsNeighborhood = useRandomizerStore(
    (state) => globalRollKeepsNeighborhood(state.locks),
  );
  const neighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );

  // Any only picks supported focuses, so it never needs this note.
  return focus !== 'any'
    && keepsNeighborhood
    && !isFocusSupportedInNeighborhood(focus, neighborhoodMask)
    ? describeUnsupportedFocus(focus)
    : undefined;
}

function describeUnsupportedFocus(
  focus: InstrumentRandomizerFocus,
): UnsupportedFocusNoteContent {
  const focusLabel = RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS.find(
    (option) => option.value === focus,
  )?.label ?? focus;
  const supported = getFocusSupportedNeighborhoodIds(focus);
  const suggestedNeighborhoodId = supported.includes('moore8')
    ? 'moore8'
    : supported[0];
  const suggestedNeighborhoodLabel = getRuleNeighborhood(
    suggestedNeighborhoodId,
  ).label;
  const onlySupportedNeighborhood = supported.length === 1;

  return {
    focusLabel,
    onlySupportedNeighborhood,
    suggestedNeighborhoodId,
    suggestedNeighborhoodLabel,
    text: onlySupportedNeighborhood
      ? `${focusLabel} needs ${suggestedNeighborhoodLabel}, so Randomize uses the Random focus.`
      : `${focusLabel} doesn't support this neighborhood, so Randomize uses the Random focus. Switch to ${suggestedNeighborhoodLabel}.`,
  };
}
