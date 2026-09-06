import type { VisualProfile } from './initialVisualProfiles';
import type { VisualCompositionId } from './visualCompositions';
import type { TrailOnset } from './visualLayers';

export type VisualPreset = Omit<VisualProfile, 'id'> & {
  id: string;
  name: string;
  compositionId: VisualCompositionId;
  trailOnset: TrailOnset;
};
