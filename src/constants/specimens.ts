import type { Weights } from '../utilities/randomUtils';
import type { BuiltInPatternId } from './patterns/patternDefinitions';
import type { VisualCompositionId } from './visualCompositions';
import type { VisualPresetId } from './visualFamilyPresets';
import type {
  LayerGradientStyleId,
  VisualFamilyStrategyId,
} from './visualPresets';

// The way a specimen's stream or body travels, one cell per axis, in the
// pattern file's orientation (x right, y down) before any rotation or
// reflection. Measured offline by running the pattern, never guessed.
export type SpecimenHeading = readonly [dx: -1 | 0 | 1, dy: -1 | 0 | 1];

// How a specimen is placed on the grid, in any rotation or reflection that
// fits. 'centre': on the grid centre. 'trailing-edge': against the grid
// edges behind its heading, so its stream or body crosses the whole grid.
export type SpecimenStaging =
  | { kind: 'centre' }
  | { kind: 'trailing-edge'; heading: SpecimenHeading };

// A specimen's own look. A rolled preset brings its own layers; otherwise
// the composition and recipe roll from these weights.
export type SpecimenLook = {
  compositionWeights: Weights<VisualCompositionId>;
  familyStrategyWeights: Weights<VisualFamilyStrategyId>;
  presetChance: number;
  // The presets it rolls, evenly (variants included). Omitted: any preset,
  // by recipe weight times `presetBoosts`, as in other focuses.
  presetIds?: readonly VisualPresetId[];
  presetBoosts?: Partial<Record<VisualPresetId, number>>;
  // Trails roll this many steps, never looping and never scaled with the
  // grid; omitted, the recipe sets them.
  trailLengthRange?: readonly [min: number, max: number];
  // Trails always take this layer style, drawn from the roll's Trails
  // swatches, in place of the recipe's (generated looks only).
  trailStyle?: LayerGradientStyleId;
};

export type SpecimenDefinition = {
  name: string;
  patternId: BuiltInPatternId;
  weight: number;
  staging: SpecimenStaging;
  // Omitted: the Specimens focus's own weights (randomizerConfig.ts).
  look?: SpecimenLook;
};

// A gun's gliders rebuild their cells every step or two, so in Age every
// glider shows the gradient's first colour while the gun's blocks age to its
// end. Gliders leave 30 steps apart at a cell every 4 steps (Gosper: about
// 7-8 cells apart), so trails longer than about 25 steps merge the stream
// into one band; 10-20 steps leave a 3-5 cell tail behind each glider, and
// they stay that length on every grid. Only a Fade reads as a tail (the
// recipes' Pulse, Flow, and Shift trails flash or hold at this length), so
// Trails always fade, from the roll's own Trails swatches. Fresh colours on every roll, so no
// presets.
const GUN_LOOK = {
  compositionWeights: {
    'base-only': 30,
    age: 50,
    refractory: 0,
    trails: 0,
    'age-refractory': 0,
    'age-trails': 20,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  // Every glider shows Age's first colour, so only recipes whose Age never
  // starts near the background roll. Measured over 300 fresh looks each,
  // first Age stop against the background: Loop/Fade, Tide, Flare/Echo, and
  // Divergence never under a contrast of 2, Plasma never under 1.5; Cycle
  // (Pulse), Scan, and Contour (Streak) start on it, Rise/Fall, Burn-in,
  // Wake, and Terrace 83-88% of the time, and Polarity, Heatmap, and Ember
  // 19-27% (their ramps run either way).
  familyStrategyWeights: {
    cycle: 0,
    'rise-fall': 0,
    'flare-echo': 0.15,
    'loop-fade': 0.26,
    'burn-in': 0,
    divergence: 0.15,
    polarity: 0,
    heatmap: 0,
    plasma: 0.22,
    scan: 0,
    contour: 0,
    wake: 0,
    afterimage: 0,
    terrace: 0,
    tide: 0.22,
    ember: 0,
  },
  presetChance: 0,
  trailLengthRange: [10, 20],
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

// Guns share a staging and a look: the gun at the trailing edge so its
// stream crosses the grid. Unique guns (a p8009 gun's eight-way bursts) are
// written out.
function gunSpecimen({
  heading,
  name,
  patternId,
  weight = 1,
}: {
  heading: SpecimenHeading;
  name: string;
  patternId: BuiltInPatternId;
  weight?: number;
}): SpecimenDefinition {
  return {
    name,
    patternId,
    weight,
    staging: { kind: 'trailing-edge', heading },
    look: GUN_LOOK,
  };
}

// Lava's frames fill from their corners with churning lava. Offline (Lava
// rule, centred on 384×216, 3,000 steps): half the live cells stay under 25
// steps old, 45% of busy cells are refractory, the seed walls never die, and
// the fill covers about 70% of the box by step 1,500, then keeps churning.
// So Age and Refractory carry it; trails would fill the churn.
const LAVA_LOOK = {
  compositionWeights: {
    'base-only': 0,
    age: 20,
    refractory: 10,
    trails: 0,
    'age-refractory': 50,
    'age-trails': 5,
    'refractory-trails': 5,
    'all-layers': 10,
  },
  // Half the rolls are a lava preset. The rest need not read as lava, only
  // suit frames that fill and churn: looping Age keeps the churn moving
  // (Plasma, Loop/Fade, Tide, Cycle), Wake rings the filling front, and
  // Heatmap and Ember glow. Trail-led Burn-in and Afterimage, and Scan,
  // Contour, and Terrace, which need cells that hold, are off.
  familyStrategyWeights: {
    cycle: 0.12,
    'rise-fall': 0.02,
    'flare-echo': 0.06,
    'loop-fade': 0.14,
    'burn-in': 0,
    divergence: 0.05,
    polarity: 0.03,
    heatmap: 0.1,
    plasma: 0.16,
    scan: 0,
    contour: 0,
    wake: 0.1,
    afterimage: 0,
    terrace: 0,
    tide: 0.12,
    ember: 0.1,
  },
  presetChance: 0.5,
  presetIds: ['lava', 'magma', 'cooling-flow'],
} as const satisfies SpecimenLook;

// Hand-picked catalogue patterns the Specimens focus rolls, each on its own
// rule (state/randomizer/specimenRandomizer.ts). Keyed by specimen, so one
// pattern could back several; a pattern's specimens are found by its ID.
export const SPECIMENS = {
  // Fires a glider down and to the right every 30 steps. Offline (Life,
  // 384×216, gun in a corner): on a bounded grid each glider vanishes at the
  // far edge and the gun stayed intact through 3,000 steps; on a wrapped
  // grid the stream crossed the edges and piled up, still sparing the gun.
  'gosper-glider-gun': gunSpecimen({
    heading: [1, 1],
    name: 'Gosper glider gun',
    patternId: 'life-b3s23-gosper-glider-gun',
  }),
  lava: {
    name: 'Lava',
    patternId: 'generations-b45678s12345c8-lava',
    weight: 1,
    staging: { kind: 'centre' },
    look: LAVA_LOOK,
  },
} as const satisfies Readonly<Record<string, SpecimenDefinition>>;

export type SpecimenId = keyof typeof SPECIMENS;
export type SpecimenSelection = 'any' | SpecimenId;

export const SPECIMEN_IDS = Object.keys(SPECIMENS) as SpecimenId[];

export function getSpecimen(id: SpecimenId): SpecimenDefinition {
  return SPECIMENS[id];
}
