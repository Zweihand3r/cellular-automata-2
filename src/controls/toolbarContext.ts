export type VisualTimingLayer = 'age' | 'trails';

export type PanelToolbarContext =
  | { type: 'transport' }
  | { type: 'visual-presets' }
  | { type: 'visual-timing'; layer: VisualTimingLayer }
  | null;
