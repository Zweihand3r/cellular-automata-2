export type VisualTimingLayer = 'age' | 'trails';

export type PanelToolbarContext =
  | { type: 'transport' }
  | { type: 'randomize'; page: 'controls' | 'strategy' }
  | { type: 'visual-presets' }
  | { type: 'visual-timing'; layer: VisualTimingLayer }
  | null;
