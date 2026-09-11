import type { VisualLayers } from '../constants/visualLayers';

export type LivingCellColorVisibility = {
  ageLayerEnabled: boolean;
  monoColorEnabled: boolean;
};

export function areLivingCellColorsVisible({
  ageLayerEnabled,
  monoColorEnabled,
}: LivingCellColorVisibility) {
  return ageLayerEnabled || monoColorEnabled;
}

export function areAnyCellColorsVisible({
  monoColorEnabled,
  stateCount,
  visualLayers,
}: {
  monoColorEnabled: boolean;
  stateCount: number;
  visualLayers: VisualLayers;
}) {
  return monoColorEnabled
    || visualLayers.age
    || visualLayers.trails
    || (stateCount > 2 && visualLayers.refractory);
}
