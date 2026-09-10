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
