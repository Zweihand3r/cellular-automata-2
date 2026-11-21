import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { UnsupportedFocusNoteView } from './UnsupportedFocusNoteView';
import { useUnsupportedFocusNote } from './useUnsupportedFocusNote';

// The 2D Focus note; see UnsupportedFocusNoteView.
export function UnsupportedFocusNote() {
  const note = useUnsupportedFocusNote();
  const applyRuleNeighborhoodPreset = useInstrumentStore(
    (state) => state.applyRuleNeighborhoodPreset,
  );

  if (!note) {
    return null;
  }

  return (
    <UnsupportedFocusNoteView
      note={note}
      onSwitchNeighborhood={() =>
        applyRuleNeighborhoodPreset(note.suggestedNeighborhoodId)}
    />
  );
}
