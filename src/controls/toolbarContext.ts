export type VisualTimingLayer = 'age' | 'trails';
export type SeedToolbarPage = 'controls' | 'mode' | 'presets' | 'age-stamp';
export type SeedToolbarSubpage = Exclude<SeedToolbarPage, 'controls'>;
export type RuleToolbarPage = 'editor' | 'presets';
export type BrushToolbarPage = 'controls' | 'tip';

export type PanelToolbarContext =
  | { type: 'transport' }
  | { type: 'randomize'; page: 'controls' | 'strategy' }
  | { type: 'seed'; page: SeedToolbarPage }
  | { type: 'rule'; page: RuleToolbarPage }
  | { type: 'brush'; page: BrushToolbarPage }
  | { type: 'selection' }
  | { type: 'camera' }
  | { type: 'visual-presets' }
  | { type: 'visual-timing'; layer: VisualTimingLayer }
  | null;
