import { getVisualCompositionRecipe } from '../constants/visualCompositions';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import { captureVisualGenerationContext } from '../visual/visualGenerationContext';
import { useInstrumentStore } from './useInstrumentStore';
import { useRandomizerStore } from './useRandomizerStore';

export function applyVisualPreset(preset: VisualPreset) {
  const composition = getVisualCompositionRecipe(preset.compositionId);

  useInstrumentStore.setState({
    backgroundColor: preset.backgroundColor,
    monoColor: preset.monoColor,
    visualLayers: { ...composition.visualLayers },
    trailOnset: preset.trailOnset,
    ageGradientStops: preset.ageGradientStops.map((stop) => ({ ...stop })),
    ageLength: preset.ageLength,
    ageLoop: preset.ageLoop,
    refractoryGradientStops: preset.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    trailGradientStops: preset.trailGradientStops.map((stop) => ({ ...stop })),
    trailLength: preset.trailLength,
    trailLoop: preset.trailLoop,
  });

  useRandomizerStore.setState({
    visualGenerationContext: captureVisualGenerationContext({
      ageGradientStops: preset.ageGradientStops,
      backgroundColor: preset.backgroundColor,
      refractoryGradientStops: preset.refractoryGradientStops,
      familyStrategy: preset.strategy,
      trailGradientStops: preset.trailGradientStops,
    }),
  });
}
