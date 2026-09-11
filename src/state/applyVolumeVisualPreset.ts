import { getVisualCompositionRecipe } from '../constants/visualCompositions';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import { captureVisualGenerationContext } from '../visual/visualGenerationContext';
import { useVolumeInstrumentStore } from './useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from './useVolumeRandomizerStore';

export function applyVolumeVisualPreset(preset: VisualPreset) {
  const composition = getVisualCompositionRecipe(preset.compositionId);

  useVolumeInstrumentStore.setState({
    ageGradientStops: preset.ageGradientStops.map((stop) => ({ ...stop })),
    ageLength: preset.ageLength,
    ageLoop: preset.ageLoop,
    backgroundColor: preset.backgroundColor,
    monoColor: preset.monoColor,
    refractoryGradientStops: preset.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    trailGradientStops: preset.trailGradientStops.map((stop) => ({ ...stop })),
    trailLength: preset.trailLength,
    trailLoop: preset.trailLoop,
    trailOnset: preset.trailOnset,
    visualLayers: { ...composition.visualLayers },
  });

  useVolumeRandomizerStore.setState({
    visualGenerationContext: captureVisualGenerationContext({
      ageGradientStops: preset.ageGradientStops,
      backgroundColor: preset.backgroundColor,
      familyStrategy: preset.strategy,
      refractoryGradientStops: preset.refractoryGradientStops,
      trailGradientStops: preset.trailGradientStops,
    }),
  });
}
