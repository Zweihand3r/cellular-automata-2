import {
  createUserPattern,
  MAX_USER_PATTERN_CELLS,
  type UserPatternData,
} from '../simulation/patterns/userPattern';
import { equalGridRects } from '../simulation/selection/gridSelection';
import { captureSelectionPattern } from '../simulation/selection/selectionCapture';
import { useGridSelectionStore } from './useGridSelectionStore';

export type UserPatternDraft = UserPatternData & { splitEnabled: boolean };

/** Capture once for editing; saving the draft never reads the live grid again. */
export async function captureUserPatternDraft(): Promise<UserPatternDraft> {
  const bounds = useGridSelectionStore.getState().bounds;
  if (!bounds) throw new Error('Select an area of the grid first.');
  if (bounds.width * bounds.height > MAX_USER_PATTERN_CELLS) {
    throw new Error('The selection is too large to save as a pattern.');
  }
  const { region, rule, splitEnabled } = await captureSelectionPattern(bounds);
  const selection = useGridSelectionStore.getState();
  if (!equalGridRects(selection.bounds, bounds) || !equalGridRects(region.bounds, bounds)
    || selection.grid.columns !== region.grid.columns || selection.grid.rows !== region.grid.rows) {
    throw new Error('The selection changed during capture. Please try again.');
  }
  return { ...createUserPattern(region, rule, 'Untitled pattern'), splitEnabled };
}
