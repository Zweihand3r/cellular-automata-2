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
  InstrumentRuleRollRole,
  RandomizerFocusGroup,
  RegionPairingId,
  VolumeRandomizerFocus,
} from '../state/randomizer/randomizerStrategyTypes';
import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import type { Weights } from '../utilities/randomUtils';
import type { RefractoryLayerStyleId } from '../visual/refractoryLayerRandomizer';
import {
  type MandalaShape,
  MANDALA_CARRIER_PRESET_IDS,
  MANDALA_CENTRE_PRESET_IDS,
  MANDALA_PARTNER_PRESET_IDS,
  MANDALA_RULE_PAIRS,
  type RulePairShapes,
} from './mandalaRulePairs';
import type { SeedAgeStampMode } from './seedOptions';
import type { VisualCompositionId } from './visualCompositions';
import type { VisualPresetId } from './visualFamilyPresets';
import type { LayerGradientStyleId, VisualFamilyStrategyId } from './visualPresets';
import type {
  VolumeProceduralRuleProfileId,
  VolumeRuleResearchProfileId,
} from './volumeRulePresets';

export type RandomizerInstrumentId = RuleInstrumentId;
type ByFocus<Focus extends string, T> = Readonly<Record<Focus, T>>;

// Geometric's centred seeds: a tiny shape, one outline, nested rectangles, a
// mesh in a centred box or across the grid, or lines (bars across the grid
// or in a centred box, one line, or a centre cross).
export type GeometricSeedKind =
  | 'tiny'
  | 'outline'
  | 'nested'
  | 'boxMesh'
  | 'gridMesh'
  | 'lines';
export type GeometricOutlineShape = 'rectangle' | 'diamond';
// Structured's varied seeds, beside its presets.
export type StructuredSeedKind =
  | 'outline'
  | 'nested'
  | 'nestedDiamond'
  | 'bars'
  | 'mesh'
  | 'checker';
export type IslandsShapeKind = 'rings' | 'nested' | 'checker' | 'warpedRings';
export type CoronaSeedKind = 'any' | 'centred' | 'circle';
export type FocusPresetShare = {
  chance: number;
  presetIds: readonly string[];
};
export type FocusRuleBlend = {
  focus: InstrumentRuleRollRole;
  chance: number;
  excludedPresetIds: readonly string[];
};
// A rule's noise seed (Worms, Microbes): density, scale in cells (fine noise
// when omitted), and the share of rolls that seed a centred box of half the
// grid's area instead of the full grid.
export type RuleNoiseSeed = {
  densityRange: readonly [min: number, max: number];
  scaleRange?: readonly [min: number, max: number];
  halfAreaChance?: number;
};
// A soft-bodied microbe preset's seed under Organic: on `clusterChance` of
// rolls one of Organic's clustered-noise presets, otherwise one specimen
// (noise in a small centred box) at this density.
export type OrganicMicrobeSeed = {
  clusterChance: number;
  clusterPresetIds: readonly string[];
  specimenDensityRange: readonly [min: number, max: number];
};
export type GeometricRuleSeeds = {
  kindWeights: Weights<GeometricSeedKind>;
  outlineShapes?: readonly GeometricOutlineShape[];
};

type VisualRollConfig<Focus extends string> = {
  compositionWeights: ByFocus<Focus, Weights<VisualCompositionId>>;
  // Global and section rolls pick the recipe from their focus's weights.
  familyStrategyWeights: ByFocus<Focus, Weights<VisualFamilyStrategyId>>;
  // Recipe shuffles (the Recipe selector's Any) and focus-free picks.
  recipeShuffleWeights: Weights<VisualFamilyStrategyId>;
  // Chance a global or Visual section roll applies a visual preset instead of
  // generating a look; presets never roll while colors are locked.
  presetChance: ByFocus<Focus, number>;
  // Presets roll by their recipe's weight in the focus, shared among the
  // recipe's presets, times these boosts for presets that suit the focus.
  presetBoosts: ByFocus<Focus, Partial<Record<VisualPresetId, number>>>;
  ageArchetypeWeights: Weights<LayerGradientStyleId>;
  refractoryArchetypeWeights: Weights<RefractoryLayerStyleId>;
  trailsArchetypeWeights: Weights<LayerGradientStyleId>;
  afterRefractoryChance: ByFocus<Focus, number>;
};

type RuleRollConfig<
  Neighborhood extends string,
  Profile extends string,
  Focus extends string,
> = {
  sourceWeights: ByFocus<Focus, Weights<RuleRandomizerSource>>;
  // Free neighbourhood rolls draw from these. In 2D the nonzero entries are
  // the focus's supported neighbourhoods: a roll that keeps another one uses
  // Random (state/randomizer/focusSupport.ts). Volume uses a kept one as is.
  neighborhoodWeights: ByFocus<Focus, Weights<Neighborhood>>;
  // Procedural rolls only; curated picks keep their preset's states, and
  // focus-free picks (shuffles) use Random's.
  stateFamilyWeights: ByFocus<Focus, Weights<RuleStateFamily>>;
  stateCountBandWeights: ByFocus<Focus, Weights<RuleStateCountBandId>>;
  proceduralProfileWeights: ByFocus<Focus, Weights<Profile>>;
};

type SeedRollConfig<Pattern extends string> = {
  presetWeightByPattern: Weights<Pattern>;
  ageStampWeights: Weights<SeedAgeStampMode>;
  ageStampRamp: AgeStampRampRollConfig;
  mutationChance: number;
};

// How a rolled age stamp's ramp is shaped, by whether Age loops. Repeat bands
// pick a band by weight, then a whole number of repeats within it; a partial
// Range picks a whole percentage within its span.
export type AgeStampRampRoll = {
  reverseChance: number;
  repeatBands: readonly {
    repeats: readonly [min: number, max: number];
    weight: number;
  }[];
  partialRangeChance: number;
  partialRange: readonly [min: number, max: number];
};

export type AgeStampRampRollConfig = {
  looped: AgeStampRampRoll;
  unlooped: AgeStampRampRoll;
};

// A focus's own age stamp mix, and the modes whose ramp never repeats there
// (a single sweep instead of stripes).
export type FocusAgeStampConfig = {
  weights: Weights<SeedAgeStampMode>;
  unrepeatedModes: readonly SeedAgeStampMode[];
};

// How a pairing ties Region B's look to Region A's: Corona's surface (Base in
// the Age gradient's held end colour, or Age on a closed loop), Rivers',
// which follows the outside rule (bare ground, banks, or overgrowth), or
// matched layers (Coast, Mirror, and Mandala, which may complement them).
export type RegionPairingLook = 'surface' | 'rivers' | 'matched';
export type RegionBContrastConfig = {
  chance: number;
  compositions: Partial<Record<
    VisualCompositionId,
    Partial<Record<VisualCompositionId, number>>
  >>;
};
export type RegionPairingConfig = {
  insideRole: InstrumentRuleRollRole;
  // 'opposite': Region B runs Region A's opposite rule (ruleOpposite.ts).
  outsideRole: InstrumentRuleRollRole | 'opposite';
  look: RegionPairingLook;
  compositionWeights: Weights<VisualCompositionId>;
  familyStrategyWeights: Weights<VisualFamilyStrategyId>;
  // Visual presets for the pairing; omitted uses the Regions focus's.
  presetChance?: number;
  presetBoosts?: Partial<Record<VisualPresetId, number>>;
  // Ordered rule pairs by Region A preset: Region B rolls only a listed
  // partner, and the layout only a shape the pair crossed (a Region A preset
  // not listed leaves both free).
  rulePairs?: RulePairShapes;
  // Matched looks only: on this share of rolls Region B takes a layer mix
  // that complements Region A's instead of matching it, weighted by Region
  // A's recipe (a recipe not listed always matches).
  regionBContrast?: RegionBContrastConfig;
};
type RegionPairingRollConfig = {
  // Global Regions rolls pick a pairing by these.
  weights: Weights<RegionPairingId>;
  pairings: Record<RegionPairingId, RegionPairingConfig>;
  // Coast: solid land against the sea, on islands or a coastline.
  coast: {
    // Share of rolls on clustered-noise islands; the rest take a wave
    // coastline. Fractions as in the region controls.
    islandChance: number;
    islandDensityRange: readonly [min: number, max: number];
    islandScaleRange: readonly [min: number, max: number];
    islandDetailRange: readonly [min: number, max: number];
    // Wave coastline shapes, picked by weight: each sets its own amplitude
    // and wavelength ranges.
    coastWaveShapes: Readonly<Record<'sharp' | 'long' | 'gentle', {
      weight: number;
      amplitudeRange: readonly [min: number, max: number];
      wavelengthRange: readonly [min: number, max: number];
    }>>;
    coastPositionRange: readonly [min: number, max: number];
    coastUnevennessRange: readonly [min: number, max: number];
    // Noise across the grid: the land fills in solid and the sea settles
    // into its own pattern.
    seedDensity: number;
  };
  // Mirror: a binary rule against its opposite across a line or a wave.
  mirror: {
    // Share of rolls on a straight line; the rest take a wave.
    lineChance: number;
    positionRange: readonly [min: number, max: number];
    waveAmplitudeRange: readonly [min: number, max: number];
    wavelengthRange: readonly [min: number, max: number];
    waveUnevennessRange: readonly [min: number, max: number];
    // Noise across the grid, Region B included: its opposite rule sorts the
    // shared seed out by itself.
    seedDensity: number;
  };
  // Mandala: centred, half-and-half rings or horizontal or vertical bands;
  // the period is a share of the shorter grid side.
  mandala: {
    spacingRange: readonly [min: number, max: number];
    shapeWeights: Weights<MandalaShape>;
  };
  // Rivers: a river grown through cracks from one spring.
  rivers: {
    crackScaleRange: readonly [min: number, max: number];
    crackThicknessRange: readonly [min: number, max: number];
    crackIrregularityRange: readonly [min: number, max: number];
    // The spring: a noise box this many cells across, of this density,
    // centred on the crack cell nearest a target point rolled in this range
    // of the grid, at least `springDepth` of the crack's thickness inside it.
    springSizeRange: readonly [min: number, max: number];
    springDensity: number;
    springTargetRange: readonly [min: number, max: number];
    springDepth: number;
    // Recipes lava rolls with (Age starts bright and fades), and the
    // outside rules that overgrow the land.
    lavaRecipes: readonly VisualFamilyStrategyId[];
    // Lava presets: on this share of Rivers rolls that can grow lava (Region
    // A's rule free, or already lava) one of these presets applies, evenly,
    // and a free Region A then always grows lava.
    lavaPresetChance: number;
    lavaPresetIds: readonly VisualPresetId[];
    overgrowthRuleIds: readonly string[];
  };
};

type RegionRollConfig = {
  centeredLayoutChance: ByFocus<InstrumentRandomizerFocus, number>;
  ownCompositionChance: ByFocus<InstrumentRandomizerFocus, number>;
  // Ellipse, rectangle, and diamond rolls: the chance of an equal-sided shape
  // in cells (a circle, square, or rhombus) and its side as a fraction of the
  // shorter grid side. Other rolls draw width and height apart.
  equalAreaChance: ByFocus<InstrumentRandomizerFocus, number>;
  equalAreaSideRange: ByFocus<
    InstrumentRandomizerFocus,
    readonly [min: number, max: number]
  >;
  equalAspectChance: ByFocus<InstrumentRandomizerFocus, number>;
  layoutWeights: ByFocus<InstrumentRandomizerFocus, Weights<RuleSplitLayout>>;
  layoutRanges: Partial<Record<InstrumentRandomizerFocus, RegionLayoutRanges>>;
};

// A focus's narrower general-roll ranges; a field left out keeps the
// general range.
export type RegionLayoutRanges = {
  // Band and Bands angles: one of these instead of any 0–180°.
  axisAngles?: readonly number[];
  // Spokes: an even count, no twist, and whole half-wedge rotations, so the
  // wedges mirror across both axes.
  mirroredSpokes?: boolean;
};

type RandomizerConfig = {
  '2d': {
    // Any's shares for Random alone, the Forms, and the Patterns: each
    // entry's weight is split evenly over its focuses, before focuses that do
    // not suit a kept neighbourhood drop out.
    anyFocusGroupWeights: Weights<'random' | RandomizerFocusGroup>;
    // While regions are switched on, each focus's Any share is multiplied
    // by its entry here (1 when absent).
    anyFocusScalesWithRegions: Partial<Record<InstrumentRandomizerFocus, number>>;
    visual: VisualRollConfig<InstrumentRandomizerFocus> & {
      tonal: {
        // Lineage-colour rolls use the tonal version of a recipe, picked from
        // the focus's recipe weights (Tonal shuffles: the even shuffle
        // weights), or Contrast with this chance.
        contrastChance: number;
        refractoryChance: number;
      };
      phaseLengthScale: {
        // Grid size, as √(columns × rows), whose rolled age and trail
        // lengths are used as written; larger grids scale them up.
        referenceGridSize: number;
        // Chance a roll uses a smaller scale than the grid's, for finer detail.
        finerChance: number;
      };
      // Geometric rolls whose rule (Region A's preset) strobes take these
      // compositions and short, non-looping trails.
      geometricStrobing: {
        ruleIds: readonly string[];
        compositionWeights: Weights<VisualCompositionId>;
      };
      // Recipes whose Age starts on a colour, not the background: the only
      // ones a boiling Corona sun (`rule` role `corona-boiling`) rolls with.
      coronaBoilingRecipes: readonly VisualFamilyStrategyId[];
      // Contrast ratio against the background an Age gradient's first stop
      // needs before a Rule roll may boil the sun under the current look.
      coronaBoilingStartContrast: number;
    };
    rule: RuleRollConfig<
      StandardRuleNeighborhoodId,
      NativeRuleProfileId,
      InstrumentRuleRollRole
    > & {
      // Curated and Variation anchors roll by their preset weight times
      // these boosts in the focus.
      curatedPresetBoosts: Partial<
        Record<InstrumentRuleRollRole, Readonly<Record<string, number>>>
      >;
      // Presets a role may anchor on besides those carrying its traits.
      curatedPresetIds: Partial<Record<InstrumentRuleRollRole, readonly string[]>>;
      // Curated picks choose binary or Generations first (evenly unless
      // listed here), then a preset within the family.
      curatedStateFamilyWeights: Partial<
        Record<InstrumentRuleRollRole, Weights<RuleStateFamily>>
      >;
      // On a share of the focus's rule rolls, take another focus's or role's
      // rule roll without the listed presets, when the neighbourhood is free
      // or one that focus supports.
      focusRuleBlends: Partial<Record<InstrumentRuleRollRole, FocusRuleBlend>>;
      // On a share of the focus's rule rolls, pick one of these presets
      // outright, when the neighbourhood is free or already the preset's.
      focusPresetShares: Partial<Record<InstrumentRuleRollRole, FocusPresetShare>>;
      // Fewest states a procedural Generations roll may take (default 3).
      minimumStateCount: Partial<Record<InstrumentRuleRollRole, number>>;
    };
    region: RegionRollConfig;
    regionPairing: RegionPairingRollConfig;
    // Specimens: hand-picked catalogue patterns (constants/specimens.ts), each
    // run on its own rule and staged by how it moves.
    specimens: {
      // A trailing-edge specimen's gap from the grid edges behind it, as a
      // share of the shorter grid side, and at least this many cells, so
      // parts that swing beyond its first phase stay clear of the edge.
      edgeMarginRange: readonly [min: number, max: number];
      minimumEdgeMargin: number;
      ageStampWeights: Weights<SeedAgeStampMode>;
    };
    seed: SeedRollConfig<SeedPatternId> & {
      region: {
        fullSizeChance: number;
        largestSquareChanceWithinFullSize: number;
        squareChanceWithinBounded: number;
        offsetChanceWithinBounded: number;
      };
      bloom: {
        // The seed box's short side as a fraction of the shorter grid side,
        // and its long side as a multiple of the short one (wide or tall).
        regionSideRange: readonly [min: number, max: number];
        regionAspectRange: readonly [min: number, max: number];
        minimumRegionSide: number;
        // Used only when every active rule can birth from one neighbour.
        pointSeedChance: number;
      };
      regions: {
        // Corona's seeds: any preset, Bloom's small centred seed, or a
        // circle the size of Region A's (needs regions on and an ellipse
        // layout; otherwise any preset).
        seedKindWeights: Weights<CoronaSeedKind>;
        // Presets the any-preset pool leaves out, and single outlines it
        // leaves out when their box encloses the sun.
        skippedPresetIds: readonly string[];
        outlinePresetIds: readonly string[];
        // A Region B rule surviving at all these counts keeps solid blocks,
        // so seeds stay inside the sun (centred or circle) under it.
        solidBlockSurvival: readonly number[];
        // Noise presets that seed a boiling sun's whole box, and the looser
        // ones used under a Region B rule that keeps solid blocks.
        boilingSeedPresetIds: readonly string[];
        boilingSolidBlockSeedPresetIds: readonly string[];
        // Ages the solid circle seed carries.
        circleAgeStampWeights: Weights<SeedAgeStampMode>;
      };
      organic: {
        // Region A presets from Microbes that Organic shares, with their own
        // seeds; the specimen box's short side as a share of the shorter
        // grid side (its long side up to 1.3 times it).
        microbeSeeds: Readonly<Record<string, OrganicMicrobeSeed>>;
        specimenSideRange: readonly [min: number, max: number];
        // Share of other rolls that take a warped shape or contours instead
        // of clustered noise.
        shapedSeedChance: number;
        ageStamp: FocusAgeStampConfig;
      };
      kaleidoscope: {
        // Ages a kaleidoscope's seed may carry; others break its symmetry.
        ageStampWeights: Weights<SeedAgeStampMode>;
        // Share of rolls that seed a centred box instead of the full grid,
        // and the box's scale against the grid on both axes.
        boxSeedChance: number;
        boxScaleRange: readonly [min: number, max: number];
      };
      structured: {
        // Share of rolls that take a varied seed instead of a preset.
        variedSeedChance: number;
        variedKindWeights: Weights<StructuredSeedKind>;
        // In cells, so bands keep their scale against the neighbourhood.
        outlineThicknessRange: readonly [min: number, max: number];
        nestedThicknessRange: readonly [min: number, max: number];
        nestedGapRange: readonly [min: number, max: number];
        barThicknessRange: readonly [min: number, max: number];
        barSpacingRange: readonly [min: number, max: number];
        meshThicknessRange: readonly [min: number, max: number];
        meshSpacingRange: readonly [min: number, max: number];
        checkerSizeRange: readonly [min: number, max: number];
      };
      islands: {
        ageStamp: FocusAgeStampConfig;
        // Region A presets that grow small islands from sparse noise.
        smallIslandRuleIds: readonly string[];
        smallDensityRange: readonly [min: number, max: number];
        smallScaleRange: readonly [min: number, max: number];
        // Domain rules' noise: on `sparseIslandChance` of rolls an
        // archipelago band (land share and scale in cells), otherwise
        // continents (land share, the smallest scale in cells, and the
        // largest as a share of the shorter grid side).
        sparseIslandChance: number;
        sparseDensityRange: readonly [min: number, max: number];
        sparseScaleRange: readonly [min: number, max: number];
        largeDensityRange: readonly [min: number, max: number];
        largeScaleMin: number;
        largeScaleShareMax: number;
        // Share of large-island rolls that take a shape with bands as wide as
        // their gaps (rings, nested rectangles, or a checkerboard), and the
        // shapes each preset takes where it differs.
        shapeChance: number;
        shapeKinds: readonly IslandsShapeKind[];
        ruleShapeKinds: Readonly<Record<string, readonly IslandsShapeKind[]>>;
        bandSizeRange: readonly [min: number, max: number];
        checkerSizeRange: readonly [min: number, max: number];
        // Warped rings: their band size and the Warp Amount and Size (percent
        // of the shorter side).
        warpedRingBandSizeRange: readonly [min: number, max: number];
        warpedRingAmount: number;
        warpedRingSize: number;
        // Share of domain-rule noise rolls that take contour land instead:
        // Terraces or wide Contour Bands, half each, the bands' scale as a
        // share of the shorter side.
        contourChance: number;
        contourBandLevels: number;
        contourBandWidth: number;
        contourBandScaleShare: number;
      };
      worms: {
        // Noise by Region A preset; procedural rules surviving at 7
        // (crawlers) and the rest (long worms) by kind.
        ruleSeeds: Readonly<Record<string, RuleNoiseSeed>>;
        crawlerSeed: RuleNoiseSeed;
        longSeed: RuleNoiseSeed;
      };
      microbes: {
        // Noise by Region A preset, and for procedural rules.
        ruleSeeds: Readonly<Record<string, RuleNoiseSeed>>;
        proceduralSeed: RuleNoiseSeed;
      };
      geometric: {
        // Used only when every active rule can birth from one neighbour.
        pointSeedChance: number;
        // Shape seed sides before matching each grid side's parity, on odd
        // grids and on grids with an even side.
        shapeSides: readonly number[];
        evenGridShapeSides: readonly number[];
        ageStampWeights: Weights<SeedAgeStampMode>;
        seedKindWeights: Weights<GeometricSeedKind>;
        // Presets with their own mix of seed kinds, and of outline shapes
        // (otherwise rectangles and diamonds, or diamonds alone for rules
        // without birth at 3).
        ruleSeeds: Readonly<Record<string, GeometricRuleSeeds>>;
        // Outline box as a share of each grid side (or of the shorter side
        // for a square outline).
        outlineScaleRange: readonly [min: number, max: number];
        outlineSquareChance: number;
        // Nested rectangle gap and line spacing as shares of the shorter
        // grid side: bars and meshes across the grid, and inside a centred
        // box, which is a share of each grid side.
        nestedGapRange: readonly [min: number, max: number];
        barSpacingRange: readonly [min: number, max: number];
        gridMeshSpacingRange: readonly [min: number, max: number];
        boxSpacingRange: readonly [min: number, max: number];
        boxScaleRange: readonly [min: number, max: number];
      };
      maze: {
        // Share of Maze rolls that grow the maze from a small box (Bloom's
        // box size and growth seeds) instead of Maze's usual seeds.
        smallSeedChance: number;
        // Share of small boxes on the grid centre; the rest sit off-centre.
        smallSeedCentredChance: number;
        // How far from the centre an off-centre box may sit, as a share of
        // the free space on each axis (0 centred, 1 up to the grid edge).
        smallSeedOffsetRange: number;
      };
    };
  };
  '3d': {
    // As in 2D.
    anyFocusGroupWeights: Weights<'random' | RandomizerFocusGroup>;
    visual: VisualRollConfig<VolumeRandomizerFocus>;
    rule: RuleRollConfig<
      VolumeNeighborhoodId,
      VolumeProceduralRuleProfileId,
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
      kaleidoscope: {
        // Ages a kaleidoscope's seed may carry; others break its symmetry.
        ageStampWeights: Weights<SeedAgeStampMode>;
      };
      organic: {
        ageStamp: FocusAgeStampConfig;
      };
      crystal: {
        ageStampWeights: Weights<SeedAgeStampMode>;
      };
      bursts: {
        variantWeights: Weights<VolumeBurstsSeedVariant>;
      };
      fractals: {
        variantWeights: Weights<VolumeFractalsSeedVariant>;
        ageStampWeights: Weights<SeedAgeStampMode>;
      };
    };
  };
};

// Bursts seed families: fine noise, clustered noise (Moore 26 only), and
// mirror-symmetric shapes on the full volume.
export type VolumeBurstsSeedVariant = 'noise' | 'clusters' | 'symmetric';

// Fractals seed families, all small and centred: a single cell (or 2³ on
// even sizes), a small shape, or a small noise blob.
export type VolumeFractalsSeedVariant = 'point' | 'shape' | 'blob';

// Every age stamp mode, None included, is equally likely by default.
const EVEN_AGE_STAMP_WEIGHTS = {
  none: 1, random: 1, 'smooth-noise': 1, horizontal: 1, vertical: 1, diagonal: 1,
  radial: 1, angular: 1, pattern: 1,
} as const;

// Organic and Islands keep to soft stamps. Under a looped Age a stamp stays
// on cells that hold still (Islands' land, settled blobs) for good. Smooth
// noise gives drifting patches, and bands with Repeats; per-cell Noise
// shimmers, so it is rarer. Straight ramps sweep one gradient across the
// screen and never repeat, since stripes read as man-made. Organic also
// takes Radial, whose rings suit its centred specimens and shaped seeds as
// growth rings or ripples; Islands leaves it out, since rings from the
// screen centre cut across unrelated islands. Angular and Follow mode are
// left out.
const ORGANIC_AGE_STAMP: FocusAgeStampConfig = {
  weights: {
    none: 1, 'smooth-noise': 2, random: 0.75, radial: 0.75,
    horizontal: 0.5, vertical: 0.5, diagonal: 0.5, angular: 0, pattern: 0,
  },
  unrepeatedModes: ['horizontal', 'vertical', 'diagonal'],
};

const ISLANDS_AGE_STAMP: FocusAgeStampConfig = {
  weights: {
    none: 1, 'smooth-noise': 2, random: 0.5, radial: 0,
    horizontal: 0.5, vertical: 0.5, diagonal: 0.5, angular: 0, pattern: 0,
  },
  unrepeatedModes: ['horizontal', 'vertical', 'diagonal'],
};

// Under a looped Age, repeats become travelling ripples, stripes, and
// wedges, and a full Range keeps the wrap between repeats seamless. Under an
// unlooped Age, repeats give hard-edged bands, so they are rarer, and a
// partial Range keeps stamped cells younger so the gradient shows for longer
// before cells reach the end colour. Random takes only Range.
const AGE_STAMP_RAMP_ROLL: AgeStampRampRollConfig = {
  looped: {
    reverseChance: 0.5,
    repeatBands: [
      { repeats: [1, 1], weight: 0.35 },
      { repeats: [2, 3], weight: 0.4 },
      { repeats: [4, 6], weight: 0.25 },
    ],
    partialRangeChance: 0,
    partialRange: [30, 70],
  },
  unlooped: {
    reverseChance: 0.5,
    repeatBands: [
      { repeats: [1, 1], weight: 0.75 },
      { repeats: [2, 3], weight: 0.25 },
    ],
    partialRangeChance: 0.3,
    partialRange: [30, 70],
  },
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

// Maze corridors grow, then hold still: looping age (Cycle, Loop/Fade,
// Plasma's Swim-loop) repeats rings along them, and Scan and Contour, which
// need a pattern that holds, run their streaks and lines through it. About
// half the rolls loop age; Flare/Echo would only light the growing edge.
const MAZE_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.2,
  'rise-fall': 0.04,
  'flare-echo': 0,
  'loop-fade': 0.18,
  'burn-in': 0.06,
  divergence: 0.03,
  polarity: 0.02,
  heatmap: 0.02,
  plasma: 0.08,
  scan: 0.12,
  contour: 0.12,
  wake: 0.05,
  afterimage: 0,
  terrace: 0.03,
  tide: 0.05,
  ember: 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Bloom grows blobs with visible fronts, so Wake's halo leads among the
// newer recipes and Tide keeps grown blobs moving; Scan and Contour suit the
// blobs once they hold. Looping age (Cycle, Loop/Fade) still leads overall.
const BLOOM_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.18,
  'rise-fall': 0.05,
  'flare-echo': 0,
  'loop-fade': 0.16,
  'burn-in': 0.06,
  divergence: 0.05,
  polarity: 0.02,
  heatmap: 0.02,
  plasma: 0.08,
  scan: 0.07,
  contour: 0.06,
  wake: 0.12,
  afterimage: 0,
  terrace: 0.02,
  tide: 0.08,
  ember: 0.03,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Circuit's lasting bars are live cells over a refractory wave board, so age
// and refractory carry the picture; trails would crowd the board.
const CIRCUIT_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 25,
  refractory: 15,
  trails: 0,
  'age-refractory': 50,
  'age-trails': 0,
  'refractory-trails': 0,
  'all-layers': 10,
} as const satisfies Weights<VisualCompositionId>;

// Mostly long unlooped age, so finished bars settle into steady colours;
// Terrace steps and Contour lines suit the lasting bars, and Scan sweeps
// them. About one roll in four loops age.
const CIRCUIT_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.05,
  'rise-fall': 0.18,
  'flare-echo': 0,
  'loop-fade': 0.04,
  'burn-in': 0.12,
  divergence: 0.12,
  polarity: 0.1,
  heatmap: 0.1,
  plasma: 0.03,
  scan: 0.06,
  contour: 0.08,
  wake: 0,
  afterimage: 0,
  terrace: 0.12,
  tide: 0,
  ember: 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Traces boards are tracks left by moving shapes, so trails carry the picture.
const TRACES_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 0,
  refractory: 0,
  trails: 30,
  'age-refractory': 0,
  'age-trails': 25,
  'refractory-trails': 25,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;

// Long unlooped trails keep old tracks visible; Ember burns tracks out to ash
// and Afterimage leaves a ghost behind moving shapes. A few styles loop
// trails so tracks sometimes cycle colour (Cycle, Flare/Echo, Plasma).
const TRACES_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.05,
  'rise-fall': 0.13,
  'flare-echo': 0.03,
  'loop-fade': 0.1,
  'burn-in': 0.16,
  divergence: 0.13,
  polarity: 0.05,
  heatmap: 0.06,
  plasma: 0.03,
  scan: 0,
  contour: 0,
  wake: 0,
  afterimage: 0.12,
  terrace: 0,
  tide: 0,
  ember: 0.14,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Worms' bodies are the picture: a live head and a refractory tail, so every
// composition shows Refractory, mostly with Age. Trails never show: tracks
// turned Star Wars into Traces and made every worm board chaotic (app
// review), and Sticks and Incredible Machines need the refractory tail.
const WORMS_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 0,
  refractory: 25,
  trails: 0,
  'age-refractory': 75,
  'age-trails': 0,
  'refractory-trails': 0,
  'all-layers': 0,
} as const satisfies Weights<VisualCompositionId>;

// Head-to-tail contrast leads (Polarity, Heatmap, Ember, Flare/Echo,
// Divergence). Burn-in and Afterimage rest on trails, which Worms never
// shows, and Scan and Contour on still cells, so all four are off.
const WORMS_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.05,
  'rise-fall': 0.08,
  'flare-echo': 0.12,
  'loop-fade': 0.05,
  'burn-in': 0,
  divergence: 0.12,
  polarity: 0.16,
  heatmap: 0.14,
  plasma: 0.05,
  scan: 0,
  contour: 0,
  wake: 0.06,
  afterimage: 0,
  terrace: 0.02,
  tide: 0.03,
  ember: 0.12,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Microbes are bodies with busy insides: Age leads, with Refractory where the
// rule has it (Lava, Generations rolls); trails would smear the bodies
// into tracks, so they never show.
const MICROBES_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 55,
  refractory: 10,
  trails: 0,
  'age-refractory': 35,
  'age-trails': 0,
  'refractory-trails': 0,
  'all-layers': 0,
} as const satisfies Weights<VisualCompositionId>;

// Smooth, looping styles first, as for Organic (Plasma, Loop/Fade, Tide,
// Cycle), with Wake's ring behind a colony's growing edge. Burn-in and
// Afterimage rest on trails, and Scan and Contour on still cells.
const MICROBES_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.15,
  'rise-fall': 0.07,
  'flare-echo': 0.06,
  'loop-fade': 0.16,
  'burn-in': 0,
  divergence: 0.05,
  polarity: 0.03,
  heatmap: 0.03,
  plasma: 0.16,
  scan: 0,
  contour: 0,
  wake: 0.08,
  afterimage: 0,
  terrace: 0,
  tide: 0.15,
  ember: 0.06,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Specimens' look when the board has no specimen (as for a shuffle; every
// specimen has its own, constants/specimens.ts): Age with Trails,
// Refractory joining for Generations rules (binary ones leave those
// compositions out).
const SPECIMENS_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 15,
  refractory: 0,
  trails: 20,
  'age-refractory': 0,
  'age-trails': 45,
  'refractory-trails': 5,
  'all-layers': 15,
} as const satisfies Weights<VisualCompositionId>;

// Traces-like, for moving specimens: unlooped trails, Ember and Afterimage,
// Burn-in. Scan, Contour, and Terrace need a pattern that holds.
const SPECIMENS_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.06,
  'rise-fall': 0.12,
  'flare-echo': 0.06,
  'loop-fade': 0.08,
  'burn-in': 0.14,
  divergence: 0.1,
  polarity: 0.05,
  heatmap: 0.06,
  plasma: 0.04,
  scan: 0,
  contour: 0,
  wake: 0.06,
  afterimage: 0.1,
  terrace: 0,
  tide: 0,
  ember: 0.13,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Islands have two sides, land (age) and sea (trails), so most rolls colour
// both.
const ISLANDS_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 20,
  refractory: 0,
  trails: 15,
  'age-refractory': 0,
  'age-trails': 45,
  'refractory-trails': 0,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;

// Looped age and trails draw contour rings where shores moved and keep a
// settled board moving; Tide's two drifting loops do both. Nearly all land
// stands from the seed (at step 1,000, 2-18% of it was under 170 steps old),
// so unlooped age settles into one colour, and only shores that moved show
// young bands: Terrace steps them into crisp coastal bands, and Contour
// draws them as lines; islands hold still enough for both. About half the
// rolls loop age, trails, or both.
const ISLANDS_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.16,
  'rise-fall': 0.06,
  'flare-echo': 0.08,
  'loop-fade': 0.1,
  'burn-in': 0.06,
  divergence: 0.05,
  polarity: 0.02,
  heatmap: 0.02,
  plasma: 0.08,
  scan: 0,
  contour: 0.06,
  wake: 0,
  afterimage: 0.04,
  terrace: 0.16,
  tide: 0.12,
  ember: 0.03,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Structured pictures are ordered and crisp: age-led, mostly unlooped.
const STRUCTURED_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 30,
  refractory: 0,
  trails: 0,
  'age-refractory': 25,
  'age-trails': 20,
  'refractory-trails': 0,
  'all-layers': 25,
} as const satisfies Weights<VisualCompositionId>;

// Crisp sweeps first: Rise/Fall, Terrace steps, Divergence, and the tonal
// ramps; Contour draws hard lines. Looping styles stay rare.
const STRUCTURED_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.03,
  'rise-fall': 0.2,
  'flare-echo': 0.02,
  'loop-fade': 0.03,
  'burn-in': 0.08,
  divergence: 0.16,
  polarity: 0.12,
  heatmap: 0.12,
  plasma: 0,
  scan: 0,
  contour: 0.08,
  wake: 0,
  afterimage: 0,
  terrace: 0.16,
  tide: 0,
  ember: 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Waves are thin live fronts trailing refractory bands, so refractory carries
// the picture; trails starting after it widen each band.
const WAVES_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 0,
  refractory: 30,
  trails: 0,
  'age-refractory': 20,
  'age-trails': 0,
  'refractory-trails': 30,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;

// A broad mix around the moving fronts: Wake's halo trails each front,
// Afterimage echoes it after the refractory band, and trail loops (Cycle,
// Flare/Echo, Plasma's Swim-loop) add rings beyond the bands.
const WAVES_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.12,
  'rise-fall': 0.1,
  'flare-echo': 0.12,
  'loop-fade': 0.04,
  'burn-in': 0.08,
  divergence: 0.08,
  polarity: 0.06,
  heatmap: 0.06,
  plasma: 0.08,
  scan: 0,
  contour: 0,
  wake: 0.12,
  afterimage: 0.1,
  terrace: 0,
  tide: 0.04,
  ember: 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Geometric pictures grow from a tiny centred seed and mostly hold (carpets
// and octagons freeze, mandalas churn slowly), so age draws growth rings and
// Generations rules add their refractory bands.
const GEOMETRIC_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 35,
  refractory: 10,
  trails: 0,
  'age-refractory': 30,
  'age-trails': 10,
  'refractory-trails': 0,
  'all-layers': 15,
} as const satisfies Weights<VisualCompositionId>;

// Looping age (Cycle, Loop/Fade, Plasma's Swim-loop) repeats rings out from
// the seed; Scan and Contour suit pictures that hold, and Terrace steps the
// rings. Recipes that only light moving fronts stay rare.
const GEOMETRIC_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.18,
  'rise-fall': 0.08,
  'flare-echo': 0.02,
  'loop-fade': 0.14,
  'burn-in': 0.06,
  divergence: 0.05,
  polarity: 0.03,
  heatmap: 0.03,
  plasma: 0.08,
  scan: 0.08,
  contour: 0.08,
  wake: 0.06,
  afterimage: 0,
  terrace: 0.05,
  tide: 0.04,
  ember: 0.02,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Organic pictures are soft and flowing: both sides coloured, gradients
// that loop so blobs and veins keep shifting.
const ORGANIC_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 20,
  refractory: 0,
  trails: 15,
  'age-refractory': 10,
  'age-trails': 25,
  'refractory-trails': 10,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;

// Smooth, looping styles first (Plasma, Loop/Fade, Tide, Cycle); Ember
// smoulders where veins die back. Crisp sweeps stay rare.
const ORGANIC_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.14,
  'rise-fall': 0.07,
  'flare-echo': 0.07,
  'loop-fade': 0.16,
  'burn-in': 0.07,
  divergence: 0.04,
  polarity: 0.02,
  heatmap: 0.02,
  plasma: 0.16,
  scan: 0,
  contour: 0,
  wake: 0,
  afterimage: 0.03,
  terrace: 0,
  tide: 0.16,
  ember: 0.06,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Kaleidoscope's broad visual mixes: every composition and style, leaning
// toward layered pictures.
// Corona, the Regions focus's only pairing so far, grows a sun from a bloom
// or maze rule inside a centred ellipse (Region A) with life-like rules
// outside (Region B). Age leads, so the grown sun records its growth; Region
// B shows only Age or Base, so the life outside stays calm.
const CORONA_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 40,
  refractory: 0,
  trails: 0,
  'age-refractory': 15,
  'age-trails': 30,
  'refractory-trails': 0,
  'all-layers': 15,
} as const satisfies Weights<VisualCompositionId>;

// The sun fills and holds, so its Age gradient must end on a colour, never
// the background (state/randomizer/visualRandomizer.ts pairs it with the life
// outside). Holds lead: Rise (Rise/Fall, Terrace), Shift (Burn-in), and
// Heatmap's ramp, which give the Glow pairing; Flow (Loop/Fade, Tide,
// Plasma), looped or held, gives the Flow pairing. Recipes whose Age fades or
// rings back to the background (Flare/Echo, Wake, Afterimage, Ember) lose the
// sun's contrast, and Pulse (Cycle) and Streak (Scan, Contour) are too busy.
const CORONA_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0,
  'rise-fall': 0.18,
  'flare-echo': 0,
  'loop-fade': 0.12,
  'burn-in': 0.12,
  divergence: 0,
  polarity: 0,
  heatmap: 0.1,
  plasma: 0.16,
  scan: 0,
  contour: 0,
  wake: 0,
  afterimage: 0,
  terrace: 0.14,
  tide: 0.12,
  ember: 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Coast: Islands' recipes (land by age, water by trails) without Contour,
// whose streaks flicker on a churning sea; its share goes to Tide.
const COAST_FAMILY_STRATEGY_WEIGHTS = {
  ...ISLANDS_FAMILY_STRATEGY_WEIGHTS,
  contour: 0,
  tide: 0.18,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Rivers: the river fills its cracks in birth order and then holds, so Age
// bands outward from the spring and Scan and Contour streaks run downstream.
// Ember and Afterimage (Age fades from a colour) carry lava, which keeps
// churning; Rivers' lava rolls only with them.
const RIVERS_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 40,
  refractory: 0,
  trails: 0,
  'age-refractory': 10,
  'age-trails': 30,
  'refractory-trails': 0,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;
const RIVERS_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0,
  'rise-fall': 0.12,
  'flare-echo': 0,
  'loop-fade': 0.08,
  'burn-in': 0.06,
  divergence: 0,
  polarity: 0,
  heatmap: 0.04,
  plasma: 0,
  scan: 0.14,
  contour: 0.12,
  wake: 0,
  afterimage: 0.1,
  terrace: 0.08,
  tide: 0.12,
  ember: 0.14,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Mandala: carriers with trails or refractory states (Waves and Circuit
// Generations rules) read most like a mandala, so Age leads with Trails
// and Refractory beside it; the Geometric recipes give the look.
const MANDALA_COMPOSITION_WEIGHTS = {
  'base-only': 0,
  age: 20,
  refractory: 5,
  trails: 5,
  'age-refractory': 25,
  'age-trails': 30,
  'refractory-trails': 0,
  'all-layers': 15,
} as const satisfies Weights<VisualCompositionId>;

// Mandala's Region B now and then swaps Region A's accent layer, so the
// rings change look as well as texture. Age carries across where it can,
// keeping the picture one mandala; Refractory needs Region B's rule to have
// refractory states and Trails needs it to kill cells (visualRandomizer.ts).
const MANDALA_REGION_B_CONTRAST = {
  chance: 0.3,
  compositions: {
    age: { 'age-trails': 2, trails: 1, 'age-refractory': 1 },
    refractory: { age: 1, 'age-trails': 1 },
    trails: { age: 1 },
    'age-refractory': { 'age-trails': 2, age: 1 },
    'age-trails': { age: 2, 'age-refractory': 1 },
    'all-layers': { age: 1 },
  },
} as const satisfies RegionBContrastConfig;

// Mirror reads best in Base only, where the two sides are exact negatives
// in the Alive colour; with Alive off it takes Age (visualRandomizer.ts).
// Age, on the rest, ages Region B's background into one colour while the
// seam keeps being reborn and glows. Its gradient must end on a colour,
// never the background, or Region B loses its negative, so Mirror takes
// Corona's recipes, which hold for the same reason, except Loop/Fade, whose
// Age lead would force Age on every roll it makes.
const MIRROR_COMPOSITION_WEIGHTS = {
  'base-only': 70,
  age: 30,
  refractory: 0,
  trails: 0,
  'age-refractory': 0,
  'age-trails': 0,
  'refractory-trails': 0,
  'all-layers': 0,
} as const satisfies Weights<VisualCompositionId>;
const MIRROR_FAMILY_STRATEGY_WEIGHTS = {
  ...CORONA_FAMILY_STRATEGY_WEIGHTS,
  'loop-fade': 0,
} as const satisfies Weights<VisualFamilyStrategyId>;

const BROAD_COMPOSITION_WEIGHTS = {
  'base-only': 5,
  age: 15,
  refractory: 8,
  trails: 10,
  'age-refractory': 15,
  'age-trails': 17,
  'refractory-trails': 10,
  'all-layers': 20,
} as const satisfies Weights<VisualCompositionId>;

const BROAD_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 0.1,
  'rise-fall': 0.1,
  'flare-echo': 0.08,
  'loop-fade': 0.08,
  'burn-in': 0.07,
  divergence: 0.09,
  polarity: 0.08,
  heatmap: 0.06,
  plasma: 0.06,
  scan: 0,
  contour: 0,
  wake: 0.05,
  afterimage: 0.04,
  terrace: 0.08,
  tide: 0.06,
  ember: 0.05,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Random draws everything at even weights, with no regard for the rule or
// seed it pairs with; most rolls fail, some reach boards no matched roll
// would. Focus-free picks (shuffles) use these weights too.
const RANDOM_COMPOSITION_WEIGHTS = {
  'base-only': 1,
  age: 1,
  refractory: 1,
  trails: 1,
  'age-refractory': 1,
  'age-trails': 1,
  'refractory-trails': 1,
  'all-layers': 1,
} as const satisfies Weights<VisualCompositionId>;

// Random rolls leave out Scan and Contour, whose streaks and lines need a
// pattern that holds; on a random rule they mostly flicker.
const RANDOM_FAMILY_STRATEGY_WEIGHTS = {
  cycle: 1,
  'rise-fall': 1,
  'flare-echo': 1,
  'loop-fade': 1,
  'burn-in': 1,
  divergence: 1,
  polarity: 1,
  heatmap: 1,
  plasma: 1,
  scan: 0,
  contour: 0,
  wake: 1,
  afterimage: 1,
  terrace: 1,
  tide: 1,
  ember: 1,
} as const satisfies Weights<VisualFamilyStrategyId>;

// Recipe shuffles explore: every recipe at even weight, whatever the focus.
const RECIPE_SHUFFLE_WEIGHTS = {
  cycle: 1,
  'rise-fall': 1,
  'flare-echo': 1,
  'loop-fade': 1,
  'burn-in': 1,
  divergence: 1,
  polarity: 1,
  heatmap: 1,
  plasma: 1,
  scan: 1,
  contour: 1,
  wake: 1,
  afterimage: 1,
  terrace: 1,
  tide: 1,
  ember: 1,
} as const satisfies Weights<VisualFamilyStrategyId>;

const RANDOM_STATE_FAMILY_WEIGHTS = { binary: 1, generations: 1 } as const;
const TINY_GEOMETRIC_SEEDS = {
  kindWeights: { tiny: 1, outline: 0, nested: 0, boxMesh: 0, gridMesh: 0, lines: 0 },
} as const;
// Geometric presets that grow only from tiny seeds (`seed.geometric.ruleSeeds`).
// Chaotic rules that boil whatever noise covers them (Corona's boiling suns).
const BOILING_PRESET_IDS = [
  'lava', 'feux', 'dance', 'gems', 'gems-minor', 'walled-cities',
  'eppstein', 'virus', 'cheerios', 'electrified-maze', 'magnezones',
  'snowlife',
] as const;
const GEOMETRIC_TINY_SEED_PRESET_IDS = [
  '9-43-at-knight',
  'b23-s0145678-c8',
  'fredkin',
  'gnarl',
  'replicator',
] as const;
const RANDOM_STATE_COUNT_BAND_WEIGHTS = { short: 1, medium: 1, long: 1 } as const;

// Every profile at once, Pattern profiles included: Random and the Forms
// exclude no rule, so a Form can grow a maze or waves.
const OPEN_PROCEDURAL_PROFILE_WEIGHTS = {
  balanced: 1, maze: 1, bloom: 1, 'sparse-geometry': 1,
  domain: 1, phoenix: 1, parity: 1, circuit: 1, traces: 1,
  unshaped: 1, waves: 1, geometric: 1, worms: 1, microbes: 1,
} as const satisfies Weights<NativeRuleProfileId>;

// Volume's every-profile record, Pattern generators included: Random and the
// Forms exclude no rule. Domain rules (2D live/dead-symmetric) die out or
// strobe in Volume and unshaped rules mostly churn, but both stay in for the
// full range.
const VOLUME_OPEN_PROCEDURAL_PROFILE_WEIGHTS = {
  balanced: 1, maze: 1, bloom: 1, 'sparse-geometry': 1, domain: 1,
  phoenix: 1, parity: 1, crystal: 1, filament: 1, cloud: 1, unshaped: 1,
  'crystal-growth': 1, bursts: 1, fractal: 1,
} as const satisfies Weights<VolumeProceduralRuleProfileId>;

const DEFAULT_STATE_FAMILY_WEIGHTS = { binary: 0.6, generations: 0.4 } as const;
const DEFAULT_STATE_COUNT_BAND_WEIGHTS = { short: 0.68, medium: 0.24, long: 0.08 } as const;

// Static developer tuning. Weights are relative; chances are in [0, 1].
// Keep instrument entries independent, including initially identical values.
export const RANDOMIZER_CONFIG = {
  '2d': {
    // Random comes up one Randomize in eight, each of the four Forms about
    // one in eleven (3/32), and each Pattern one in twenty.
    anyFocusGroupWeights: { random: 1, form: 3, pattern: 4 },
    // With regions on, Patterns whose rules look alike in both regions
    // (Maze, Bloom, Circuit, Traces, Islands, Worms) show little of the
    // layout, so they come up a quarter as often; Waves and Microbes at 0.6,
    // and Geometric, whose centred pictures cross the layout, takes Microbes'
    // spare share. Regions, built for them, comes up twice as often.
    // Specimens never runs with regions on, so Any leaves it out. Shares:
    // Random ~16%, Regions ~23%, each other Form ~12%, Geometric ~9%,
    // Waves and Microbes ~4%, the six ~1.6% each.
    anyFocusScalesWithRegions: {
      regions: 2,
      geometric: 1.4,
      waves: 0.6,
      microbes: 0.6,
      maze: 0.25,
      bloom: 0.25,
      circuit: 0.25,
      traces: 0.25,
      islands: 0.25,
      worms: 0.25,
    },
    visual: {
      compositionWeights: {
        random: RANDOM_COMPOSITION_WEIGHTS,
        maze: GROWTH_COMPOSITION_WEIGHTS,
        bloom: GROWTH_COMPOSITION_WEIGHTS,
        circuit: CIRCUIT_COMPOSITION_WEIGHTS,
        traces: TRACES_COMPOSITION_WEIGHTS,
        islands: ISLANDS_COMPOSITION_WEIGHTS,
        waves: WAVES_COMPOSITION_WEIGHTS,
        geometric: GEOMETRIC_COMPOSITION_WEIGHTS,
        worms: WORMS_COMPOSITION_WEIGHTS,
        microbes: MICROBES_COMPOSITION_WEIGHTS,
        specimens: SPECIMENS_COMPOSITION_WEIGHTS,
        structured: STRUCTURED_COMPOSITION_WEIGHTS,
        kaleidoscope: BROAD_COMPOSITION_WEIGHTS,
        organic: ORGANIC_COMPOSITION_WEIGHTS,
        regions: CORONA_COMPOSITION_WEIGHTS,
      },
      familyStrategyWeights: {
        random: RANDOM_FAMILY_STRATEGY_WEIGHTS,
        maze: MAZE_FAMILY_STRATEGY_WEIGHTS,
        bloom: BLOOM_FAMILY_STRATEGY_WEIGHTS,
        circuit: CIRCUIT_FAMILY_STRATEGY_WEIGHTS,
        traces: TRACES_FAMILY_STRATEGY_WEIGHTS,
        islands: ISLANDS_FAMILY_STRATEGY_WEIGHTS,
        waves: WAVES_FAMILY_STRATEGY_WEIGHTS,
        geometric: GEOMETRIC_FAMILY_STRATEGY_WEIGHTS,
        worms: WORMS_FAMILY_STRATEGY_WEIGHTS,
        microbes: MICROBES_FAMILY_STRATEGY_WEIGHTS,
        specimens: SPECIMENS_FAMILY_STRATEGY_WEIGHTS,
        structured: STRUCTURED_FAMILY_STRATEGY_WEIGHTS,
        kaleidoscope: BROAD_FAMILY_STRATEGY_WEIGHTS,
        organic: ORGANIC_FAMILY_STRATEGY_WEIGHTS,
        regions: CORONA_FAMILY_STRATEGY_WEIGHTS,
      },
      recipeShuffleWeights: RECIPE_SHUFFLE_WEIGHTS,
      // Global and Visual section rolls apply a preset now and then; Random
      // less often.
      presetChance: {
        random: 0.1, maze: 0.2, bloom: 0.2, circuit: 0.2, traces: 0.2,
        // The coastal maps sell Islands best, so its presets roll more often.
        islands: 0.4, waves: 0.2, geometric: 0.2, worms: 0.2, microbes: 0.2,
        specimens: 0.2, structured: 0.2, kaleidoscope: 0.2, organic: 0.2,
        // Presets would bypass Corona's sun-and-surface pairing.
        regions: 0,
      },
      // Presets that suit a focus beyond their recipe's weight: neon lines
      // on mazes and circuits, green rain on traces (its best match), crisp
      // pixel greens on structured pictures, sea colors on organic ones,
      // coastal maps on islands (about 80% of its preset picks, so about one
      // Islands roll in three).
      presetBoosts: {
        random: {},
        maze: {
          'light-grid': 3, 'yellow-duel': 3, 'red-visor': 3,
          'handheld-green': 2,
        },
        bloom: { 'comet-wake': 2, 'outrun-sunset': 2 },
        circuit: {
          'light-grid': 3, 'yellow-duel': 2, 'red-visor': 2,
          'handheld-green': 2, 'blueprint-scar-family': 2,
        },
        traces: { 'digital-rain': 8, 'blood-on-snow': 2 },
        islands: {
          'ocean-current-family': 2,
          'coastal-map': 48, 'tropical-coast': 48, 'arid-coast': 48, 'arctic-coast': 48,
        },
        waves: { 'comet-wake': 2, ghost: 2 },
        geometric: { cga: 2, 'light-grid': 2, 'spectrum-plasma': 2 },
        worms: {},
        microbes: {
          'ocean-current-family': 2, 'aurora-loop-family': 2, vaporwave: 2,
        },
        // Unused while every specimen has its own look.
        specimens: {},
        structured: {
          'handheld-green': 2, 'blueprint-scar-family': 2, 'twin-portals': 2,
          cga: 2,
        },
        kaleidoscope: { cga: 2, 'spectrum-plasma': 2, vaporwave: 2 },
        organic: {
          'ocean-current-family': 2, 'aurora-loop-family': 2, vaporwave: 2,
        },
        regions: {},
      },
      // Age and Trails style weights for their Any shuffles.
      ageArchetypeWeights: {
        rise: 0.2, fade: 0.2, ring: 0.1, shift: 0.1, pulse: 0.25,
        streak: 0.15, flow: 0.2,
      },
      refractoryArchetypeWeights: { detour: 0.42, dip: 0.33, settle: 0.25 },
      trailsArchetypeWeights: {
        rise: 0.12, fade: 0.4, ring: 0.1, shift: 0.12, pulse: 0.2,
        streak: 0.12, flow: 0.08,
      },
      // Traces mostly starts trails at death, so tracks appear at once.
      // Islands' domain rules are binary, so trails start at death there
      // (SediMental's two refractory steps barely delay them). Waves
      // mostly starts trails after the refractory band, extending it.
      // Unused for Worms and Microbes, which never show trails. Specimens
      // starts trails at death, as Traces does, so a stream's track shows at
      // once. Random is even.
      afterRefractoryChance: {
        random: 0.5, maze: 0.65, bloom: 0.65, circuit: 0.65, traces: 0.25,
        islands: 0.65, waves: 0.9, geometric: 0.65, worms: 0.65, microbes: 0.65,
        specimens: 0.25,
        structured: 1,
        kaleidoscope: 0.65, organic: 0.65, regions: 0.65,
      },
      tonal: {
        contrastChance: 0.12,
        refractoryChance: 0.45,
      },
      phaseLengthScale: { referenceGridSize: 500, finerChance: 0.2 },
      // Fredkin, Replicator, and Gnarl replace nearly every cell each step;
      // trails of the last few steps steady them, as in Volume's Fractals.
      geometricStrobing: {
        ruleIds: ['fredkin', 'replicator', 'gnarl'],
        compositionWeights: {
          'base-only': 0,
          age: 0,
          refractory: 0,
          trails: 35,
          'age-refractory': 0,
          'age-trails': 65,
          'refractory-trails': 0,
          'all-layers': 0,
        },
      },
      // A boiling sun's cells stay young, so it shows the start of its Age
      // gradient. Measured over Regions rolls, the first Age stop's contrast
      // with the background: Loop/Fade and Tide 3 or more, Plasma about 2 or
      // more, but Rise/Fall, Terrace, and Burn-in about 1.1-1.8 (a deep
      // shade of the background) and Heatmap often as low, which leaves the
      // sun dim.
      coronaBoilingRecipes: ['loop-fade', 'tide', 'plasma'],
      coronaBoilingStartContrast: 2,
    },
    rule: {
      // With Prefer curated rules off, global and section rolls pick a
      // source per focus; Random is also the Any shuffle mix. Keep Procedural
      // above zero: every neighbourhood can supply it.
      sourceWeights: {
        random: { curated: 1, variation: 1, procedural: 1 },
        // The maze profile grows mazes about as reliably as the presets, so
        // it gets an equal share; Variations are untested and kept small.
        maze: { curated: 0.45, variation: 0.1, procedural: 0.45 },
        bloom: { curated: 0.45, variation: 0.25, procedural: 0.3 },
        // Changing one count of a Circuit rule almost always loses the look.
        circuit: { curated: 0.5, variation: 0, procedural: 0.5 },
        // The traces profile matches the presets; Variations keep the look
        // about half as often.
        traces: { curated: 0.5, variation: 0.1, procedural: 0.4 },
        // Only Moore 8 has curated domain rules (Anneal, Day & Night,
        // Holstein), and there the domain profile only finds those presets, so
        // Procedural is kept small to let curated boosts set their mix; other
        // neighbourhoods have no anchors and always use it. One changed count
        // breaks the live/dead symmetry: no Variations.
        islands: { curated: 0.9, variation: 0, procedural: 0.1 },
        // The waves profile waves about as reliably as the presets; changing
        // one count of a wave rule often stops it, so Variations are off.
        waves: { curated: 0.4, variation: 0, procedural: 0.6 },
        // The geometric profile grows symmetric pictures about as reliably
        // as the presets; one-count Variations of the parity presets churn.
        geometric: { curated: 0.4, variation: 0, procedural: 0.6 },
        // The worms profile grows long worms or crawling crowds about as
        // reliably as the presets; about half of one-count changes stop the
        // crawl (worm survey), so Variations are off.
        worms: { curated: 0.6, variation: 0, procedural: 0.4 },
        // The microbes profile grows one kind (walled cells), so the presets
        // lead; Variations are untested, so off.
        microbes: { curated: 0.7, variation: 0, procedural: 0.3 },
        // Unused: each specimen brings its own rule, and Rule rolls under
        // Specimens use Random.
        specimens: { curated: 0, variation: 0, procedural: 1 },
        // The Forms shape seeds, regions, and visuals, not rules; their mix
        // favours presets so the form shows on rules that hold together.
        structured: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        kaleidoscope: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        organic: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        // Corona's inside (Region A) mixes Bloom's and Maze's sources; its
        // outside favours the life-like presets.
        regions: { curated: 0.45, variation: 0.2, procedural: 0.35 },
        'corona-outside': { curated: 0.6, variation: 0.2, procedural: 0.2 },
        // Boiling interiors are a curated list (`curatedPresetIds`).
        'corona-boiling': { curated: 1, variation: 0, procedural: 0 },
        // Rivers' roles are curated lists (river survey).
        'rivers-inside': { curated: 1, variation: 0, procedural: 0 },
        'rivers-lava': { curated: 1, variation: 0, procedural: 0 },
        'rivers-outside': { curated: 1, variation: 0, procedural: 0 },
        // Coast's roles are curated lists (coast survey).
        'coast-land': { curated: 1, variation: 0, procedural: 0 },
        'coast-sea': { curated: 1, variation: 0, procedural: 0 },
        // Mirror's Region A is a curated list (Mirror survey).
        'mirror-inside': { curated: 1, variation: 0, procedural: 0 },
        // Mandala's roles are curated lists (Mandala survey).
        'mandala-inside': { curated: 1, variation: 0, procedural: 0 },
        'mandala-outside': { curated: 1, variation: 0, procedural: 0 },
      },
      neighborhoodWeights: {
        random: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
        // Maze and Bloom read best in Moore 8, where all their presets are.
        maze: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        bloom: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Only Moore 8 keeps the circuit look.
        circuit: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Every trail-drawn preset is Moore 8.
        traces: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Every neighbourhood forms domains, each with its own coastline
        // texture, but generated rules in Von Neumann 4 and Moore 24 merged
        // into one or two blobs within 1,000 steps on most store rolls.
        islands: { 'von-neumann4': 0.25, moore8: 1, 'von-neumann12': 0.5, moore24: 0.25 },
        waves: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Surveyed in Moore 8, where every preset is.
        geometric: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Every worm preset is Moore 8.
        worms: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // Every microbe preset is Moore 8.
        microbes: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        // The neighbourhoods the specimens' rules use; keep in step with
        // constants/specimens.ts (every specimen so far is Moore 8).
        specimens: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        structured: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
        kaleidoscope: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
        organic: { 'von-neumann4': 1, moore8: 1, 'von-neumann12': 1, moore24: 1 },
        // Corona's blooming, maze, and life-like presets are all Moore 8.
        // Region B keeps Region A's neighbourhood, so the outside role's
        // entry is never read.
        regions: { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'corona-outside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'corona-boiling': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'rivers-inside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'rivers-lava': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'rivers-outside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'coast-land': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'coast-sea': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'mirror-inside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'mandala-inside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
        'mandala-outside': { 'von-neumann4': 0, moore8: 1, 'von-neumann12': 0, moore24: 0 },
      },
      stateFamilyWeights: {
        random: RANDOM_STATE_FAMILY_WEIGHTS,
        maze: DEFAULT_STATE_FAMILY_WEIGHTS,
        bloom: DEFAULT_STATE_FAMILY_WEIGHTS,
        circuit: { binary: 0, generations: 1 },
        traces: { binary: 0, generations: 1 },
        // Generations versions of domain rules die out.
        islands: { binary: 1, generations: 0 },
        // Waves need refractory states.
        waves: { binary: 0, generations: 1 },
        // Octagons and diamonds grew half as often or less with 2 states;
        // carpets grow either way, and H-trees stays binary as a preset.
        geometric: { binary: 0, generations: 1 },
        // A worm's tail is its refractory states.
        worms: { binary: 0, generations: 1 },
        // Walled cells grew alike with 2 states and with 3 to 8.
        microbes: { binary: 0.6, generations: 0.4 },
        // Unused: specimens bring their own rule.
        specimens: DEFAULT_STATE_FAMILY_WEIGHTS,
        structured: DEFAULT_STATE_FAMILY_WEIGHTS,
        kaleidoscope: DEFAULT_STATE_FAMILY_WEIGHTS,
        organic: DEFAULT_STATE_FAMILY_WEIGHTS,
        regions: DEFAULT_STATE_FAMILY_WEIGHTS,
        // Life-like rules are binary.
        // Procedural outside rules are binary; curated ones keep their states.
        'corona-outside': { binary: 1, generations: 0 },
        // Unused: boiling interiors are curated only.
        'corona-boiling': DEFAULT_STATE_FAMILY_WEIGHTS,
        // Unused: Rivers' roles are curated only.
        'rivers-inside': DEFAULT_STATE_FAMILY_WEIGHTS,
        'rivers-lava': DEFAULT_STATE_FAMILY_WEIGHTS,
        'rivers-outside': DEFAULT_STATE_FAMILY_WEIGHTS,
        // Unused: Coast's roles are curated only.
        'coast-land': DEFAULT_STATE_FAMILY_WEIGHTS,
        'coast-sea': DEFAULT_STATE_FAMILY_WEIGHTS,
        // Only binary rules have an opposite.
        'mirror-inside': { binary: 1, generations: 0 },
        // Unused: Mandala's roles are curated only.
        'mandala-inside': DEFAULT_STATE_FAMILY_WEIGHTS,
        'mandala-outside': DEFAULT_STATE_FAMILY_WEIGHTS,
      },
      stateCountBandWeights: {
        random: RANDOM_STATE_COUNT_BAND_WEIGHTS,
        maze: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        bloom: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        // 9 to 24 states; presets cover 6 to 8, and 5 or fewer flood the grid.
        circuit: { short: 0, medium: 1, long: 0 },
        // Both 3-8 and 9-24 states keep tracks; only 3 itself fails.
        traces: { short: 0.6, medium: 0.4, long: 0 },
        // Unused: Islands' procedural rules are binary.
        islands: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        // 3 states never wave and 4 only half the time; 5 to 24 wave alike.
        waves: { short: 0.3, medium: 0.7, long: 0 },
        // Octagons grew 99% of the time from 9+ states and 79% below.
        geometric: { short: 0.3, medium: 0.45, long: 0.25 },
        // 6 to 8 states (`minimumStateCount`): long worms were checked at
        // 6, 7, and 8, and crawlers crawl from 4 to 10.
        worms: { short: 1, medium: 0, long: 0 },
        // Checked at 3 to 8 states.
        microbes: { short: 1, medium: 0, long: 0 },
        // Unused: specimens bring their own rule.
        specimens: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        structured: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        kaleidoscope: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        organic: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        regions: DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        // Unused: the outside's rules are binary.
        'corona-outside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'corona-boiling': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'rivers-inside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'rivers-lava': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'rivers-outside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'coast-land': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'coast-sea': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'mirror-inside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'mandala-inside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
        'mandala-outside': DEFAULT_STATE_COUNT_BAND_WEIGHTS,
      },
      proceduralProfileWeights: {
        random: OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        maze: {
          balanced: 0, maze: 1, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0, waves: 0,
          geometric: 0, worms: 0, microbes: 0,
        },
        bloom: {
          balanced: 0, maze: 0, bloom: 1, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0, waves: 0,
          geometric: 0, worms: 0, microbes: 0,
        },
        circuit: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 1, traces: 0, unshaped: 0, waves: 0,
          geometric: 0, worms: 0, microbes: 0,
        },
        traces: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 1, unshaped: 0, waves: 0,
          geometric: 0, worms: 0, microbes: 0,
        },
        islands: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 1, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0, waves: 0,
          geometric: 0, worms: 0, microbes: 0,
        },
        waves: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 1, geometric: 0, worms: 0, microbes: 0,
        },
        geometric: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 0, geometric: 1, worms: 0, microbes: 0,
        },
        worms: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 0, geometric: 0, worms: 1, microbes: 0,
        },
        microbes: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 0, geometric: 0, worms: 0, microbes: 1,
        },
        // Unused: specimens bring their own rule.
        specimens: OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        structured: OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        kaleidoscope: OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        organic: OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        regions: {
          balanced: 0, maze: 1, bloom: 1, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 0, geometric: 0, worms: 0, microbes: 0,
        },
        // The balanced profile writes Life-like counts (births near a third
        // of the neighbours, survival a band below that).
        'corona-outside': {
          balanced: 1, maze: 0, bloom: 0, 'sparse-geometry': 0,
          domain: 0, phoenix: 0, parity: 0, circuit: 0, traces: 0, unshaped: 0,
          waves: 0, geometric: 0, worms: 0, microbes: 0,
        },
        // Unused: boiling interiors are curated only.
        'corona-boiling': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        // Unused: Rivers' roles are curated only.
        'rivers-inside': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        'rivers-lava': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        'rivers-outside': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        // Unused: Coast's roles are curated only.
        'coast-land': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        'coast-sea': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        // Unused: Mirror's Region A is curated only.
        'mirror-inside': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        // Unused: Mandala's roles are curated only.
        'mandala-inside': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        'mandala-outside': OPEN_PROCEDURAL_PROFILE_WEIGHTS,
      },
      // Circuit Genesis grows a crisp picture from nearly any vertical or
      // horizontal seed, so Geometric picks it on about a third of its
      // curated rolls (half the picks are Generations presets, five of them).
      // Holstein merges noise into one or two blobs within a few hundred
      // steps, where Anneal and Day & Night keep many islands and lakes
      // (Islands scale survey), so Islands picks it less often.
      curatedPresetBoosts: {
        geometric: { 'circuit-genesis': 6 },
        // Long worms lead the crawling crowds (Worms and Rake).
        worms: {
          'star-wars': 2, sticks: 2, 'incredible-machines': 2, caterpillars: 2,
        },
        islands: { holstein: 0.25 },
        // 34 Life stays busy far from Corona's rim, so the sun gets lost.
        'corona-outside': { '34-life': 0 },
        // Circuit Genesis fills its cracks in about 150 steps, where the
        // others take 350-700, so it rolls less often. Majority Vote (bare
        // ground) takes about four outside rolls in ten.
        'rivers-inside': { 'circuit-genesis': 0.5 },
        'rivers-outside': { 'majority-vote': 4 },
        // Life leads Mirror, its opposite being AntiLife.
        'mirror-inside': { conway: 3, 'high-life': 2 },
        // Only the crisp centres take carrier partners (Waves, Bloom, Maze,
        // Circuit), so they lead Mandala's centres.
        'mandala-inside': {
          'circuit-genesis': 3, bloomerang: 3, 'b23-s0145678-c8': 3,
          'h-trees': 3, thrillgrill: 3,
        },
        // Carriers give the most varied rings, so they lead the partners.
        'mandala-outside': Object.fromEntries(
          MANDALA_CARRIER_PRESET_IDS.map((id) => [id, 2]),
        ),
      },
      // Structured's seeds suit Geometric's rules (Structured seed survey:
      // 50-93% grew a crisp picture or a mandala, against about 20% for
      // other presets), and so do Kaleidoscope's symmetric shapes
      // (Kaleidoscope blend survey: 51-91% on every seed but the filled
      // ellipse, against 10-30%). Both take Geometric's rule roll on 40% of
      // their rolls. Presets that need Geometric's tiny seeds flicker, die,
      // or fill solid on larger seeds. Organic's clustered noise keeps land
      // and sea shapes under Islands' domain rules, where other presets mostly
      // lose a side, churn, or turn to grain (Organic blend survey), so
      // Organic takes Islands' rule roll on 40% of its rolls: domain rules
      // only, since SediMental comes from Islands' preset share.
      focusRuleBlends: {
        structured: {
          focus: 'geometric',
          chance: 0.4,
          excludedPresetIds: GEOMETRIC_TINY_SEED_PRESET_IDS,
        },
        kaleidoscope: {
          focus: 'geometric',
          chance: 0.4,
          excludedPresetIds: GEOMETRIC_TINY_SEED_PRESET_IDS,
        },
        organic: { focus: 'islands', chance: 0.4, excludedPresetIds: [] },
        // Corona's chaotic interiors boil inside the circle while the life
        // outside keeps its busy rim and calm far field (Corona survey). They
        // roll only in full rolls that also seed the sun, with a look whose
        // Age starts on a colour (`visual.coronaBoilingRecipes`).
        regions: { focus: 'corona-boiling', chance: 0.3, excludedPresetIds: [] },
        // Rivers' lava, on most rolls whose look suits it
        // (`regionPairing.rivers.lavaRecipes`).
        'rivers-inside': { focus: 'rivers-lava', chance: 0.75, excludedPresetIds: [] },
      },
      // The Life family (14 binary presets) keeps three outside picks in
      // four against the 9 added Generations rules; Lava, the one
      // Generations boiling interior, gets an even share instead of half.
      curatedStateFamilyWeights: {
        // Every worm preset is Generations.
        worms: { binary: 0, generations: 1 },
        // Six binary microbe presets against Lava, so Lava rolls as often as
        // each of them.
        microbes: { binary: 6, generations: 1 },
        'corona-outside': { binary: 3, generations: 1 },
        'corona-boiling': { binary: 11, generations: 1 },
        // Land Rush and Magnezones (binary) against ThrillGrill and Circuit
        // Genesis (Generations).
        'rivers-inside': { binary: 2, generations: 1 },
        'mirror-inside': { binary: 1, generations: 0 },
        // H-trees and Magnezones (binary) against six Generations centres,
        // so H-trees leads no more than the other crisp centres.
        'mandala-inside': { binary: 1, generations: 3 },
      },
      // Corona survey (Life without Death or Maze inside, circle and
      // full-grid noise): these keep the life-like profile outside, busy at
      // the rim and nearly still far from it. Life variants first, then
      // Generations rules, whose refractory states Region B never shows.
      // Inside, these boil (half or more of the cells change each step) yet
      // hold 30-70% of the circle, with Conway or HighLife calm outside.
      curatedPresetIds: {
        // Worm survey (384x216, 1,000 steps, live and refractory bodies at
        // least 20 cells long and 8 times as long as wide): Star Wars and
        // Sticks grow long segmented worms (mean 80-170 cells) from sparse
        // noise, Incredible Machines shorter dotted ones, and Worms and Rake
        // crowds of short crawlers. Caterpillars churns from plain noise but
        // grows long striped worms from sparse clustered noise
        // (`seed.worms`). Transers' lines are too few.
        worms: [
          'star-wars', 'sticks', 'incredible-machines', 'caterpillars', 'worms',
          'rake',
        ],
        // Microbe survey (every preset in every neighbourhood, 320x180,
        // 1,000 steps, bodies measured on 4x4-cell blocks so grainy ones
        // count): Amoeba and Dance keep ragged roaming colonies, Bacteria
        // grows round colonies that merge, Diamoeba solid amoebas, Lava and
        // Walled Cities walled cells and rods with busy insides, Gems round
        // grainy cells. Nova's glowing blobs looked too static beside them
        // (app review); Virus only boils, Never Happy freezes, and Castles
        // floods.
        microbes: [
          'amoeba', 'dance', 'bacteria', 'diamoeba', 'lava', 'walled-cities',
          'gems',
        ],
        'corona-outside': [
          'drighlife', 'b3678-s23', 'lowdeath', 'ironlife', 'honeylife', 'morley-move',
          'frogs', 'snake', 'swirl', 'banners', 'burst', 'burst-2',
          'b3456-s235678-c9', 'blinkers', 'orthogo',
        ],
        // Living on the Edge (outside) forms moving blobs that compete with
        // the sun. Boiling interiors fill the sun only from noise covering
        // it, which they always get (`seed.regions.boilingSeedPresetIds`).
        'corona-boiling': BOILING_PRESET_IDS,
        // River survey (300×200 cracks, one spring, 1,000 steps): these
        // filled 99-100% of the crack network, 90% of it by steps 350-730
        // (Circuit Genesis by 150), and then held. Most Bloom and Maze
        // presets stalled in the narrow channels.
        'rivers-inside': ['land-rush', 'thrillgrill', 'magnezones', 'circuit-genesis'],
        // Lava: filled the network as slowly, then kept churning. The Lava
        // rule never spread from a spring (0-2% of the network by step 3,000
        // in the Lava survey, 300×200), so it is not used.
        'rivers-lava': ['cheerios', 'snowlife', 'land-rush-2'],
        // Outside: Majority Vote never births beside the river (bare
        // ground); life-like rules gather on the banks (20-26% dense, busy)
        // and thin out away from them (7-10%); Coral, Slow Blob, and Shoots
        // and Roots overgrow the land (70-97%).
        // Coast survey (300×200 islands and coastlines, 75% noise, 600
        // steps): Bugs and Slow Blob held the land 92-95% solid and nearly
        // still. At sea, the Waves rules churn the whole sea into a stylized
        // ocean (60-90% of cells changing everywhere). Star Wars and Bombers
        // fed surf off the shore instead, but left long trace lines that do
        // not read as sea, so Coast's sea is the Waves rules alone.
        'coast-land': ['bugs', 'slow-blob'],
        'coast-sea': [
          'rainzha', 'spirals', 'flaming-starbows', 'belzhab', 'fireworks', 'xtasy',
        ],
        // Mirror survey (320×180, a line and a wave, 35% noise, each binary
        // preset against its opposite, 500-1,000 steps): the Life family
        // stays quiet inside (2-10% of cells changing) with a seam that never
        // settles (18-33% within 6 cells of the boundary), and its insides
        // keep moving for long. Star Trek and the Flocks settle into a thin
        // glowing coastline. Busy rules (Dance, Amoeba) hide the seam, others
        // fill or freeze, and self-opposite rules (Day & Night, Anneal) have
        // nothing to mirror.
        'mirror-inside': [
          'conway', 'high-life', 'pedestrian-life', 'honeylife', 'ironlife',
          'lowdeath', 'drighlife', 'pseudo-life', 'dry-life', 'eight-life',
          'star-trek', 'flock', 'highflock',
        ],
        // Mandala's centres and partners, from its pair table
        // (mandalaRulePairs.ts).
        'mandala-inside': MANDALA_CENTRE_PRESET_IDS,
        'mandala-outside': MANDALA_PARTNER_PRESET_IDS,
        'rivers-outside': [
          'majority-vote', 'conway', 'high-life', 'dry-life',
          'coral', 'slow-blob', 'shoots-and-roots',
        ],
      },
      // SediMental is Islands' one small-island rule (Islands survey): it
      // grows octagonal islands that merge and hold still, where the domain
      // rules coarsen land into a few large islands. Its presets must match
      // `seed.islands.smallIslandRuleIds`, which gives them sparse seeds.
      focusPresetShares: {
        islands: { chance: 0.25, presetIds: ['sedimental'] },
        // Microbes' soft-bodied presets give Organic rules that keep
        // organic bodies, with Organic's own seeds (`seed.organic`) and
        // looks; with the Islands blend after it, Organic rolls are about a
        // quarter microbes, 30% domain rules, and 45% open. Microbes keeps
        // its walled cells (Lava, Walled Cities, Gems, the profile).
        organic: {
          chance: 0.25,
          presetIds: ['amoeba', 'dance', 'bacteria', 'diamoeba'],
        },
      },
      // The worms profile's long worms were checked only at 6 to 8 states.
      minimumStateCount: { worms: 6 },
    },
    region: {
      // Kaleidoscope layouts always sit on the grid centre, so regions stay
      // symmetric. Random is even.
      centeredLayoutChance: {
        random: 0.5, structured: 0.9, kaleidoscope: 1, maze: 2 / 3,
        bloom: 2 / 3, circuit: 2 / 3, traces: 2 / 3, islands: 2 / 3,
        waves: 2 / 3, organic: 2 / 3, worms: 2 / 3, microbes: 2 / 3,
        // Centred layouts keep a geometric picture symmetric.
        geometric: 1,
        // Unused in this record and the region records below: Specimens
        // never runs with regions on.
        specimens: 0.5,
        // Corona's sun sits on the centre, where its small seeds start.
        regions: 1,
      },
      // Corona's sun is always a circle and stays small, a sun against a
      // sea of stars rather than one filling the grid.
      equalAreaChance: {
        random: 0.65, structured: 0.65, kaleidoscope: 0.65, maze: 0.65,
        bloom: 0.65, circuit: 0.65, traces: 0.65, islands: 0.65,
        waves: 0.65, organic: 0.65, geometric: 0.65, worms: 0.65,
        microbes: 0.65, specimens: 0.65, regions: 1,
      },
      equalAreaSideRange: {
        random: [0.3, 0.85], structured: [0.3, 0.85],
        kaleidoscope: [0.3, 0.85], maze: [0.3, 0.85], bloom: [0.3, 0.85],
        circuit: [0.3, 0.85], traces: [0.3, 0.85], islands: [0.3, 0.85],
        waves: [0.3, 0.85], organic: [0.3, 0.85], geometric: [0.3, 0.85],
        worms: [0.3, 0.85], microbes: [0.3, 0.85], specimens: [0.3, 0.85],
        regions: [0.25, 0.5],
      },
      // Region B shows its own composition on this share of rolls and
      // matches Region A's otherwise, so plain boards stay common. Random
      // splits a little less often, since its boards are already wild.
      ownCompositionChance: {
        random: 0.35, structured: 0.5, kaleidoscope: 0.5, maze: 0.5,
        bloom: 0.5, circuit: 0.5, traces: 0.5, islands: 0.5, waves: 0.5,
        organic: 0.5, geometric: 0.5, worms: 0.5, microbes: 0.5, specimens: 0.5,
        // Unused: Corona sets Region B's layers from its look.
        regions: 1,
      },
      equalAspectChance: {
        random: 0.5, maze: 0.9, bloom: 0.9, circuit: 0.75, traces: 0.75,
        islands: 0.75, waves: 0.75, structured: 0.9, kaleidoscope: 0.75,
        organic: 0.75, geometric: 0.9, worms: 0.75, microbes: 0.75,
        specimens: 0.75,
        regions: 0.85,
      },
      layoutWeights: {
        random: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          bands: 1,
          spokes: 1,
          'clustered-noise': 1,
          marble: 1,
          cracks: 1,
        },
        // Non-organic layouts, cracks most of all (river-like channels).
        maze: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 2,
          diamond: 1,
          rings: 1,
          bands: 2,
          spokes: 1,
          'clustered-noise': 0,
          marble: 0,
          cracks: 3,
        },
        // Centred shapes, rings, and bands, which share the picture's symmetry
        // (axis-aligned bands, `layoutRanges`).
        geometric: {
          line: 0,
          band: 1,
          wave: 0,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 2,
          bands: 1,
          spokes: 0,
          'clustered-noise': 0,
          marble: 0,
          cracks: 0,
        },
        // Any layout: a bloom fills what it reaches. Radial layouts let it cross
        // concentric rule boundaries, and cracks grow it like a river.
        bloom: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 2,
          bands: 2,
          spokes: 2,
          'clustered-noise': 1,
          marble: 1,
          cracks: 3,
        },
        // Straight, rectangular layouts and cracks read as a circuit board (layout
        // survey: bands, rectangles, diamonds, and cracks held two patterned,
        // distinct regions most often; marble and clustered noise least).
        circuit: {
          line: 1,
          band: 2,
          wave: 0,
          ellipse: 1,
          rectangle: 2,
          diamond: 2,
          rings: 1,
          bands: 2,
          spokes: 1,
          'clustered-noise': 0,
          marble: 0,
          cracks: 2,
        },
        // Large divisions and areas, so trails have room to run; fine repeats and
        // cracks chop them (layout survey: thin repeats and cracks most often
        // left one region empty).
        traces: {
          line: 2,
          band: 1,
          wave: 1,
          ellipse: 2,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          bands: 0,
          spokes: 0,
          'clustered-noise': 1,
          marble: 1,
          cracks: 0,
        },
        // Organic layouts, as for Organic.
        islands: {
          line: 0,
          band: 0,
          wave: 2,
          ellipse: 1,
          rectangle: 0,
          diamond: 0,
          rings: 1,
          bands: 0,
          spokes: 0,
          'clustered-noise': 3,
          marble: 3,
          cracks: 3,
        },
        // Organic layouts, as for Organic.
        waves: {
          line: 0,
          band: 0,
          wave: 2,
          ellipse: 1,
          rectangle: 0,
          diamond: 0,
          rings: 1,
          bands: 0,
          spokes: 0,
          'clustered-noise': 3,
          marble: 3,
          cracks: 3,
        },
        // Room to crawl: areas, waves, bands, and spokes; rings and cracks cut
        // worms short (layout survey: 1-2 of 12 cracks and rings boards held both
        // regions distinct).
        worms: {
          line: 1,
          band: 1,
          wave: 2,
          ellipse: 2,
          rectangle: 2,
          diamond: 1,
          rings: 0,
          bands: 2,
          spokes: 2,
          'clustered-noise': 1,
          marble: 1,
          cracks: 0,
        },
        // Organic layouts, as for Organic.
        microbes: {
          line: 0,
          band: 0,
          wave: 2,
          ellipse: 1,
          rectangle: 0,
          diamond: 0,
          rings: 1,
          bands: 0,
          spokes: 0,
          'clustered-noise': 3,
          marble: 3,
          cracks: 3,
        },
        specimens: {
          line: 1,
          band: 1,
          wave: 1,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          bands: 1,
          spokes: 1,
          'clustered-noise': 1,
          marble: 1,
          cracks: 1,
        },
        // Centred, non-organic layouts, repeats first.
        structured: {
          line: 1,
          band: 1,
          wave: 0,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 2,
          bands: 2,
          spokes: 2,
          'clustered-noise': 0,
          marble: 0,
          cracks: 0,
        },
        // Only layouts that are mirror-symmetric about the centre (axis-aligned
        // bands and mirrored spokes, `layoutRanges`).
        kaleidoscope: {
          line: 0,
          band: 1,
          wave: 0,
          ellipse: 1,
          rectangle: 1,
          diamond: 1,
          rings: 1,
          bands: 1,
          spokes: 1,
          'clustered-noise': 0,
          marble: 0,
          cracks: 0,
        },
        // Organic layouts first, with soft waves, ellipses, and rings; no
        // straight or angular cuts.
        organic: {
          line: 0,
          band: 0,
          wave: 2,
          ellipse: 1,
          rectangle: 0,
          diamond: 0,
          rings: 1,
          bands: 0,
          spokes: 0,
          'clustered-noise': 3,
          marble: 3,
          cracks: 3,
        },
        // Corona's sun is a small circle (equalAreaChance, equalAreaSideRange).
        regions: {
          line: 0,
          band: 0,
          wave: 0,
          ellipse: 1,
          rectangle: 0,
          diamond: 0,
          rings: 0,
          bands: 0,
          spokes: 0,
          'clustered-noise': 0,
          marble: 0,
          cracks: 0,
        },
      },
      // Narrower general-roll ranges, which keep Geometric and Kaleidoscope
      // layouts symmetric; other focuses keep the general ones
      // (regionRandomizer.ts). Layout survey: crack size (Maze, Bloom) and
      // ring or band spacing (centred focuses) made no consistent difference.
      layoutRanges: {
        geometric: { axisAngles: [0, 90] },
        kaleidoscope: { axisAngles: [0, 90], mirroredSpokes: true },
      },
    },
    // Corona, Rivers, Coast, Mirror, and Mandala; Tree Rings, Wedges, Veins,
    // and Shoreline were surveyed and left out (behaviour survey, Region
    // pairing survey).
    regionPairing: {
      weights: { corona: 0.2, rivers: 0.2, coast: 0.2, mirror: 0.2, mandala: 0.2 },
      pairings: {
        corona: {
          insideRole: 'regions',
          outsideRole: 'corona-outside',
          look: 'surface',
          compositionWeights: CORONA_COMPOSITION_WEIGHTS,
          familyStrategyWeights: CORONA_FAMILY_STRATEGY_WEIGHTS,
        },
        rivers: {
          insideRole: 'rivers-inside',
          outsideRole: 'rivers-outside',
          look: 'rivers',
          compositionWeights: RIVERS_COMPOSITION_WEIGHTS,
          familyStrategyWeights: RIVERS_FAMILY_STRATEGY_WEIGHTS,
        },
        // Islands' look and coastal-map presets suit land against water.
        coast: {
          insideRole: 'coast-land',
          outsideRole: 'coast-sea',
          look: 'matched',
          compositionWeights: ISLANDS_COMPOSITION_WEIGHTS,
          familyStrategyWeights: COAST_FAMILY_STRATEGY_WEIGHTS,
          presetChance: 0.4,
          presetBoosts: {
            'ocean-current-family': 2,
            'coastal-map': 48, 'tropical-coast': 48, 'arid-coast': 48, 'arctic-coast': 48,
          },
        },
        // Region B runs Region A's opposite, so the two read as negatives of
        // each other with a seam that never settles; matched layers keep both
        // sides in Base or both in Age. Recipes only: presets bring their own
        // gradients.
        mirror: {
          insideRole: 'mirror-inside',
          outsideRole: 'opposite',
          look: 'matched',
          compositionWeights: MIRROR_COMPOSITION_WEIGHTS,
          familyStrategyWeights: MIRROR_FAMILY_STRATEGY_WEIGHTS,
          presetChance: 0,
        },
        // A picture grows from the centre across symmetric rings and
        // changes texture at each one, carried by its partner rule through
        // every other ring (mandalaRulePairs.ts). Matched layers let the
        // texture alone draw the rings, with Geometric's recipes and
        // presets; now and then Region B complements Region A's layers.
        mandala: {
          insideRole: 'mandala-inside',
          outsideRole: 'mandala-outside',
          look: 'matched',
          compositionWeights: MANDALA_COMPOSITION_WEIGHTS,
          familyStrategyWeights: GEOMETRIC_FAMILY_STRATEGY_WEIGHTS,
          presetChance: 0.2,
          presetBoosts: { cga: 2, 'light-grid': 2, 'spectrum-plasma': 2 },
          rulePairs: MANDALA_RULE_PAIRS,
          regionBContrast: MANDALA_REGION_B_CONTRAST,
        },
      },
      coast: {
        islandChance: 0.5,
        islandDensityRange: [0.3, 0.45],
        islandScaleRange: [0.14, 0.3],
        islandDetailRange: [0.4, 0.8],
        // Sharp coasts alone all felt alike: long ones keep the amplitude over
        // about twice the wavelength (broad sweeps), gentle ones keep the
        // wavelength with little amplitude (a nearly straight, rippled shore).
        coastWaveShapes: {
          sharp: { weight: 0.5, amplitudeRange: [0.1, 0.3], wavelengthRange: [0.35, 0.65] },
          long: { weight: 0.3, amplitudeRange: [0.1, 0.3], wavelengthRange: [0.9, 1.4] },
          gentle: { weight: 0.2, amplitudeRange: [0.04, 0.08], wavelengthRange: [0.35, 0.65] },
        },
        coastPositionRange: [-0.2, 0.2],
        // A plain sine coastline reads as artificial; harmonics give it bays
        // and headlands.
        coastUnevennessRange: [0.6, 1],
        seedDensity: 75,
      },
      // River survey: fine cracks (scale 0.2) stalled nearly every river;
      // scales 0.3-0.4 at thickness 0.12-0.14 filled.
      rivers: {
        crackScaleRange: [0.3, 0.4],
        crackThicknessRange: [0.11, 0.15],
        crackIrregularityRange: [0.5, 0.9],
        springSizeRange: [7, 9],
        springDensity: 50,
        springTargetRange: [0.3, 0.7],
        springDepth: 0.5,
        lavaRecipes: ['ember', 'afterimage'],
        // Lava rivers came from the lava recipes alone (about 18% of Rivers
        // rolls: Ember or Afterimage, then 75%); presets on 15% bring them
        // to about 30%, half in the Lava specimen's presets.
        lavaPresetChance: 0.15,
        lavaPresetIds: ['lava', 'magma', 'cooling-flow'],
        overgrowthRuleIds: ['coral', 'slow-blob', 'shoots-and-roots'],
      },
      // Mirror survey: a shared 35% noise seed settles the same as one
      // inverted in Region B by step 50; an empty Region B left stripes from
      // the grid edges for hundreds of steps.
      mirror: {
        lineChance: 0.4,
        positionRange: [-0.15, 0.15],
        waveAmplitudeRange: [0.1, 0.3],
        wavelengthRange: [0.4, 1.2],
        waveUnevennessRange: [0.6, 1],
        seedDensity: 35,
      },
      // Rings 12 cells wide on a 141-row grid (a 0.17 period) crossed several
      // rings before the picture met the grid edge.
      mandala: {
        spacingRange: [0.12, 0.24],
        shapeWeights: {
          circle: 0.2,
          square: 0.25,
          diamond: 0.25,
          'horizontal-bands': 0.15,
          'vertical-bands': 0.15,
        },
      },
    },
    // Specimens' staging (the specimens and their looks live in
    // constants/specimens.ts). Specimens never runs with regions on, a kept
    // rule no specimen uses, or a kept seed that is not a specimen
    // (specimenRandomizer.ts).
    specimens: {
      edgeMarginRange: [0.02, 0.06],
      minimumEdgeMargin: 4,
      // A specimen is small, so stamps mostly vary its still parts' ages.
      ageStampWeights: {
        none: 2, random: 1, radial: 1, 'smooth-noise': 0, horizontal: 0,
        vertical: 0, diagonal: 0, angular: 0, pattern: 0,
      },
    },
    seed: {
      // Every eligible preset gets its pattern's weight, preserving catalog-size bias.
      presetWeightByPattern: {
        noise: 1, lines: 1, lattice: 1, shape: 1, spokes: 1, contours: 1,
      },
      ageStampWeights: EVEN_AGE_STAMP_WEIGHTS,
      ageStampRamp: AGE_STAMP_RAMP_ROLL,
      mutationChance: 0.5,
      region: {
        fullSizeChance: 0.5,
        largestSquareChanceWithinFullSize: 0.25,
        squareChanceWithinBounded: 0.75,
        offsetChanceWithinBounded: 0.25,
      },
      // Rules that birth from three neighbours stall from small or square
      // boxes far more often: wide boxes 12-17 cells tall grew 99% of the
      // time from Bloom's growth seeds, boxes 4-7 cells 78% (Bloom survey).
      bloom: {
        regionSideRange: [0.05, 0.12],
        regionAspectRange: [1.5, 2.5],
        minimumRegionSide: 8,
        pointSeedChance: 0.4,
      },
      // Organic microbe survey (320x180, 1,000 steps): one specimen, noise in
      // a centred box 24-40% of the shorter side, grows one colony Microbes'
      // scattered clusters never show: Bacteria a petri-dish colony with
      // growth rings (55%), Dance a round spreading colony (55%), Amoeba a
      // lone amoeba that wanders and slowly shrinks (55%), and Diamoeba one
      // solid diamond (70%). On Organic's clustered presets Amoeba grew a
      // slime-mould network (all three) and Diamoeba large rounded plates
      // (Cloud Gaps only); Dance thinned out or died on them, Bacteria
      // flooded the grid within 300 steps, and inverted seeds flooded
      // Bacteria and Diamoeba, so densities flip with inversion.
      organic: {
        ageStamp: ORGANIC_AGE_STAMP,
        microbeSeeds: {
          amoeba: {
            clusterChance: 0.6,
            clusterPresetIds: ['soft-clusters', 'large-islands', 'cloud-gaps'],
            specimenDensityRange: [50, 60],
          },
          dance: { clusterChance: 0, clusterPresetIds: [], specimenDensityRange: [50, 60] },
          bacteria: { clusterChance: 0, clusterPresetIds: [], specimenDensityRange: [50, 60] },
          diamoeba: {
            clusterChance: 0.5,
            clusterPresetIds: ['cloud-gaps'],
            specimenDensityRange: [65, 75],
          },
        },
        specimenSideRange: [0.24, 0.4],
        shapedSeedChance: 0.4,
      },
      kaleidoscope: {
        ageStampWeights: {
          none: 0.5, radial: 0.5, random: 0, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
        // Kaleidoscope box survey: seeds at 40% and 60% scale grew a crisp
        // picture or a mandala under 91-94% of Geometric's rules on every
        // preset, against 53-94% on the full grid (0% for the filled
        // ellipse, which then covers the grid), and leave room to grow.
        boxSeedChance: 0.5,
        boxScaleRange: [0.35, 0.65],
      },
      // Any seed touching the circle grows the sun; a small centred one
      // builds it from within before life spreads outside; a circle the size
      // of the sun starts it whole, so the life outside meets a full rim.
      regions: {
        // The circle is solid: outlines and concentric rings left gaps inside
        // the sun, and rings sometimes woke no life outside under maze rules.
        seedKindWeights: { any: 0.4, centred: 0.25, circle: 0.35 },
        // B3 rules starve on a diagonal line (2 neighbours beside it), and
        // a single frame that encloses the sun never reaches it (Membrane is
        // a warped frame).
        skippedPresetIds: ['single-diagonal'],
        outlinePresetIds: ['rectangle-frame', 'diamond-frame', 'ellipse-frame', 'membrane'],
        // A solid block's inner cells have 8 neighbours and its edge cells 5,
        // so S5678 holds it: B3456/S235678/C9 and the Bursts outside kept
        // any dense seed outside the sun and grew it into a second sun.
        solidBlockSurvival: [5, 6, 7, 8],
        // Boiling suns fill only from noise covering the circle (boiling
        // survey: every boiling rule within 1-18 steps from 30-70% noise in
        // the sun's box, where a solid circle stalled 5 of 12 and Bloom's
        // small seed 6 of 12). The box's corners fall outside the sun, where
        // loose noise dissolves even under a solid-block outside rule.
        boilingSeedPresetIds: ['balanced-random', 'dense-random'],
        boilingSolidBlockSeedPresetIds: ['balanced-random'],
        // A solid sun starts with every cell the same age; random ages
        // speckle it and radial ones ring it, which shows best under a
        // looped Age (left to the roll).
        circleAgeStampWeights: {
          none: 0, random: 0.5, radial: 0.5, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
      },
      // Structured seed survey (9 Geometric presets, 30 generated Geometric
      // rules, and 20 other presets on 80 seeds): under Geometric rules,
      // outlines 1-6 cells thick grew a crisp picture or a mandala 90-94% of
      // the time, nested rectangles 91% at gaps of 10 or more (72% at 4),
      // nested diamonds 83% (mostly mandalas), checkerboards 61-80%, meshes
      // 24-48 apart 57-71%, and bars 40-60% plus regular stripes. Thickness
      // barely mattered. Nested ellipses churned into noise half the time, so
      // they are left out. Other presets did no worse on these seeds.
      structured: {
        variedSeedChance: 0.5,
        variedKindWeights: {
          outline: 0.25, nested: 0.2, nestedDiamond: 0.05, bars: 0.2, mesh: 0.15, checker: 0.15,
        },
        outlineThicknessRange: [1, 6],
        nestedThicknessRange: [1, 4],
        nestedGapRange: [8, 24],
        barThicknessRange: [1, 6],
        barSpacingRange: [6, 40],
        meshThicknessRange: [1, 3],
        meshSpacingRange: [24, 48],
        checkerSizeRange: [4, 12],
      },
      // Islands survey (22 rules on 65 seeds, 257x145, 4,000 steps): domain
      // rules coarsen any balanced seed into a few large islands that round
      // off and shrink, since the dead grid edge slowly eats land. At step
      // 1,000 one side was gone on 71% of seeds with 42% land, 36% at 46%,
      // 10% at 50%, and none at 58-65%; coarse noise held both sides longer
      // than fine. Rings and nested rectangles grew symmetric island chains
      // and never lost a side by step 1,000; Anneal froze on a checkerboard,
      // which Day & Night broke into islands; bars and spokes mostly died.
      // SediMental grows octagonal islands that collect sediment (SediMental
      // survey, 385x217, 3,000 steps): at scales 3-6 they merged into one mass
      // over 70-90% of the grid within 250 steps, and at scale 1 they died
      // under 36% land or merged above it. At scales 14-40 and 28-40% land,
      // land stayed at 20-50% of the grid in many islands (no piece over a
      // third of the land); at 44% and up even coarse noise merged in time.
      // Through the store at scales 14-40, rolls merged into one mass by step
      // 1,000 on 0 of 18 at 28-31% land, 6 of 33 at 32-37%, 4 of 11 at 38-40%.
      // At 385x217 (Islands scale survey), fine noise (scales 1-3) at 50-58%
      // land merged into one blob within 500 steps on most domain rules,
      // while 58-70% land at scales of 6 and up kept many islands and lakes;
      // Anneal froze at once on any rectangular seed (rectangles,
      // checkerboards, bars), so it takes rings. With land under half, domain
      // rules make archipelagos (sparse-island survey, 385x217, 3,000 steps):
      // at 42-48% density (33-49% land) and scales 16-48, Anneal and Day &
      // Night kept three or more islands in one sea through step 2,000 and
      // often 3,000; under 42% land was gone by 2,000-3,000, scale 12 or 50%
      // merged into one or two bodies, and scale 72 left one or two islands.
      islands: {
        ageStamp: ISLANDS_AGE_STAMP,
        smallIslandRuleIds: ['sedimental'],
        smallDensityRange: [28, 36],
        smallScaleRange: [14, 40],
        sparseIslandChance: 0.5,
        sparseDensityRange: [42, 48],
        sparseScaleRange: [16, 48],
        largeDensityRange: [58, 70],
        largeScaleMin: 6,
        largeScaleShareMax: 1 / 3,
        shapeChance: 0.15,
        shapeKinds: ['rings', 'nested'],
        // Warp and Contours seed survey (385x217, Anneal, Day & Night, and
        // Holstein, three trials, 2,000 steps; a run passes when it is not
        // frozen at step 100, land is 15-85%, and two or more islands or
        // seas remain): Terraces passed 8 of 9 (Anneal: a few large
        // continents with lakes), wide Contour Bands 7 of 9 (Anneal:
        // crescent islands), and warped 16-cell rings (warp 12/25) 8 of 9
        // (Anneal: concentric organic rings; Day & Night merged them into one
        // island), against 5 of 9 for archipelago noise and 6 of 9 for plain
        // rings. Default Contour Bands left too little land (5 of 9), and
        // thinner warped rings merged under Day & Night and Holstein.
        ruleShapeKinds: {
          anneal: ['rings', 'warpedRings'],
          'day-and-night': ['rings', 'nested', 'checker'],
        },
        bandSizeRange: [6, 16],
        checkerSizeRange: [16, 32],
        warpedRingBandSizeRange: [12, 16],
        warpedRingAmount: 12,
        warpedRingSize: 25,
        contourChance: 0.2,
        contourBandLevels: 3,
        contourBandWidth: 50,
        contourBandScaleShare: 0.5,
      },
      // Worm seed survey (384x216, three trials, steps 500 and 1,000): Star
      // Wars kept the longest worms from 8-12% noise (mean 80-100 cells)
      // and thinned out to a few short ones from 4%; Sticks and the long-worm
      // profile (B2/S3456 with 7 or 8, 6-8 states) grew worms from 8-16% and
      // knotted into networks from 34%; Incredible Machines grew most from
      // 24-34% and nearly died from 4-8%; Worms and Rake crawl at any
      // density. Caterpillar seed survey (the app's noise, density 4-25%,
      // scale 1-8, full grid or a centred box of half its area, three
      // trials, 1,000 steps): fine noise only churned, while 4-12% at scale
      // 3-6 left a few sparse clusters that grew long striped caterpillars
      // with right-angle turns (2-5 per 10,000 cells, 60-200 cells long,
      // over 80% of live cells); half-area boxes grew about half as many.
      worms: {
        ruleSeeds: {
          'star-wars': { densityRange: [8, 14] },
          sticks: { densityRange: [8, 16] },
          'incredible-machines': { densityRange: [22, 34] },
          caterpillars: {
            densityRange: [5, 10],
            scaleRange: [3, 6],
            halfAreaChance: 0.5,
          },
          worms: { densityRange: [16, 58] },
          rake: { densityRange: [16, 58] },
        },
        crawlerSeed: { densityRange: [16, 58] },
        longSeed: { densityRange: [8, 14] },
      },
      // Microbe seed survey (the app's noise, density 10-55%, scale 1-10,
      // full grid, 320x180, steps 300 and 1,000): a few clusters of noise
      // keep separate bodies where fine noise floods or dies. Amoeba kept
      // roaming colonies from about 30% at scale 6-10; Dance from 45-55% at
      // scale 10, merging by step 1,000; Bacteria's colonies always grow
      // and merge, from 15-20% at scale 3-6; Diamoeba died below about 35%
      // and grew a few solid amoebas from 35% at scale 3; Lava and Walled
      // Cities held 1-3 cells per 10,000 from 25-30% at scale 6-10; Gems
      // from 15-20% at scale 10. The microbes profile's walled cells held
      // from 22-28% at scale 8 (81% of rolls) and merged from 35%.
      microbes: {
        ruleSeeds: {
          amoeba: { densityRange: [28, 34], scaleRange: [6, 10] },
          dance: { densityRange: [45, 55], scaleRange: [8, 10] },
          bacteria: { densityRange: [15, 20], scaleRange: [3, 6] },
          diamoeba: { densityRange: [35, 40], scaleRange: [3, 5] },
          lava: { densityRange: [25, 30], scaleRange: [6, 10] },
          'walled-cities': { densityRange: [25, 30], scaleRange: [6, 10] },
          gems: { densityRange: [15, 20], scaleRange: [9, 10] },
        },
        proceduralSeed: { densityRange: [22, 28], scaleRange: [6, 10] },
      },
      // One tiny centred shape. Diamonds and octagons need one 3+ cells wide
      // on odd sides, and never grew from a single cell or a 2x2 block; on
      // even sides 4-cell shapes stalled octagons, Bloomerang, and
      // ThrillGrill, so an even side takes 6 or 8 (geometric survey).
      // Carpets grow from any of them, a single cell included. A stamp on a
      // few seed cells is gone after the first step.
      // Large centred seeds 1 cell thick grew a crisp picture or a mandala as
      // often (geometric large-seed survey): rectangle and diamond outlines
      // 85-96% (smaller ones crisper), nested rectangles 87-90%, a mesh in a
      // centred box 94%. Nested diamonds and ellipses churned into fine
      // noise, ellipse outlines read as rings, and full-grid meshes tile the
      // grid like wallpaper, so none of them is used in the shared mix.
      // Circuit Genesis grew crisp pictures from every vertical or
      // horizontal seed (Circuit Genesis seed survey): single lines, bars
      // across the grid or in a box, a centre cross, meshes 32-64 apart,
      // rectangle outlines, and nested rectangles. Large diamonds turn busy.
      geometric: {
        pointSeedChance: 0.35,
        shapeSides: [3, 5, 7],
        evenGridShapeSides: [5, 7],
        ageStampWeights: {
          none: 1, radial: 0, random: 0, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
        seedKindWeights: {
          tiny: 0.5, outline: 0.3, nested: 0.1, boxMesh: 0.1, gridMesh: 0, lines: 0,
        },
        ruleSeeds: {
          // Large seeds kill 9:43 at Knight, churn B23/S0145678/C8 into
          // noise, leave Gnarl as sparse dots, and break up Fredkin's and
          // Replicator's copies.
          '9-43-at-knight': TINY_GEOMETRIC_SEEDS,
          'b23-s0145678-c8': TINY_GEOMETRIC_SEEDS,
          fredkin: TINY_GEOMETRIC_SEEDS,
          gnarl: TINY_GEOMETRIC_SEEDS,
          replicator: TINY_GEOMETRIC_SEEDS,
          'circuit-genesis': {
            kindWeights: {
              tiny: 0.15, outline: 0.15, nested: 0.15, boxMesh: 0.1, gridMesh: 0.15, lines: 0.3,
            },
            outlineShapes: ['rectangle'],
          },
        },
        outlineScaleRange: [0.25, 0.8],
        outlineSquareChance: 0.3,
        nestedGapRange: [0.05, 0.14],
        barSpacingRange: [0.07, 0.3],
        gridMeshSpacingRange: [0.15, 0.3],
        boxSpacingRange: [0.09, 0.15],
        boxScaleRange: [0.4, 0.7],
      },
      // Maze rules grow from small seeds like blooms, so some rolls show a
      // maze spreading from anywhere on the grid rather than one that is
      // already there.
      maze: {
        smallSeedChance: 0.4,
        smallSeedCentredChance: 0.5,
        smallSeedOffsetRange: 0.8,
      },
    },
  },
  '3d': {
    // Random, each Form, and each Pattern (Crystal, Bursts, Fractals) come up
    // one Randomize in seven where all are supported.
    anyFocusGroupWeights: { random: 1, form: 3, pattern: 3 },
    visual: {
      // Random draws everything at even weights, independently of the rule
      // and seed; focus-free picks (shuffles) use these weights too.
      compositionWeights: {
        random: {
          'base-only': 1,
          age: 1,
          refractory: 1,
          trails: 1,
          'age-refractory': 1,
          'age-trails': 1,
          'refractory-trails': 1,
          'all-layers': 1,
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
        // Kaleidoscope: every composition, leaning toward layered pictures.
        kaleidoscope: {
          'base-only': 5,
          age: 15,
          refractory: 8,
          trails: 10,
          'age-refractory': 15,
          'age-trails': 17,
          'refractory-trails': 10,
          'all-layers': 20,
        },
        // Organic: both sides coloured.
        organic: {
          'base-only': 0,
          age: 20,
          refractory: 0,
          trails: 15,
          'age-refractory': 10,
          'age-trails': 25,
          'refractory-trails': 10,
          'all-layers': 20,
        },
        // Crystal rules are binary and nothing dies, so age carries the
        // picture: growth rings from the seed outward.
        crystal: {
          'base-only': 0,
          age: 40,
          refractory: 0,
          trails: 0,
          'age-refractory': 25,
          'age-trails': 10,
          'refractory-trails': 0,
          'all-layers': 25,
        },
        // A burst leaves up to nine tenths of the volume refractory, and
        // trails mark nearly every cell it reached, so those layers draw a
        // solid block; alive cells carry the picture. The refractory layer
        // still shows now and then as an afterglow that fades between bursts.
        bursts: {
          'base-only': 15,
          age: 65,
          refractory: 0,
          trails: 0,
          'age-refractory': 20,
          'age-trails': 0,
          'refractory-trails': 0,
          'all-layers': 0,
        },
        // Parity rules replace nearly every alive cell each step, so alone
        // they strobe; short trails (Fractals' trail lengths) hold the last
        // few steps and show the fractal as a steadier shape. Binary rules
        // have no refractory layer.
        fractals: {
          'base-only': 5,
          age: 10,
          refractory: 0,
          trails: 30,
          'age-refractory': 0,
          'age-trails': 55,
          'refractory-trails': 0,
          'all-layers': 0,
        },
      },
      familyStrategyWeights: {
        // Random rolls leave out Scan and Contour, as in 2D.
        random: {
          cycle: 1,
          'rise-fall': 1,
          'flare-echo': 1,
          'loop-fade': 1,
          'burn-in': 1,
          divergence: 1,
          polarity: 1,
          heatmap: 1,
          plasma: 1,
          scan: 0,
          contour: 0,
          wake: 1,
          afterimage: 1,
          terrace: 1,
          tide: 1,
          ember: 1,
        },
        // Crisp sweeps first: Rise/Fall, Terrace steps, Divergence, and the
        // tonal ramps; Contour draws hard lines. Looping styles stay rare.
        structured: {
          cycle: 0.03,
          'rise-fall': 0.2,
          'flare-echo': 0.02,
          'loop-fade': 0.03,
          'burn-in': 0.08,
          divergence: 0.16,
          polarity: 0.12,
          heatmap: 0.12,
          plasma: 0,
          scan: 0,
          contour: 0.08,
          wake: 0,
          afterimage: 0,
          terrace: 0.16,
          tide: 0,
          ember: 0,
        },
        kaleidoscope: {
          cycle: 0.1,
          'rise-fall': 0.1,
          'flare-echo': 0.08,
          'loop-fade': 0.08,
          'burn-in': 0.07,
          divergence: 0.09,
          polarity: 0.08,
          heatmap: 0.06,
          plasma: 0.06,
          scan: 0,
          contour: 0,
          wake: 0.05,
          afterimage: 0.04,
          terrace: 0.08,
          tide: 0.06,
          ember: 0.05,
        },
        // Smooth, looping styles first (Plasma, Loop/Fade, Tide, Cycle).
        organic: {
          cycle: 0.14,
          'rise-fall': 0.07,
          'flare-echo': 0.07,
          'loop-fade': 0.16,
          'burn-in': 0.07,
          divergence: 0.04,
          polarity: 0.02,
          heatmap: 0.02,
          plasma: 0.16,
          scan: 0,
          contour: 0,
          wake: 0,
          afterimage: 0.03,
          terrace: 0,
          tide: 0.16,
          ember: 0.06,
        },
        // Mostly looping age, so growth rings repeat across a grown crystal,
        // as in 2D Maze; a grown crystal holds still, so Contour draws its
        // growth lines and Scan sweeps it.
        crystal: {
          cycle: 0.2,
          'rise-fall': 0.04,
          'flare-echo': 0,
          'loop-fade': 0.18,
          'burn-in': 0.06,
          divergence: 0.04,
          polarity: 0.02,
          heatmap: 0.02,
          plasma: 0.08,
          scan: 0.1,
          contour: 0.14,
          wake: 0.05,
          afterimage: 0,
          terrace: 0.05,
          tide: 0.02,
          ember: 0,
        },
        // Each burst is born at once, so age colours how far a burst has
        // spread and how long its embers have lasted: flaring styles, Ember's
        // burn-out, and Wake's halo behind the spreading shell lead. Bursts
        // never show trails, so the trail-led recipes (Burn-in, Afterimage)
        // stay out.
        bursts: {
          cycle: 0.06,
          'rise-fall': 0.1,
          'flare-echo': 0.2,
          'loop-fade': 0.06,
          'burn-in': 0,
          divergence: 0.06,
          polarity: 0.05,
          heatmap: 0.05,
          plasma: 0.06,
          scan: 0,
          contour: 0,
          wake: 0.17,
          afterimage: 0,
          terrace: 0,
          tide: 0,
          ember: 0.19,
        },
        // Trails colour how recently each cell was alive; echoing and fading
        // styles lead, Afterimage among them.
        fractals: {
          cycle: 0.08,
          'rise-fall': 0.12,
          'flare-echo': 0.2,
          'loop-fade': 0.12,
          'burn-in': 0.08,
          divergence: 0.04,
          polarity: 0.02,
          heatmap: 0.02,
          plasma: 0.08,
          scan: 0,
          contour: 0,
          wake: 0,
          afterimage: 0.14,
          terrace: 0,
          tide: 0,
          ember: 0.1,
        },
      },
      recipeShuffleWeights: {
        cycle: 1,
        'rise-fall': 1,
        'flare-echo': 1,
        'loop-fade': 1,
        'burn-in': 1,
        divergence: 1,
        polarity: 1,
        heatmap: 1,
        plasma: 1,
        scan: 1,
        contour: 1,
        wake: 1,
        afterimage: 1,
        terrace: 1,
        tide: 1,
        ember: 1,
      },
      // Global and Visual section rolls apply a preset now and then; Random
      // less often.
      presetChance: {
        random: 0.1, structured: 0.2, kaleidoscope: 0.2, organic: 0.2,
        crystal: 0.2, bursts: 0.2, fractals: 0.2,
      },
      // Presets that suit a focus beyond their recipe's weight.
      presetBoosts: {
        random: {},
        structured: { 'handheld-green': 2, 'twin-portals': 2 },
        kaleidoscope: { cga: 2, 'spectrum-plasma': 2 },
        organic: { 'ocean-current-family': 2, vaporwave: 2 },
        crystal: { 'light-grid': 2, 'handheld-green': 2 },
        bursts: { ember: 2, 'starburst-echo': 2 },
        fractals: { ghost: 2 },
      },
      // Age and Trails style weights for their Any shuffles.
      ageArchetypeWeights: {
        rise: 0.2, fade: 0.2, ring: 0.1, shift: 0.1, pulse: 0.25,
        streak: 0.15, flow: 0.2,
      },
      refractoryArchetypeWeights: { detour: 0.42, dip: 0.33, settle: 0.25 },
      trailsArchetypeWeights: {
        rise: 0.12, fade: 0.4, ring: 0.1, shift: 0.12, pulse: 0.2,
        streak: 0.12, flow: 0.08,
      },
      afterRefractoryChance: {
        random: 0.5, structured: 1, kaleidoscope: 0.65, organic: 0.65,
        crystal: 0.65, bursts: 0.65,
        // Binary rules: trails start at death.
        fractals: 0,
      },
    },
    rule: {
      sourceWeights: {
        random: { curated: 1, variation: 1, procedural: 1 },
        // The Forms shape seeds and visuals, not rules; their mix favours
        // presets so the form shows on rules that hold together.
        structured: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        kaleidoscope: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        organic: { curated: 0.55, variation: 0.3, procedural: 0.15 },
        // Six presets carry the look; the crystal-growth generator writes
        // the same family, so it gets most rolls. Variations are untested
        // and off.
        crystal: { curated: 0.3, variation: 0, procedural: 0.7 },
        // The bursts generator writes the surveyed family; Variations are
        // untested and off.
        bursts: { curated: 0.3, variation: 0, procedural: 0.7 },
        // The fractal generator writes the same four parity rules the presets
        // hold; Variations break linearity and are off.
        fractals: { curated: 0.5, variation: 0, procedural: 0.5 },
      },
      neighborhoodWeights: {
        random: { 'von-neumann-6': 1, 'moore-26': 1 },
        structured: { 'von-neumann-6': 1, 'moore-26': 1 },
        kaleidoscope: { 'von-neumann-6': 1, 'moore-26': 1 },
        organic: { 'von-neumann-6': 1, 'moore-26': 1 },
        // Moore 26 growth fronts are cubic: its crystals are textured cubes
        // that keep churning.
        crystal: { 'von-neumann-6': 1, 'moore-26': 0 },
        // Both burst; Moore 26 has the wider family.
        bursts: { 'von-neumann-6': 1, 'moore-26': 2 },
        // Von Neumann 6 fractals are sparser and flash less.
        fractals: { 'von-neumann-6': 1, 'moore-26': 1 },
      },
      stateFamilyWeights: {
        random: { binary: 1, generations: 1 },
        structured: { binary: 0.6, generations: 0.4 },
        kaleidoscope: { binary: 0.6, generations: 0.4 },
        organic: { binary: 0.6, generations: 0.4 },
        // Grown cells must hold; Generations cells decay.
        crystal: { binary: 1, generations: 0 },
        // Refractory states are the pause between bursts.
        bursts: { binary: 0, generations: 1 },
        // Refractory states break the parity rules' linearity, and with it
        // the loop.
        fractals: { binary: 1, generations: 0 },
      },
      stateCountBandWeights: {
        random: { short: 1, medium: 1, long: 1 },
        structured: { short: 0.68, medium: 0.24, long: 0.08 },
        kaleidoscope: { short: 0.68, medium: 0.24, long: 0.08 },
        organic: { short: 0.68, medium: 0.24, long: 0.08 },
        // Unused: Crystal rules are binary.
        crystal: { short: 0.68, medium: 0.24, long: 0.08 },
        // 25 to 64 states: one burst every 30 to 70 steps. Below about 16
        // the volume churns instead of bursting.
        bursts: { short: 0, medium: 0, long: 1 },
        // Unused: Fractals rules are binary.
        fractals: { short: 0.68, medium: 0.24, long: 0.08 },
      },
      proceduralProfileWeights: {
        random: VOLUME_OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        structured: VOLUME_OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        kaleidoscope: VOLUME_OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        organic: VOLUME_OPEN_PROCEDURAL_PROFILE_WEIGHTS,
        crystal: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0, domain: 0,
          phoenix: 0, parity: 0, crystal: 0, filament: 0, cloud: 0, unshaped: 0,
          'crystal-growth': 1, bursts: 0, fractal: 0,
        },
        bursts: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0, domain: 0,
          phoenix: 0, parity: 0, crystal: 0, filament: 0, cloud: 0, unshaped: 0,
          'crystal-growth': 0, bursts: 1, fractal: 0,
        },
        fractals: {
          balanced: 0, maze: 0, bloom: 0, 'sparse-geometry': 0, domain: 0,
          phoenix: 0, parity: 0, crystal: 0, filament: 0, cloud: 0, unshaped: 0,
          'crystal-growth': 0, bursts: 0, fractal: 1,
        },
      },
      // Every preset with the domain research profile also has another one.
      variationProfileWeights: {
        balanced: 1, maze: 1, bloom: 1, 'sparse-geometry': 1,
        domain: 0, phoenix: 1, parity: 1, crystal: 1, filament: 1, cloud: 1,
      },
    },
    seed: {
      presetWeightByPattern: { noise: 1, 'plane-bands': 1, lattice: 1, shape: 1 },
      ageStampWeights: EVEN_AGE_STAMP_WEIGHTS,
      ageStampRamp: AGE_STAMP_RAMP_ROLL,
      mutationChance: 0.5,
      region: {
        fullSizeChance: 0.5,
        sharedScaleChanceWithinBounded: 0.65,
        offsetChanceWithinBounded: 0.25,
      },
      kaleidoscope: {
        ageStampWeights: {
          none: 0.5, radial: 0.5, random: 0, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
      },
      organic: {
        ageStamp: ORGANIC_AGE_STAMP,
      },
      // Growth rings come from age alone; a stamp on a few seed cells adds
      // nothing.
      crystal: {
        ageStampWeights: {
          none: 1, radial: 0, random: 0, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
      },
      // After the first burst, noise seeds converge on one look; a symmetric
      // seed keeps every burst symmetric, so it gets a large share. Clusters
      // vary the opening burst. Families a roll cannot use (clusters in Von
      // Neumann 6, shapes for rules that die out on them) drop out, and the
      // rest keep their relative odds.
      bursts: {
        variantWeights: { noise: 0.45, clusters: 0.15, symmetric: 0.4 },
      },
      // A point grows the plainest fractal, a shape a symmetric one, and an
      // asymmetric blob replicates into copies of itself (taking two loops
      // to return).
      fractals: {
        variantWeights: { point: 0.3, shape: 0.4, blob: 0.3 },
        // A stamp on a few seed cells is gone after the first step.
        ageStampWeights: {
          none: 1, radial: 0, random: 0, horizontal: 0, vertical: 0, diagonal: 0,
          'smooth-noise': 0, angular: 0, pattern: 0,
        },
      },
    },
  },
} as const satisfies RandomizerConfig;
