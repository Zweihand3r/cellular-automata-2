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
import { getSpecimensUnavailableReason } from '../../../../state/randomizer/specimenRandomizer';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../../state/useRandomizerStore';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';
import {
  describeSpecimensUnavailable,
  usePatternLoadVersion,
} from './specimenAvailability';
import {
  describeUnsupportedFocusNote,
  type UnsupportedFocusNoteViewContent,
} from './unsupportedFocusNoteText';

export type UnsupportedFocusNoteContent =
  | (UnsupportedFocusNoteViewContent & {
      kind: 'neighborhood';
      // Moore 8 when the Focus supports it, its first supported one otherwise.
      suggestedNeighborhoodId: StandardRuleNeighborhoodId;
      // Plain-text form for labels.
      text: string;
    })
  | {
      // Specimens cannot stage a pick on this board (specimenRandomizer.ts).
      kind: 'specimens';
      text: string;
    };

// 2D Focus note, shown while full Randomize rolls use Random instead of the
// Focus: global rolls keep a neighbourhood it does not support, or
// (Specimens) the board has no room for a pick.
export function useUnsupportedFocusNote(): UnsupportedFocusNoteContent | undefined {
  const focus = useRandomizerStore((state) => state.strategies.instrument);
  const locks = useRandomizerStore((state) => state.locks);
  const keepsNeighborhood = globalRollKeepsNeighborhood(locks);
  const neighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  // Re-read Specimens availability when its payloads load.
  usePatternLoadVersion();
  const specimensReason = useInstrumentStore((state) =>
    focus === 'specimens'
      ? getSpecimensUnavailableReason(state, locks, 'full')
      : null);

  // Any only picks supported focuses, so it never needs this note.
  if (focus === 'any') {
    return undefined;
  }

  if (keepsNeighborhood && !isFocusSupportedInNeighborhood(focus, neighborhoodMask)) {
    return describeUnsupportedFocus(focus);
  }

  return specimensReason
    ? { kind: 'specimens', text: describeSpecimensUnavailable(specimensReason) }
    : undefined;
}

function describeUnsupportedFocus(
  focus: InstrumentRandomizerFocus,
): UnsupportedFocusNoteContent {
  const supported = getFocusSupportedNeighborhoodIds(focus);
  const suggestedNeighborhoodId = supported.includes('moore8')
    ? 'moore8'
    : supported[0];
  const suggestedNeighborhoodLabel = getRuleNeighborhood(
    suggestedNeighborhoodId,
  ).label;
  const note = {
    focusLabel: getFocusLabel(focus),
    onlySupportedNeighborhood: supported.length === 1,
    suggestedNeighborhoodLabel,
  };

  return {
    ...note,
    kind: 'neighborhood',
    suggestedNeighborhoodId,
    text: describeUnsupportedFocusNote(note),
  };
}

function getFocusLabel(focus: InstrumentRandomizerFocus) {
  return RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS.find(
    (option) => option.value === focus,
  )?.label ?? focus;
}
