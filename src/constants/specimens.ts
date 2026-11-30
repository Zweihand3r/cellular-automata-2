import type { Weights } from '../utilities/randomUtils';
import type { BuiltInPatternId } from './patterns/patternDefinitions';
import { RANDOMIZER_CONFIG } from './randomizerConfig';
import type { SeedAgeStampMode } from './seedOptions';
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
// fits. 'centre': on the grid centre; with an `axis` (the file axis it
// grows along, measured offline), turned so that axis runs along the grid's
// long side. 'trailing-edge': against the grid edges behind its heading, so
// its stream or body crosses the whole grid; with a `fleet`, as a line of
// copies across the heading.
export type SpecimenStaging =
  | { kind: 'centre'; axis?: 'x' | 'y' }
  | {
      kind: 'trailing-edge';
      heading: SpecimenHeading;
      fleet?: SpecimenFleet;
    };

// A line of copies flying in formation: a row or a column across the
// heading (either, for a diagonal one), from one copy up to as many as fit
// the trailing side, `gapRange` cells apart (as far as fits).
export type SpecimenFleet = {
  gapRange: readonly [min: number, max: number];
};

// A specimen's own look: its composition, recipe, and preset odds, and any
// pinned parts. Its own listed presets bring their own layers unless
// `presetsFollowLook`; every other roll takes the rolled composition.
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
  // Age always loops (generated looks only); the Age loop lock still holds.
  ageLoop?: boolean;
  // Trails always loop, at the recipe's length unless `trailLengthRange`
  // pins one (generated looks only); the Trails loop lock still holds.
  trailLoop?: boolean;
  // Trails always take this layer style, drawn from the roll's Trails
  // swatches, in place of the recipe's (generated looks only).
  trailStyle?: LayerGradientStyleId;
  // Its presets follow the look too: they take the rolled layers and the
  // pinned Age loop and Trails, keeping only their colours. Omitted, its own
  // presets bring their own layers and every preset its own lengths.
  presetsFollowLook?: boolean;
};

export type SpecimenDefinition = {
  name: string;
  patternId: BuiltInPatternId;
  weight: number;
  staging: SpecimenStaging;
  look: SpecimenLook;
  // Its seed's age stamp odds; omitted, `specimens.ageStampWeights`.
  ageStampWeights?: Weights<SeedAgeStampMode>;
};

// Recipes whose Age never starts near the background, for specimens whose
// moving parts are always young and so show Age's first colour (a gun's
// gliders, a puffer's engine and burning front). Measured over 300 fresh
// looks each, first Age stop against the background: Loop/Fade, Tide,
// Flare/Echo, and Divergence never under a contrast of 2, Plasma never
// under 1.5; Cycle (Pulse), Scan, and Contour (Streak) start on it,
// Rise/Fall, Burn-in, Wake, and Terrace 83-88% of the time, and Polarity,
// Heatmap, and Ember 19-27% (their ramps run either way).
const BRIGHT_AGE_START_RECIPE_WEIGHTS = {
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
} as const satisfies Weights<VisualFamilyStrategyId>;

// A gun's gliders and spaceships rebuild their cells every step or two, so
// in Age each shows the gradient's first colour while the gun's blocks age
// to its end. Trails are a short tail behind each glider or spaceship, its
// length set per gun by how far apart its stream runs (`gunSpecimen`), and
// unscaled, so it stays that length on every grid. Only a Fade reads as a
// tail (the recipes' Pulse, Flow, and Shift trails flash or hold at these
// lengths), so Trails always fade, from the roll's own Trails swatches.
// Fresh colours on every roll, so no presets.
const GUN_LOOK = {
  compositionWeights: {
    'base-only': 30,
    age: 40,
    refractory: 0,
    trails: 0,
    'age-refractory': 0,
    'age-trails': 30,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  familyStrategyWeights: BRIGHT_AGE_START_RECIPE_WEIGHTS,
  presetChance: 0,
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

// A puffer travels alone, so its trail can be long without merging. The
// Pi-fuse puffer (offline, Life): the engine moves half a cell per step and
// lays two dotted fuse lines that a burn eats from behind at 0.3 cells per
// step, so the fuse stretches as it goes (about 160 cells at step 750) and
// nothing is left behind it; each fuse dot lives about 1.3 steps per cell of
// distance from the start. Age leads, drawing the fuse young to old, with
// grid-scaled lengths, since lifetimes grow with the distance travelled.
// Trails roll rarely, as a 40-160 step Fade (a 20-80 cell tail); the burn
// spans the whole engine, so long recipe trails would fill a wide band.
const PUFFER_LOOK = {
  compositionWeights: {
    'base-only': 20,
    age: 65,
    refractory: 0,
    trails: 0,
    'age-refractory': 0,
    'age-trails': 15,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  familyStrategyWeights: BRIGHT_AGE_START_RECIPE_WEIGHTS,
  presetChance: 0,
  trailLengthRange: [40, 160],
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

// Spaceships leave nothing behind and rebuild their cells every few steps
// (offline, Life: the Wing none past 5 steps old, the Dragon 10), so Age
// shows its first colours and only recipes whose Age starts bright roll.
// Base only, Age, Trails, and Age + Trails roll about evenly (Base only and
// Age show the ship's shape): Loop/Fade, a quarter of these recipes, leads
// Age and so only rolls the Age layers, which these weights make up for.
// No Refractory (two states). Trails always fade; each ship sets its own
// length (`spaceshipSpecimen`). Fresh colours on every roll, so no presets.
const SPACESHIP_LOOK = {
  compositionWeights: {
    'base-only': 34,
    age: 16,
    refractory: 0,
    trails: 34,
    'age-refractory': 0,
    'age-trails': 16,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  familyStrategyWeights: BRIGHT_AGE_START_RECIPE_WEIGHTS,
  presetChance: 0,
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

// Spaceships fly as a fleet across their heading. Copies never interacted
// a cell or more apart (the Wing even touching), and in a line each flies
// its own lane, so none crashes into another's wreck.
const SPACESHIP_FLEET = {
  gapRange: [8, 46],
} as const satisfies SpecimenFleet;

// Guns fire as a fleet across their heading, each stream in its own lane.
// Offline (Gosper, Life, file orientation): guns side by side stayed intact
// 2 or more cells apart, but stacked, a gun's stream crossed the gun below
// it under 16 cells apart; from 16 every gun held through 1,500 steps (a
// row of 7 and a column of 8 on 384×216, a column of 13 on 216×384). LWSS
// gun 1's columns held through 3,000 steps from 8 cells apart.
const GUN_FLEET = {
  gapRange: [16, 46],
} as const satisfies SpecimenFleet;

type TrailingEdgeSpecimenOptions = {
  heading: SpecimenHeading;
  name: string;
  patternId: BuiltInPatternId;
  weight?: number;
};

// A family member that pins its own unscaled Trails length.
type TrailedSpecimenOptions = TrailingEdgeSpecimenOptions & {
  trailLengthRange: readonly [min: number, max: number];
};

// Guns share a staging and a look: a fleet of guns at the trailing edge so
// their streams cross the grid, each with its own Trails length, short
// enough that each tail fades before the next glider or spaceship arrives.
// Unique guns (the Pseudo-p34 gun, whose stream stays inside it) are
// written out.
function gunSpecimen({
  trailLengthRange,
  ...options
}: TrailedSpecimenOptions): SpecimenDefinition {
  return trailingEdgeSpecimen(
    options,
    { ...GUN_LOOK, trailLengthRange },
    GUN_FLEET,
  );
}

// Puffers share a staging and a look: the puffer at the trailing edge,
// centred across, so it travels the grid's long side (puffers whose heading
// is orthogonal) and crashes into the far edge.
function pufferSpecimen(options: TrailingEdgeSpecimenOptions): SpecimenDefinition {
  return trailingEdgeSpecimen(options, PUFFER_LOOK);
}

// Spaceships share a staging and a look: a fleet at the trailing edge (an
// orthogonal one along the grid's long side), each ship drawing a Fade tail
// one to two ship lengths long. A ship moving at c/n draws an L/n-cell tail
// from a Trails length of L steps, so each sets its own unscaled range.
function spaceshipSpecimen({
  trailLengthRange,
  ...options
}: TrailedSpecimenOptions): SpecimenDefinition {
  return trailingEdgeSpecimen(
    options,
    { ...SPACESHIP_LOOK, trailLengthRange },
    SPACESHIP_FLEET,
  );
}

function trailingEdgeSpecimen(
  { heading, name, patternId, weight = 1 }: TrailingEdgeSpecimenOptions,
  look: SpecimenLook,
  fleet?: SpecimenFleet,
): SpecimenDefinition {
  return {
    name,
    patternId,
    weight,
    staging: { kind: 'trailing-edge', heading, ...(fleet ? { fleet } : {}) },
    look,
  };
}

// Spacefiller grows a still, striped diamond from the centre. Offline (Life,
// 384×216): four engines at its tips push it out about half a cell per step
// each way; inside, about 23% of cells are live and only 4-11% of those
// change per step, so each cell keeps the age the diamond reached it at.
// Looping Age therefore draws diamond rings that move outward through the
// stripes (a loop of L steps puts rings about L/2 cells apart), with
// recipe lengths scaled with the grid as for Geometric. The tips reach the
// short sides around step 200 and the long ones around 340; it then breaks
// down (half its cells gone by step 400) into sparse, still-active ash
// covering 3-4% of the grid by step 600. Trails show little until then.
// Recipes whose Age loops cleanly: Cycle, Loop/Fade, Tide, and Plasma
// colour the rings; Scan and Contour run birth-order streaks and lines
// through cells that hold, as in Geometric. Cycle, Scan, and Contour start
// Age near the background, so the newest cells at the growing edge stay dim
// for a few steps.
const SPACEFILLER_LOOK = {
  compositionWeights: {
    'base-only': 15,
    age: 75,
    refractory: 0,
    trails: 0,
    'age-refractory': 0,
    'age-trails': 10,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  familyStrategyWeights: {
    cycle: 0.18,
    'rise-fall': 0,
    'flare-echo': 0,
    'loop-fade': 0.2,
    'burn-in': 0,
    divergence: 0,
    polarity: 0,
    heatmap: 0,
    plasma: 0.16,
    scan: 0.15,
    contour: 0.15,
    wake: 0,
    afterimage: 0,
    terrace: 0,
    tide: 0.16,
    ember: 0,
  },
  presetChance: 0,
  ageLoop: true,
} as const satisfies SpecimenLook;

// Snake square oscillators run on the spot forever. Offline (Snake,
// 384×216, 10,000 steps): the 255×91 box never grows or empties; its six
// oscillators repeat every 12, 60, and 3,948 steps, and the three large
// squares not within 12,000. About 55% of busy cells are dying, a 4-step
// tail behind every snake, and live ages split: half under 6 steps (the
// moving snakes), a quarter over about 25 and a tenth 100-280 (held
// segments). Every layer reads, alone or combined, but Age shows the
// oscillation (snakes young, held segments old), so it leads: about two
// thirds of rolls, Base only least. Half the live cells always show Age's
// first colour, so recipes whose Age starts near the background (Cycle,
// Scan, Contour, Rise/Fall, Burn-in, Wake, Terrace) are off; Polarity,
// Heatmap, and Ember, which start there about a fifth of the time, roll
// less. Presets come from the whole library and take the rolled layers.
const SNAKE_OSCILLATORS_LOOK = {
  compositionWeights: {
    'base-only': 4,
    age: 18,
    refractory: 12,
    trails: 8,
    'age-refractory': 20,
    'age-trails': 12,
    'refractory-trails': 10,
    'all-layers': 16,
  },
  familyStrategyWeights: {
    cycle: 0,
    'rise-fall': 0,
    'flare-echo': 0.1,
    'loop-fade': 0.16,
    'burn-in': 0,
    divergence: 0.12,
    polarity: 0.06,
    heatmap: 0.08,
    plasma: 0.16,
    scan: 0,
    contour: 0,
    wake: 0,
    afterimage: 0.08,
    terrace: 0,
    tide: 0.16,
    ember: 0.08,
  },
  presetChance: 0.25,
} as const satisfies SpecimenLook;

// Steeplechase's ships run along lanes between still hurdles. Offline (Star
// Wars, 137×58, 4,000 steps): the whole pattern repeats every 20 steps in
// place; 420 live wall cells never change, while about 50 ship cells each
// live one step (so in Age every ship is always the first colour) and leave
// a 2-step dying tail. Most lane cells see a ship every 20 steps (4-12 near
// the turns). The walls all share one age, so unlooped Age settles them on
// its last colour; Age always loops instead, cycling the walls through the
// whole gradient, and Radial stamps lead, sweeping rings out across them.
// Since the walls pass every Age stop, recipes whose looped Age reaches the
// background are off (300 looks each: Flare/Echo, Ember, and Cycle always,
// Polarity and Heatmap half the time; Tide never, Plasma never under 1.5,
// Loop/Fade and Divergence 4-5%). Trails restart every time a ship passes,
// so long trails would show only their first colours as still bars: 12-32
// step Fades leave a streak behind each ship, or a ramp sweeping the lane.
// Layers spread near evenly. Its presets are the library's looping ones
// that never near the background; they follow the look, keeping only their
// colours.
const STEEPLECHASE_LOOK = {
  compositionWeights: {
    'base-only': 8,
    age: 14,
    refractory: 13,
    trails: 13,
    'age-refractory': 13,
    'age-trails': 13,
    'refractory-trails': 13,
    'all-layers': 13,
  },
  familyStrategyWeights: {
    cycle: 0,
    'rise-fall': 0,
    'flare-echo': 0,
    'loop-fade': 0.22,
    'burn-in': 0,
    divergence: 0.18,
    polarity: 0,
    heatmap: 0,
    plasma: 0.3,
    scan: 0,
    contour: 0,
    wake: 0,
    afterimage: 0,
    terrace: 0,
    tide: 0.3,
    ember: 0,
  },
  presetChance: 0.35,
  presetIds: [
    'digital-rain',
    'aurora-loop-family',
    'solar-current',
    'spectrum-plasma',
    'vaporwave',
    'ocean-current-family',
  ],
  presetsFollowLook: true,
  ageLoop: true,
  trailLengthRange: [12, 32],
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

// Replicators leave a mosaic of copied blocks that went quiet at different
// times behind a few young live cells (none past a few steps old while
// they replicate). Trails always loop, so each quiet block keeps cycling at
// its own phase instead of holding the last colour. Over 300 looks each,
// Tide's Trails always loop seamlessly and never near the background,
// Plasma's half the time (its other form loops with a seam), Flare/Echo's
// always, from and to the background (an echo), and Afterimage's rings
// start and end on it; every other recipe ends on the background or seams,
// and Cycle starts Age on it, hiding the young live cells. Trails lead; no
// Refractory (two states). Presets: the library's with seamless looping
// Trails and a bright Age start, bringing their own layers (all Age +
// Trails).
const REPLICATOR_LOOK = {
  compositionWeights: {
    'base-only': 10,
    age: 10,
    refractory: 0,
    trails: 30,
    'age-refractory': 0,
    'age-trails': 50,
    'refractory-trails': 0,
    'all-layers': 0,
  },
  familyStrategyWeights: {
    cycle: 0,
    'rise-fall': 0,
    'flare-echo': 0.2,
    'loop-fade': 0,
    'burn-in': 0,
    divergence: 0,
    polarity: 0,
    heatmap: 0,
    plasma: 0.3,
    scan: 0,
    contour: 0,
    wake: 0,
    afterimage: 0.15,
    terrace: 0,
    tide: 0.35,
    ember: 0,
  },
  presetChance: 0.3,
  presetIds: [
    'spectrum-plasma',
    'vaporwave',
    'ocean-current-family',
    'starburst-echo',
  ],
  trailLoop: true,
} as const satisfies SpecimenLook;

// Ebb & Flow grows from the centre into an octagon of constant churn.
// Offline (B36/S012478/C18, 12×15, centred on 384×216, 3,000 steps): about
// 0.03 cells per step each way (194×201 at step 3,000, so it reaches the
// short side around step 3,200); about two thirds of its busy cells are
// refractory, live cells are about 10 steps old at the median (p90 about
// 35), and a cell dies again within 32 steps (60% of deaths) or 33-128
// (40%). Every layer shows something, so every composition rolls, Trails
// and Age + Trails most. Trails are always a short Fade, 8-12 steps on
// every grid, from the roll's own Trails swatches: bolts flickering along
// the live cells (longer or other-style recipe trails fill the churn).
// Recipes are the Specimens focus's own, and a few rolls are any library
// preset, keeping only its colours and taking the pinned Trails.
const EBB_AND_FLOW_LOOK = {
  compositionWeights: {
    'base-only': 5,
    age: 7,
    refractory: 5,
    trails: 25,
    'age-refractory': 6,
    'age-trails': 30,
    'refractory-trails': 10,
    'all-layers': 12,
  },
  familyStrategyWeights:
    RANDOMIZER_CONFIG['2d'].visual.familyStrategyWeights.specimens,
  presetChance: 0.15,
  presetsFollowLook: true,
  trailLengthRange: [8, 12],
  trailStyle: 'fade',
} as const satisfies SpecimenLook;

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
  // A fleet of 1-15 in a row or 1-9 in a column there (fewer turned so the
  // line runs along the gun's 36-cell side). Gliders pass a cell every 30
  // steps, moving one cell every 4 (about 7-8 cells apart), so trails over
  // about 25 steps merged the stream into one band; 10-20 steps leave a 3-5
  // cell tail behind each glider.
  'gosper-glider-gun': gunSpecimen({
    heading: [1, 1],
    name: 'Gosper glider gun',
    patternId: 'life-b3s23-gosper-glider-gun',
    trailLengthRange: [10, 20],
  }),
  // Fires a lightweight spaceship to the right every 46 steps, at c/2, so
  // 23 cells apart, along the grid's long side. Offline (Life, 384×216, gun
  // at the left edge): on a bounded grid the spaceships break on the far
  // edge into a stream of gliders heading back down-left to the bottom
  // edge, about 175 churning cells that never spread up or toward the gun,
  // which stayed intact through 4,000 steps. In a column, each gun's
  // gliders cut the stream below it short near the far edge, settling into
  // a repeating crossing; every gun held through 3,000 steps, and the
  // crossing looked the same at 5,000 (1-3 guns on 384×216). A spaceship
  // passes a cell every 46 steps, moving a cell every 2, so 24-40 steps
  // leave a 12-20 cell tail that fades before the next one arrives (46 or
  // more would join the lane into one band).
  'lwss-gun-1': gunSpecimen({
    heading: [1, 0],
    name: 'LWSS gun 1',
    patternId: 'life-b3s23-lwss-gun-1',
    trailLengthRange: [24, 40],
  }),
  // A 243×157 machine (2,445 cells) whose glider stream runs inside it and
  // ends on an oscillator at its bottom edge, so nothing leaves: offline
  // (Life, 1,500 steps) no cell ever lived outside its box. It repeats every
  // 102 steps; 63% of its live cells never change (its frame ages to Age's
  // end) while 17% of its box keeps moving, gliders every 34 steps among
  // them. So it stands centred with the gun look, its gliders' Trails 10-20
  // steps as for the Gosper gun. It fits only a grid at least 243 by 157
  // in some orientation.
  'pseudo-p34-gun': {
    name: 'Pseudo-p34 gun',
    patternId: 'life-b3s23-pseudo-p34-gun',
    weight: 1,
    staging: { kind: 'centre' },
    look: { ...GUN_LOOK, trailLengthRange: [10, 20] },
  },
  // Travels right (its file is 21 wide, 87 tall), crossing 384 cells in
  // about 750 steps; at the far edge it explodes up and down for about 550
  // steps and settles into a still pile of about 190 cells. With wrap on it
  // crosses the edge and, gaining 0.2 cells per step on its burning fuse,
  // meets it after about five grid widths' worth of steps (about 1,900 at
  // 384 wide, two and a half crossings).
  'pi-fuse-puffer': pufferSpecimen({
    heading: [1, 0],
    name: 'Pi-fuse puffer',
    patternId: 'life-b3s23-pi-fuse-puffer',
  }),
  // Flies up-left in its file at c/4 (23×23, 72 or 76 cells), crossing
  // 384×216 in about 740 steps; at the far edge it crashes into about 40
  // still cells. A fleet of 1-12 in a row or 1-7 in a column there; 90-190
  // steps draw a 22-47 cell tail.
  'wing-spaceship': spaceshipSpecimen({
    heading: [-1, -1],
    name: 'Wing spaceship',
    patternId: 'life-b3s23-wing-spaceship',
    trailLengthRange: [90, 190],
  }),
  // Flies left in its file at c/6 (29×18, 102-140 cells), so along the
  // grid's long side, crossing 384 cells in about 2,080 steps; at the far
  // edge it crashes into about 30-80 still cells. A fleet of 1-8 in a
  // column on 384×216; 175-350 steps draw a 29-58 cell tail.
  dragon: spaceshipSpecimen({
    heading: [-1, 0],
    name: 'Dragon',
    patternId: 'life-b3s23-dragon',
    trailLengthRange: [175, 350],
  }),
  spacefiller: {
    name: 'Spacefiller',
    patternId: 'life-b3s23-spacefiller',
    weight: 1,
    staging: { kind: 'centre' },
    look: SPACEFILLER_LOOK,
  },
  'snake-square-oscillators': {
    name: 'Snake square oscillators',
    patternId: 'generations-b25s03467c6-snake-square-oscillators',
    weight: 1,
    staging: { kind: 'centre' },
    look: SNAKE_OSCILLATORS_LOOK,
  },
  steeplechase: {
    name: 'Steeplechase',
    patternId: 'generations-b2s345c4-steeplechase',
    weight: 1,
    staging: { kind: 'centre' },
    look: STEEPLECHASE_LOOK,
    ageStampWeights: {
      none: 1, random: 1, radial: 2, 'smooth-noise': 0, horizontal: 0,
      vertical: 0, diagonal: 0, angular: 0, pattern: 0,
    },
  },
  // Grows outward as a fractal square of copies, about a third of a cell
  // per step each way. Offline (B3578/S23, 7×7, centred on 384×216): about
  // 1% of the grid live, none past 3 steps old, behind them blocks quiet for
  // 64-127 steps. It reaches the short sides around step 330 and the long
  // ones around 580; by step 1,000 the inside is a diagonal lattice of bands
  // quiet for 128-512+ steps, while churning debris spreads in from the
  // edges (about 10% of the grid live by step 4,000, some of it still for
  // hundreds of steps).
  '2d-replicator': {
    name: '2D replicator',
    patternId: 'life-b3578s23-2d-replicator',
    weight: 1,
    staging: { kind: 'centre' },
    look: REPLICATOR_LOOK,
  },
  // Grows sideways as a band 20-27 cells tall. Offline (B36/S245, 3×19 file
  // growing along its x axis): 74 cells wide at step 1,000, 130 at 2,000,
  // 188 at 6,000, in bursts, so it stays clear of the edges on most grids
  // for tens of thousands of steps. 50-450 cells live, none past about 9
  // steps old; its blocks went quiet 32-64, 256-511, and 512+ steps ago
  // while the fronts die every 2-8 steps. Kept out of rolls (weight 0) for
  // standalone use later.
  'sqrt-replicator': {
    name: 'sqrt Replicator',
    patternId: 'life-b36s245-sqrt-replicator',
    weight: 0,
    staging: { kind: 'centre', axis: 'x' },
    look: REPLICATOR_LOOK,
  },
  'ebb-and-flow': {
    name: 'Ebb & Flow',
    patternId: 'generations-b36s012478c18-ebb-and-flow',
    weight: 1,
    staging: { kind: 'centre' },
    look: EBB_AND_FLOW_LOOK,
  },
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

// The specimens that roll. Weight-0 entries stay defined for later use but
// are never loaded up front, listed in the selector, or rolled.
export const ROLLING_SPECIMEN_IDS = SPECIMEN_IDS.filter((id) =>
  SPECIMENS[id].weight > 0);

export function getSpecimen(id: SpecimenId): SpecimenDefinition {
  return SPECIMENS[id];
}
