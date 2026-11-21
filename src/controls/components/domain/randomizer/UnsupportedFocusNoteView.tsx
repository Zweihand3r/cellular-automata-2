import type { ReactNode } from 'react';
import {
  ControlOverrideNote,
  ControlOverrideNoteButton,
} from '../../layout/ControlOverrideNote';
import type { UnsupportedFocusNoteViewContent } from './unsupportedFocusNoteText';

/**
 * Shown under the Focus while rolls keep a neighbourhood the Focus does not
 * support. The neighbourhood name switches to it, as the Neighborhood select
 * would.
 */
export function UnsupportedFocusNoteView({
  note,
  onSwitchNeighborhood,
}: {
  note: UnsupportedFocusNoteViewContent;
  onSwitchNeighborhood: () => void;
}) {
  const neighborhoodButton: ReactNode = (
    <ControlOverrideNoteButton
      aria-label={`Switch neighborhood to ${note.suggestedNeighborhoodLabel}`}
      onClick={onSwitchNeighborhood}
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
