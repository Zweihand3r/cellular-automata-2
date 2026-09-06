import { getVisualCompositionRecipe } from '../constants/visualCompositions';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import { captureResolvedVisualStyle } from '../visual/resolvedVisualStyle';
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
    activeVisualStyle: captureResolvedVisualStyle({
      ageGradientStops: preset.ageGradientStops,
      backgroundColor: preset.backgroundColor,
      refractoryGradientStops: preset.refractoryGradientStops,
      strategy: preset.strategy,
      trailGradientStops: preset.trailGradientStops,
    }),
  });
}
