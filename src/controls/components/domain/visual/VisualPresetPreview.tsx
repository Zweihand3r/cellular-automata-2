import { getVisualCompositionRecipe } from '../../../../constants/visualCompositions';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import type { VisualLayerId } from '../../../../constants/visualLayers';
import { ColorStripPreview } from '../../ui/ColorStripPreview';
import { createGradientPreviewBackground } from './gradientPreviewUtils';

const PREVIEW_LAYERS = [
  'age',
  'refractory',
  'trails',
] as const satisfies readonly VisualLayerId[];

export function VisualPresetPreview({
  preset,
  showBackground = true,
}: {
  preset: VisualPreset;
  showBackground?: boolean;
}) {
  const composition = getVisualCompositionRecipe(preset.compositionId);

  return (
    <ColorStripPreview
      backgroundColor={preset.backgroundColor}
      showBackground={showBackground}
      strips={PREVIEW_LAYERS
        .filter((layer) => composition.visualLayers[layer])
        .map((layer) => ({
          background: createGradientPreviewBackground(
            getLayerStops(preset, layer),
          ),
        }))}
    />
  );
}

function getLayerStops(preset: VisualPreset, layer: VisualLayerId) {
  switch (layer) {
    case 'age':
      return preset.ageGradientStops;
    case 'refractory':
      return preset.refractoryGradientStops;
    case 'trails':
      return preset.trailGradientStops;
  }
}
