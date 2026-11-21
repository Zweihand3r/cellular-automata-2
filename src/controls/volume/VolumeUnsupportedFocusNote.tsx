import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { UnsupportedFocusNoteView } from '../components/domain/randomizer/UnsupportedFocusNoteView';
import { useVolumeUnsupportedFocusNote } from './useVolumeUnsupportedFocusNote';

// The Volume Focus note; see UnsupportedFocusNoteView.
export function VolumeUnsupportedFocusNote() {
  const note = useVolumeUnsupportedFocusNote();
  const setNeighborhoodId = useVolumeInstrumentStore(
    (state) => state.setNeighborhoodId,
  );

  if (!note) {
    return null;
  }

  return (
    <UnsupportedFocusNoteView
      note={note}
      onSwitchNeighborhood={() => setNeighborhoodId(note.suggestedNeighborhoodId)}
    />
  );
}
