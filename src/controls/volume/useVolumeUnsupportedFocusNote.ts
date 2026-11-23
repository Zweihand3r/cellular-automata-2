import { VOLUME_NEIGHBORHOOD_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  getVolumeFocusSupportedNeighborhoodIds,
  isVolumeFocusSupportedInNeighborhood,
  isVolumeFocusSupportedInWorld,
  VOLUME_FRACTALS_LOOP_SIZES,
  volumeGlobalRollKeepsNeighborhood,
} from '../../state/volumeRandomizer/volumeFocusSupport';
import type { VolumeRandomizerFocus } from '../../state/randomizer/randomizerStrategyTypes';
import type { VolumeNeighborhoodId } from '../../state/volume/volumeTypes';
import {
  describeUnsupportedFocusNote,
  type UnsupportedFocusNoteViewContent,
} from '../components/domain/randomizer/unsupportedFocusNoteText';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';

export type VolumeUnsupportedFocusNoteContent =
  | (UnsupportedFocusNoteViewContent & {
      kind: 'neighborhood';
      suggestedNeighborhoodId: VolumeNeighborhoodId;
      text: string;
    })
  | {
      kind: 'world';
      text: string;
    };

// Volume Focus note, shown while rolls use Random instead of the Focus: the
// world does not suit it (Fractals' loop sizes), or global rolls keep a
// neighbourhood it does not support.
export function useVolumeUnsupportedFocusNote():
  VolumeUnsupportedFocusNoteContent | undefined {
  const focus = useVolumeRandomizerStore((state) => state.strategies.instrument);
  const keepsNeighborhood = useVolumeRandomizerStore(
    (state) => volumeGlobalRollKeepsNeighborhood(state.locks),
  );
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const gridDimensions = useVolumeInstrumentStore((state) => state.gridDimensions);
  const worldShape = useVolumeInstrumentStore((state) => state.worldShape);
  const wrapVolume = useVolumeInstrumentStore((state) => state.wrapVolume);

  // Any only picks supported focuses, so it never needs this note.
  if (focus === 'any') {
    return undefined;
  }

  if (!isVolumeFocusSupportedInWorld(
    focus,
    { gridDimensions, worldShape, wrapVolume },
  )) {
    return describeVolumeUnsupportedWorld(focus);
  }

  return keepsNeighborhood
    && !isVolumeFocusSupportedInNeighborhood(focus, neighborhoodId)
    ? describeVolumeUnsupportedFocus(focus)
    : undefined;
}

// Only Fractals needs a particular world.
function describeVolumeUnsupportedWorld(
  focus: VolumeRandomizerFocus,
): VolumeUnsupportedFocusNoteContent {
  const sizes = VOLUME_FRACTALS_LOOP_SIZES;

  return {
    kind: 'world',
    text: `${getVolumeFocusLabel(focus)} loops only in a cube world without wrap of ${sizes.slice(0, -1).join(', ')}, or ${sizes[sizes.length - 1]} cells, so Randomize uses the Random focus.`,
  };
}

function getVolumeFocusLabel(focus: VolumeRandomizerFocus) {
  return VOLUME_RANDOMIZER_FOCUS_OPTIONS.find(
    (option) => option.value === focus,
  )?.label ?? focus;
}

function describeVolumeUnsupportedFocus(
  focus: VolumeRandomizerFocus,
): VolumeUnsupportedFocusNoteContent {
  const supported = getVolumeFocusSupportedNeighborhoodIds(focus);
  const suggestedNeighborhoodId = supported[0];
  const note = {
    focusLabel: getVolumeFocusLabel(focus),
    onlySupportedNeighborhood: supported.length === 1,
    suggestedNeighborhoodLabel: VOLUME_NEIGHBORHOOD_OPTIONS.find(
      (option) => option.value === suggestedNeighborhoodId,
    )?.label ?? suggestedNeighborhoodId,
  };

  return {
    ...note,
    kind: 'neighborhood',
    suggestedNeighborhoodId,
    text: describeUnsupportedFocusNote(note),
  };
}
