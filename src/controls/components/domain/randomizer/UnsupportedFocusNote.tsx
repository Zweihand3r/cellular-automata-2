import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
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

  // A board without room for a specimen has no one-click fix.
  if (note.kind === 'specimens') {
    return <ControlOverrideNote>{note.text}</ControlOverrideNote>;
  }

  return (
    <UnsupportedFocusNoteView
      note={note}
      onSwitchNeighborhood={() =>
        applyRuleNeighborhoodPreset(note.suggestedNeighborhoodId)}
    />
  );
}
