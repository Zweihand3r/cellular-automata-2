import { VOLUME_NEIGHBORHOOD_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  getVolumeFocusSupportedNeighborhoodIds,
  isVolumeFocusSupportedInNeighborhood,
  volumeGlobalRollKeepsNeighborhood,
} from '../../state/volumeRandomizer/volumeFocusSupport';
import type { VolumeRandomizerFocus } from '../../state/randomizer/randomizerStrategyTypes';
import type { VolumeNeighborhoodId } from '../../state/volume/volumeTypes';
import {
  describeUnsupportedFocusNote,
  type UnsupportedFocusNoteViewContent,
} from '../components/domain/randomizer/unsupportedFocusNoteText';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';

export type VolumeUnsupportedFocusNoteContent = UnsupportedFocusNoteViewContent & {
  suggestedNeighborhoodId: VolumeNeighborhoodId;
  text: string;
};

// Volume Focus note, shown while global rolls keep a neighbourhood the Focus
// does not support, so they use Random instead.
export function useVolumeUnsupportedFocusNote() {
  const focus = useVolumeRandomizerStore((state) => state.strategies.instrument);
  const keepsNeighborhood = useVolumeRandomizerStore(
    (state) => volumeGlobalRollKeepsNeighborhood(state.locks),
  );
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );

  // Any only picks supported focuses, so it never needs this note.
  return focus !== 'any'
    && keepsNeighborhood
    && !isVolumeFocusSupportedInNeighborhood(focus, neighborhoodId)
    ? describeVolumeUnsupportedFocus(focus)
    : undefined;
}

function describeVolumeUnsupportedFocus(
  focus: VolumeRandomizerFocus,
): VolumeUnsupportedFocusNoteContent {
  const supported = getVolumeFocusSupportedNeighborhoodIds(focus);
  const suggestedNeighborhoodId = supported[0];
  const note = {
    focusLabel: VOLUME_RANDOMIZER_FOCUS_OPTIONS.find(
      (option) => option.value === focus,
    )?.label ?? focus,
    onlySupportedNeighborhood: supported.length === 1,
    suggestedNeighborhoodLabel: VOLUME_NEIGHBORHOOD_OPTIONS.find(
      (option) => option.value === suggestedNeighborhoodId,
    )?.label ?? suggestedNeighborhoodId,
  };

  return {
    ...note,
    suggestedNeighborhoodId,
    text: describeUnsupportedFocusNote(note),
  };
}
