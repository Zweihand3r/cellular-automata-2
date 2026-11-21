// Content and plain-text form of the Focus note shared by 2D and Volume.
export type UnsupportedFocusNoteViewContent = {
  focusLabel: string;
  // True when the suggestion is the only neighbourhood the Focus supports.
  onlySupportedNeighborhood: boolean;
  suggestedNeighborhoodLabel: string;
};

// Plain-text form for labels.
export function describeUnsupportedFocusNote(
  note: UnsupportedFocusNoteViewContent,
) {
  return note.onlySupportedNeighborhood
    ? `${note.focusLabel} needs ${note.suggestedNeighborhoodLabel}, so Randomize uses the Random focus.`
    : `${note.focusLabel} doesn't support this neighborhood, so Randomize uses the Random focus. Switch to ${note.suggestedNeighborhoodLabel}.`;
}
