export type VisualTimingLayer = 'age' | 'trails';
export type SeedToolbarPage = 'controls' | 'mode' | 'presets' | 'age-stamp';
export type SeedToolbarSubpage = Exclude<SeedToolbarPage, 'controls'>;
export type RuleToolbarPage = 'editor' | 'presets';
export type BrushToolbarPage = 'controls' | 'tip';
export type CameraToolbarPage = 'controls' | 'navigation' | 'projection';
export type CameraToolbarSubpage = Exclude<CameraToolbarPage, 'controls'>;

export type PanelToolbarContext =
  | { type: 'transport' }
  | { type: 'randomize'; page: 'controls' | 'strategy' }
  | { type: 'seed'; page: SeedToolbarPage }
  | { type: 'rule'; page: RuleToolbarPage }
  | { type: 'brush'; page: BrushToolbarPage }
  | { type: 'selection' }
  | { type: 'camera'; page: CameraToolbarPage }
  | { type: 'visual-presets' }
  | { type: 'visual-timing'; layer: VisualTimingLayer }
  | null;
