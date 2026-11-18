import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../layout/ControlOverrideNote';
import { useUnsupportedFocusNote } from './useUnsupportedFocusNote';

/**
 * Shown under the 2D Focus while rolls keep a neighbourhood the Focus does
 * not support. The neighbourhood name switches to it, as the Neighborhood
 * select would.
 */
export function UnsupportedFocusNote() {
  const note = useUnsupportedFocusNote();
  const applyRuleNeighborhoodPreset = useInstrumentStore(
    (state) => state.applyRuleNeighborhoodPreset,
  );

  if (!note) {
    return null;
  }

  const neighborhoodButton = (
    <ControlOverrideNoteButton
      aria-label={`Switch neighborhood to ${note.suggestedNeighborhoodLabel}`}
      onClick={() => applyRuleNeighborhoodPreset(note.suggestedNeighborhoodId)}
    >
      {note.suggestedNeighborhoodLabel}
    </ControlOverrideNoteButton>
  );

  return (
    <ControlOverrideNote>
      {note.onlySupportedNeighborhood ? (
        <>
          {note.focusLabel} needs {neighborhoodButton}, so Randomize uses the
          Random focus.
        </>
      ) : (
        <>
          {note.focusLabel} doesn&apos;t support this neighborhood, so Randomize
          uses the Random focus. Switch to {neighborhoodButton}.
        </>
      )}
    </ControlOverrideNote>
  );
}
