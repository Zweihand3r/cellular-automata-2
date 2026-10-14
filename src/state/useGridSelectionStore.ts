import { create } from 'zustand';
import {
  equalGridRects,
  intersectGridRect,
  type GridRect,
  type GridStateRegion,
} from '../simulation/selection/gridSelection';

type GridSelectionStore = {
  enabled: boolean;
  bounds: GridRect | null;
  previewInView: boolean;
  grid: { columns: number; rows: number };
  /** Last completed readback; its bounds can lag behind the selection during edits. */
  capture: GridStateRegion | null;
  error: string | null;
  setEnabled: (enabled: boolean) => void;
  setBounds: (bounds: GridRect | null) => void;
  setPreviewInView: (inView: boolean) => void;
  setGridDimensions: (columns: number, rows: number) => void;
  setCapture: (capture: GridStateRegion) => void;
  setError: (error: string) => void;
};

// Selection and readback are session state, outside the instrument snapshot contract.
export const useGridSelectionStore = create<GridSelectionStore>((set) => ({
  enabled: false,
  bounds: null,
  previewInView: false,
  grid: { columns: 0, rows: 0 },
  capture: null,
  error: null,
  setEnabled: (enabled) => set({ enabled }),
  setPreviewInView: (previewInView) => set((state) => (
    state.previewInView === previewInView ? state : { previewInView }
  )),
  setBounds: (bounds) => set((state) => {
    const nextBounds = bounds
      ? intersectGridRect(bounds, state.grid.columns, state.grid.rows)
      : null;

    return equalGridRects(state.bounds, nextBounds)
      ? state
      : { bounds: nextBounds, capture: nextBounds ? state.capture : null, error: null };
  }),
  setGridDimensions: (columns, rows) => set((state) => (
    state.grid.columns === columns && state.grid.rows === rows
      ? state
      : { grid: { columns, rows }, bounds: null, capture: null, error: null }
  )),
  setCapture: (capture) => set((state) => (
    equalGridRects(state.bounds, capture.bounds)
      && state.grid.columns === capture.grid.columns
      && state.grid.rows === capture.grid.rows
      ? { capture, error: null }
      : state
  )),
  setError: (error) => set({ error }),
}));
