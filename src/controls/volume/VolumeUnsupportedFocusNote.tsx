import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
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

  // The cube size, world shape, and wrap live in the Grid section.
  if (note.kind === 'world') {
    return <ControlOverrideNote>{note.text}</ControlOverrideNote>;
  }

  return (
    <UnsupportedFocusNoteView
      note={note}
      onSwitchNeighborhood={() => setNeighborhoodId(note.suggestedNeighborhoodId)}
    />
  );
}
