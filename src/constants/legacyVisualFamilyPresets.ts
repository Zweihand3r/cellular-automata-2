import {
  AGE_GRADIENT_PRESETS,
  TRAIL_GRADIENT_PRESETS,
  type AgeGradientStop,
  type VisualFamilyStrategyId,
} from './visualPresets';
import type { VisualCompositionId } from './visualCompositions';
import type { TrailOnset } from './visualLayers';
import type { VisualPreset } from './visualFamilyPresetTypes';

type LegacyVisualPresetAdaptation = {
  id: string;
  name: string;
  strategy: VisualFamilyStrategyId;
  agePresetId: string;
  trailPresetId: string;
  monoColor: string;
  compositionId: VisualCompositionId;
  trailOnset: TrailOnset;
  backgroundColor?: string;
  refractoryGradientStops: readonly AgeGradientStop[];
};

const LEGACY_VISUAL_PRESET_ADAPTATIONS = [
  {
    id: 'rgb-pulse-family',
    name: 'RGB Pulse',
    strategy: 'cycle',
    agePresetId: 'rgb-pulse',
    trailPresetId: 'neon-echo-bands',
    monoColor: '#ffffff',
    compositionId: 'age',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#ffffff', position: 0 },
      { color: '#ff1e3c', position: 25 },
      { color: '#235bff', position: 50 },
      { color: '#22f05a', position: 75 },
      { color: '#f4fbff', position: 100 },
    ],
  },
  {
    id: 'neon-pulse-family',
    name: 'Neon Pulse Bands',
    strategy: 'cycle',
    agePresetId: 'neon-pulse-bands',
    trailPresetId: 'neon-echo-bands',
    monoColor: '#f8fbff',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#eaffff', position: 0 },
      { color: '#00f5ff', position: 24 },
      { color: '#ff2bd6', position: 52 },
      { color: '#b6ff2e', position: 78 },
      { color: '#f8fbff', position: 100 },
    ],
  },
  {
    id: 'ember-afterglow-family',
    name: 'Ember Afterglow',
    strategy: 'loop-fade',
    agePresetId: 'ember-pulse',
    trailPresetId: 'ember-afterglow',
    monoColor: '#fff6d8',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#fff6d8', position: 0 },
      { color: '#ffbd52', position: 24 },
      { color: '#ff6a00', position: 50 },
      { color: '#d72a25', position: 76 },
      { color: '#6d1b7b', position: 100 },
    ],
  },
  {
    id: 'ghost-residue-family',
    name: 'Ghost Residue',
    strategy: 'loop-fade',
    agePresetId: 'ghost-pulse',
    trailPresetId: 'ghost-residue',
    monoColor: '#eaffff',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#f4fbff', position: 0 },
      { color: '#b8f6ff', position: 25 },
      { color: '#69f0ff', position: 50 },
      { color: '#5177a8', position: 75 },
      { color: '#dffbff', position: 100 },
    ],
  },
  {
    id: 'aurora-loop-family',
    name: 'Aurora Loop',
    strategy: 'loop-fade',
    agePresetId: 'aurora-loop',
    trailPresetId: 'electric-fade',
    monoColor: '#ecfff8',
    compositionId: 'age',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#ecfff8', position: 0 },
      { color: '#16f2a5', position: 26 },
      { color: '#18a0fb', position: 52 },
      { color: '#b673ff', position: 78 },
      { color: '#ecfff8', position: 100 },
    ],
  },
  {
    id: 'thermal-rise-family',
    name: 'Thermal Rise',
    strategy: 'rise-fall',
    agePresetId: 'thermal-rise',
    trailPresetId: 'ember-afterglow',
    monoColor: '#ffffff',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
    refractoryGradientStops: [
      { color: '#ffffff', position: 0 },
      { color: '#ffd166', position: 25 },
      { color: '#ff9a1f', position: 50 },
      { color: '#ff3d00', position: 75 },
      { color: '#fff0b8', position: 100 },
    ],
  },
  {
    id: 'ocean-current-family',
    name: 'Ocean Current',
    strategy: 'loop-fade',
    agePresetId: 'ocean-current',
    trailPresetId: 'ghost-residue',
    monoColor: '#d9fff6',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#d9fff6', position: 0 },
      { color: '#08d5c7', position: 25 },
      { color: '#18a0fb', position: 50 },
      { color: '#526bc7', position: 75 },
      { color: '#d9fff6', position: 100 },
    ],
  },
  {
    id: 'monochrome-fade-family',
    name: 'Monochrome Fade',
    strategy: 'rise-fall',
    agePresetId: 'monochrome-fade',
    trailPresetId: 'cold-ash',
    monoColor: '#ffffff',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
    refractoryGradientStops: [
      { color: '#ffffff', position: 0 },
      { color: '#dce2e6', position: 25 },
      { color: '#9aa7ad', position: 50 },
      { color: '#4d565c', position: 75 },
      { color: '#f8fbff', position: 100 },
    ],
  },
  {
    id: 'candy-flare-family',
    name: 'Candy Flare',
    strategy: 'flare-echo',
    agePresetId: 'candy-flare',
    trailPresetId: 'candy-echo',
    monoColor: '#301047',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#301047', position: 0 },
      { color: '#f51b72', position: 25 },
      { color: '#ff8a00', position: 50 },
      { color: '#7a3cff', position: 75 },
      { color: '#301047', position: 100 },
    ],
  },
  {
    id: 'solar-bloom-family',
    name: 'Solar Bloom',
    strategy: 'loop-fade',
    agePresetId: 'solar-bloom',
    trailPresetId: 'ember-afterglow',
    monoColor: '#ffe66d',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#ffe66d', position: 0 },
      { color: '#ff9c2b', position: 25 },
      { color: '#ff2a6d', position: 50 },
      { color: '#8a245d', position: 75 },
      { color: '#fff0b8', position: 100 },
    ],
  },
  {
    id: 'paper-ink-family',
    name: 'Paper Ink',
    strategy: 'burn-in',
    agePresetId: 'paper-ink-fade',
    trailPresetId: 'ink-stain',
    monoColor: '#171512',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    refractoryGradientStops: [
      { color: '#171512', position: 0 },
      { color: '#7b2d26', position: 25 },
      { color: '#c67c3b', position: 50 },
      { color: '#7d3f2a', position: 75 },
      { color: '#172231', position: 100 },
    ],
  },
  {
    id: 'blueprint-scar-family',
    name: 'Blueprint Scar',
    strategy: 'burn-in',
    agePresetId: 'blueprint-rise',
    trailPresetId: 'blueprint-scar',
    monoColor: '#f8fbff',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
    refractoryGradientStops: [
      { color: '#f8fbff', position: 0 },
      { color: '#8ff6ff', position: 25 },
      { color: '#2ee6ff', position: 50 },
      { color: '#2284ad', position: 75 },
      { color: '#071a33', position: 100 },
    ],
  },
] as const satisfies readonly LegacyVisualPresetAdaptation[];

export const LEGACY_ADAPTED_VISUAL_PRESETS: readonly VisualPreset[] =
  LEGACY_VISUAL_PRESET_ADAPTATIONS.map(createLegacyVisualPreset);

function createLegacyVisualPreset(
  adaptation: LegacyVisualPresetAdaptation,
): VisualPreset {
  const agePreset = findPreset(
    AGE_GRADIENT_PRESETS,
    adaptation.agePresetId,
  );
  const trailPreset = findPreset(
    TRAIL_GRADIENT_PRESETS,
    adaptation.trailPresetId,
  );
  const backgroundColor = adaptation.backgroundColor
    ?? agePreset.backgroundColor;

  return {
    id: adaptation.id,
    name: adaptation.name,
    strategy: adaptation.strategy,
    backgroundColor,
    monoColor: adaptation.monoColor,
    compositionId: adaptation.compositionId,
    trailOnset: adaptation.trailOnset,
    ageGradientStops: remapBackground(
      agePreset.stops,
      agePreset.backgroundColor,
      backgroundColor,
    ),
    ageLength: agePreset.ageLength,
    ageLoop: agePreset.ageLoop,
    refractoryGradientStops: adaptation.refractoryGradientStops.map(
      (stop) => ({ ...stop }),
    ),
    trailGradientStops: remapBackground(
      trailPreset.stops,
      trailPreset.backgroundColor,
      backgroundColor,
    ),
    trailLength: trailPreset.trailLength,
    trailLoop: trailPreset.trailLoop,
  };
}

function findPreset<TPreset extends { id: string }>(
  presets: readonly TPreset[],
  id: string,
) {
  const preset = presets.find((candidate) => candidate.id === id);

  if (!preset) {
    throw new Error(`Unknown legacy visual preset: ${id}`);
  }

  return preset;
}

function remapBackground(
  stops: readonly AgeGradientStop[],
  sourceBackground: string,
  targetBackground: string,
) {
  return stops.map((stop) => ({
    ...stop,
    color: stop.color === sourceBackground ? targetBackground : stop.color,
  }));
}
