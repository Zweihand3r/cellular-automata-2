import { getVisualCompositionRecipe } from '../constants/visualCompositions';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import {
  getPhaseLengthScale,
  scalePhaseLength,
} from '../visual/phaseLengthScale';
import { captureVisualGenerationContext } from '../visual/visualGenerationContext';
import { useInstrumentStore } from './useInstrumentStore';
import { useRandomizerStore } from './useRandomizerStore';

// Preset lengths are written for the reference grid and scale with the
// current one (phaseLengthScale.ts).
export function applyVisualPreset(preset: VisualPreset) {
  const composition = getVisualCompositionRecipe(preset.compositionId);
  const lengthScale = getPhaseLengthScale(
    useInstrumentStore.getState().gridMetrics,
  );

  useInstrumentStore.setState({
    backgroundColor: preset.backgroundColor,
    monoColor: preset.monoColor,
    visualLayers: { ...composition.visualLayers },
    trailOnset: preset.trailOnset,
    ageGradientStops: preset.ageGradientStops.map((stop) => ({ ...stop })),
    ageLength: scalePhaseLength(preset.ageLength, lengthScale),
    ageLoop: preset.ageLoop,
    refractoryGradientStops: preset.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    trailGradientStops: preset.trailGradientStops.map((stop) => ({ ...stop })),
    trailLength: scalePhaseLength(preset.trailLength, lengthScale),
    trailLoop: preset.trailLoop,
  });

  useRandomizerStore.setState({
    visualGenerationContext: captureVisualGenerationContext({
      ageGradientStops: preset.ageGradientStops,
      backgroundColor: preset.backgroundColor,
      familyStrategy: preset.strategy,
      preset,
      trailGradientStops: preset.trailGradientStops,
    }),
  });
}
