import type { RuleInstrumentId, RuleStateFamily } from '../simulation/rules/ruleCatalog';
import type { RuleSplitLayout } from '../simulation/rules/ruleSplit';
import type { RuleRandomizerSource } from '../simulation/rules/ruleRandomizerContract';
import type { StandardRuleNeighborhoodId } from '../simulation/rules/ruleNeighborhood';
import type { NativeRuleProfileId } from '../simulation/rules/neighborhoodRuleRandomizer';
import type { RuleStateCountBandId } from '../simulation/rules/ruleStateCountRandomizer';
import type { SeedPatternId } from '../simulation/seeding/seedTypes';
import type { VolumeSeedPatternId } from '../simulation/volume/seeding/volumeSeedTypes';
import type {
  InstrumentRandomizerFocus,
  VolumeRandomizerFocus,
} from '../state/randomizer/randomizerStrategyTypes';
import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import type { Weights } from '../utilities/randomUtils';
import type { RefractoryLayerStyleId } from '../visual/refractoryLayerRandomizer';
import type { TonalGradientStyleId } from '../visual/tonalGradientGenerator';
import type { SeedAgeStampMode } from './seedOptions';
import type { VisualCompositionId } from './visualCompositions';
import type { AgeGradientStyleId, TrailGradientStyleId, VisualFamilyStrategyId } from './visualPresets';
import type { VolumeRuleResearchProfileId } from './volumeRulePresets';

export type RandomizerInstrumentId = RuleInstrumentId;
type ByFocus<Focus extends string, T> = Readonly<Record<Focus, T>>;

type VisualRollConfig<Focus extends string> = {
  compositionWeights: ByFocus<Focus, Weights<VisualCompositionId>>;
  // Global and section rolls pick the visual style from their focus's
  // weights; Visual style shuffles use Random's.
  familyStrategyWeights: ByFocus<Focus, Weights<VisualFamilyStrategyId>>;
  ageArchetypeWeights: Weights<AgeGradientStyleId>;
  refractoryArchetypeWeights: Weights<RefractoryLayerStyleId>;
  trailsArchetypeWeights: Weights<TrailGradientStyleId>;
  afterRefractoryChance: ByFocus<Focus, number>;
};

type RuleRollConfig<
  Neighborhood extends string,
  Profile extends string,
  Focus extends string,
> = {
  sourceWeights: ByFocus<Focus, Weights<RuleRandomizerSource>>;
  // Used only when the neighbourhood is free; a kept neighbourhood is used
  // as is, even one its focus gives zero weight.
  neighborhoodWeights: ByFocus<Focus, Weights<Neighborhood>>;
  stateFamilyWeights: Weights<RuleStateFamily>;
  stateCountBandWeights: Weights<RuleStateCountBandId>;
  proceduralProfileWeights: ByFocus<Focus, Weights<Profile>>;
};

type SeedRollConfig<Pattern extends string> = {
  presetWeightByPattern: Weights<Pattern>;
  ageStampWeights: Weights<SeedAgeStampMode>;
  mutationChance: number;
};

type RegionRollConfig = {
  centeredLayoutChance: number;
  equalAreaChance: number;
  equalAspectChance: ByFocus<InstrumentRandomizerFocus, number>;
  layoutWeights: ByFocus<InstrumentRandomizerFocus, Weights<RuleSplitLayout>>;
};

type RandomizerConfig = {
  '2d': {
    visual: VisualRollConfig<InstrumentRandomizerFocus> & {
      tonal: {
        // Lineage-colour rolls pick the tonal style from their focus's
        // weights; Tonal style shuffles use Random's.
        styleWeights: ByFocus<InstrumentRandomizerFocus, Weights<TonalGradientStyleId>>;
        refractoryChance: number;
      };
      phaseLengthScale: {
        // Grid size, as √(columns × rows), whose rolled age and trail
        // lengths are used as written; larger grids scale them up.
        referenceGridSize: number;
        // Chance a roll uses a smaller scale than the grid's, for finer detail.
        finerChance: number;
      };
    };
    rule: RuleRollConfig<
      StandardRuleNeighborhoodId,
      NativeRuleProfileId,
      InstrumentRandomizerFocus
    >;
    region: RegionRollConfig;
    seed: SeedRollConfig<SeedPatternId> & {
      region: {
        fullSizeChance: number;
        largestSquareChanceWithinFullSize: number;
        squareChanceWithinBounded: number;
        offsetChanceWithinBounded: number;
      };
      bloom: {
        // Square side as a fraction of the shorter grid side.
        regionSideRange: readonly [min: number, max: number];
        minimumRegionSide: number;
        // Used only when every active rule can birth from one neighbour.
        pointSeedChance: number;
      };
    };
  };
  '3d': {
    visual: VisualRollConfig<VolumeRandomizerFocus>;
    rule: RuleRollConfig<
      VolumeNeighborhoodId,
      VolumeRuleResearchProfileId,
      VolumeRandomizerFocus
    > & {
      variationProfileWeights: Weights<VolumeRuleResearchProfileId>;
    };
    seed: SeedRollConfig<VolumeSeedPatternId> & {
      region: {
        fullSizeChance: number;
        sharedScaleChanceWithinBounded: number;
        offsetChanceWithinBounded: number;
      };
    };
  };
};

// Bloom and Maze grow out and then mostly hold still, rarely killing cells,
// so age carries the picture.
const GROWTH_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 40,
  refractory: 0,
  trails: 0,
  'age-refractory': 25,
  'age-trails': 10,
  'refractory-trails': 0,
  'all-layers': 25,
} as const satisfies Weights<VisualCompositionId>;

// Growth focuses favour styles whose age gradients are built to loop, so about
// three in four rolls loop age: Cycle and Loop/Fade always, Plasma in its
// Swim-loop variant, Burn-in sometimes. The rest lean on long unlooped sweeps;
// Flare/Echo's short age would only light the growing edge.
const GROWTH_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.32,
  'loop-fade': 0.32,
  plasma: 0.16,
  'burn-in': 0.08,
  'rise-fall': 0.04,
  divergence: 0.04,
  heatmap: 0.02,
  polarity: 0.02,
  'flare-echo': 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Pulse and Loop/Fade loop age; Rise and Rise/Fall are long age-led sweeps.
const GROWTH_TONAL_STYLE_WEIGHTS = {
  pulse: 3, 'loop-fade': 3, rise: 1, 'rise-fall': 1,
  contrast: 0, flare: 0, fade: 0, echo: 0, 'flare-echo': 0,
} as const satisfies Weights<TonalGradientStyleId>;

// Static developer tuning. Weights are relative; chances are in [0, 1].
// Keep instrument entries independent, including initially identical values.
export const RANDOMIZER_CONFIG = {
  '2d': {
    visual: {
      compositionWeights: {
        random: {
          'base-only': 5,
          age: 15,
          refractory: 8,
          trails: 10,
          'age-refractory': 15,
          'age-trails': 17,
          'refractory-trails': 10,
          'all-layers': 20,
        },
        maze: GROWTH_COMPOSITION_WEIGHTS,
        bloom: GROWTH_COMPOSITION_WEIGHTS,
      },
      familyStrategyWeights: {
        random: {
          cycle: 0.14,
          'rise-fall': 0.16,
          'flare-echo': 0.13,
          'loop-fade': 0.13,
          'burn-in': 0.1,
          divergence: 0.12,
          polarity: 0.1,
          heatmap: 0.07,
          plasma: 0.05,
        },
        maze: GROWTH_FAMILY_STRATEGY_WEIGHTS,
        bloom: GROWTH_FAMILY_STRATEGY_WEIGHTS,
      },
      ageArchetypeWeights: { pulse: 0.35, flow: 0.25, rise: 0.2, flare: 0.2 },
      refractoryArchetypeWeights: { flow: 0.42, fade: 0.33, stain: 0.25 },
      trailsArchetypeWeights: { fade: 0.5, echo: 0.25, stain: 0.25 },
      afterRefractoryChance: { random: 0.65, maze: 0.65, bloom: 0.65 },
      tonal: {
        styleWeights: {
          random: {
            contrast: 1, rise: 1, pulse: 1, flare: 1, fade: 1, echo: 1,
            'rise-fall': 1, 'flare-echo': 1, 'loop-fade': 1,
          },
          maze: GROWTH_TONAL_STYLE_WEIGHTS,
          bloom: GROWTH_TONAL_STYLE_WEIGHTS,
        },
        refractoryChance: 0.45,
      },
      phaseLengthScale: { referenceGridSize: 500, finerChance: 0.2 },
    },
    rule: {
      // With Prefer curated rules off, global and section rolls pick a
      // source per focus; Random is also the Any shuffle mix. Keep Procedural
      // above zero: every neighbourhood can supply it.
      sourceWeights: {
        random: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        // The maze profile grows mazes about as reliably as the presets, so
        // it gets an equal share; Variations are untested and kept small.
        maze: { curated: 0.45, variation: 0.1, procedural: 0.45 },
        bloom: { curated: 0.45, variation: 0.25, procedural: 0.3 },
      },
      neighborhoodWeights: {
        random: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
        // Moore 24 maze rules dissolve or turn to speckle instead of corridors.
        maze: { 'von-neumann4': 1, moore8: 2, 'von-neumann12': 1, moore24: 0 },
        bloom: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
      },
      stateFamilyWeights: { binary: 0.6, generations: 0.4 },
      stateCountBandWeights: { short: 0.68, medium: 0.24, long: 0.08 },
      proceduralProfileWeights: {
        random: {
          balanced: 0.25, maze: 0.18, bloom: 0.15, 'sparse-geometry': 0.15,
          domain: 0.12, phoenix: 0.1, parity: 0.05,
        },
        maze: {
          balanced: 0, maze: 1, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0,
        },
        bloom: {
          balanced: 0, maze: 0, bloom: 1, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0,
        },
      },
    },
    region: {
      centeredLayoutChance: 2 / 3,
      equalAreaChance: 0.65,
      equalAspectChance: { random: 0.75, maze: 0.9, bloom: 0.9 },
      layoutWeights: {
        random: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          spokes: 1,
          'clustered-noise': 1,
          marble: 1,
          cracks: 1,
        },
        maze: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          spokes: 1,
          'clustered-noise': 0,
          marble: 0,
          cracks: 0,
        },
        // Radial layouts let a bloom cross concentric rule boundaries.
        bloom: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 2,
          spokes: 2,
          'clustered-noise': 1,
          marble: 1,
          cracks: 1,
        },
      },
    },
    seed: {
      // Every eligible preset gets its pattern's weight, preserving catalog-size bias.
      presetWeightByPattern: { noise: 1, lines: 1, lattice: 1, shape: 1, spokes: 1 },
      ageStampWeights: {
        none: 0.5, random: 0.1, horizontal: 0.1, vertical: 0.1, diagonal: 0.1, radial: 0.1,
      },
      mutationChance: 0.5,
      region: {
        fullSizeChance: 0.5,
        largestSquareChanceWithinFullSize: 0.25,
        squareChanceWithinBounded: 0.75,
        offsetChanceWithinBounded: 0.25,
      },
      bloom: {
        regionSideRange: [0.03, 0.12],
        minimumRegionSide: 4,
        pointSeedChance: 0.4,
      },
    },
  },
  '3d': {
    visual: {
      compositionWeights: {
        random: {
          'base-only': 5,
          age: 15,
          refractory: 8,
          trails: 10,
          'age-refractory': 15,
          'age-trails': 17,
          'refractory-trails': 10,
          'all-layers': 20,
        },
        structured: {
          'base-only': 0,
          age: 30,
          refractory: 0,
          trails: 0,
          'age-refractory': 25,
          'age-trails': 20,
          'refractory-trails': 0,
          'all-layers': 25,
        },
      },
      familyStrategyWeights: {
        random: {
          cycle: 0.14,
          'rise-fall': 0.16,
          'flare-echo': 0.13,
          'loop-fade': 0.13,
          'burn-in': 0.1,
          divergence: 0.12,
          polarity: 0.1,
          heatmap: 0.07,
          plasma: 0.05,
        },
        structured: {
          cycle: 0.14,
          'rise-fall': 0.16,
          'flare-echo': 0.13,
          'loop-fade': 0.13,
          'burn-in': 0.1,
          divergence: 0.12,
          polarity: 0.1,
          heatmap: 0.07,
          plasma: 0.05,
        },
      },
      ageArchetypeWeights: { pulse: 0.35, flow: 0.25, rise: 0.2, flare: 0.2 },
      refractoryArchetypeWeights: { flow: 0.42, fade: 0.33, stain: 0.25 },
      trailsArchetypeWeights: { fade: 0.5, echo: 0.25, stain: 0.25 },
      afterRefractoryChance: { random: 0.65, structured: 1 },
    },
    rule: {
      sourceWeights: {
        random: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        structured: { curated: 0.55, variation: 0.3, procedural: 0.15 },
      },
      neighborhoodWeights: {
        random: { 'von-neumann-6': 1, 'moore-26': 1 },
        structured: { 'von-neumann-6': 1, 'moore-26': 1 },
      },
      stateFamilyWeights: { binary: 0.6, generations: 0.4 },
      stateCountBandWeights: { short: 0.68, medium: 0.24, long: 0.08 },
      proceduralProfileWeights: {
        random: {
          balanced: 1, maze: 1, bloom: 1, 'sparse-geometry': 1,
          domain: 1, phoenix: 1, parity: 1, crystal: 1, filament: 1, cloud: 1,
        },
        structured: {
          balanced: 1, maze: 0, bloom: 0, 'sparse-geometry': 1,
          domain: 0, phoenix: 0, parity: 0, crystal: 1, filament: 1, cloud: 0,
        },
      },
      variationProfileWeights: {
        balanced: 1, maze: 1, bloom: 1, 'sparse-geometry': 1,
        domain: 1, phoenix: 1, parity: 1, crystal: 1, filament: 1, cloud: 1,
      },
    },
    seed: {
      presetWeightByPattern: { noise: 1, 'plane-bands': 1, lattice: 1, shape: 1 },
      ageStampWeights: {
        none: 0.5, random: 0.1, horizontal: 0.1, vertical: 0.1, diagonal: 0.1, radial: 0.1,
      },
      mutationChance: 0.5,
      region: {
        fullSizeChance: 0.5,
        sharedScaleChanceWithinBounded: 0.65,
        offsetChanceWithinBounded: 0.25,
      },
    },
  },
} as const satisfies RandomizerConfig;
