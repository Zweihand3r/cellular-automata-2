import { getVisualCompositionRecipe } from '../../../../constants/visualCompositions';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { VisualCompositionPreview } from './VisualCompositionPreview';

export function VisualPresetPreview({
  preset,
  showBackground = true,
}: {
  preset: VisualPreset;
  showBackground?: boolean;
}) {
  const composition = getVisualCompositionRecipe(preset.compositionId);

  return (
    <VisualCompositionPreview
      ageGradientStops={preset.ageGradientStops}
      backgroundColor={preset.backgroundColor}
      monoColor={preset.monoColor}
      monoColorEnabled={true}
      refractoryGradientStops={preset.refractoryGradientStops}
      showBackground={showBackground}
      trailGradientStops={preset.trailGradientStops}
      visualLayers={composition.visualLayers}
    />
  );
}
