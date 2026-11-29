import type {
  SeedCellContext,
  SeedNumberParameter,
  SeedParameter,
  SeedParameterValues,
} from '../seedTypes';
import { numberParameter, numberValue } from './seedPatternMath';
import { fractalSeedNoise } from './seedNoise';

// Warp bends a pattern with smooth noise from the seed value, so straight
// edges and perfect curves turn organic: an ellipse becomes a blob, a
// bullseye tree rings, a frame a membrane, a spiral a wavy coil. Warp turns it
// on or off without losing Amount (the largest shift) or Size (the size of its
// features), both as a share of the region's shorter side. Off draws the
// pattern unchanged and ignores the seed value. Patterns shift across their
// bands (Shape inward or outward, Spokes sideways) rather than moving
// coordinates, which stretched one-cell bands into dashes.
export const WARP_PARAMETER_IDS: readonly string[] = ['warp', 'warpAmount', 'warpSize'];

const WARP_SALT = 100;
// Fractal noise stays near the middle of its range; this half-spread maps
// its usual extremes to the full Amount.
const WARP_NOISE_SPREAD = 0.3;
// Largest region whose warp offsets are cached (about 16 MB of floats).
const WARP_CACHE_LIMIT = 4_194_304;

export type SeedWarp = {
  // Signed shift for this cell, in cells, within plus or minus `amount`.
  offset: number;
  // Largest shift, in cells.
  amount: number;
};

export type SeedWarpControls = {
  amount: SeedNumberParameter;
  size: SeedNumberParameter;
};

export function createWarpParameters(): SeedParameter[] {
  return [
    {
      type: 'select',
      id: 'warp',
      label: 'Warp',
      defaultValue: 'off',
      options: [
        { value: 'off', label: 'Off' },
        { value: 'on', label: 'On' },
      ],
    },
    numberParameter('warpAmount', 'Amount', 10, 1, 30, 1, '%'),
    numberParameter('warpSize', 'Size', 12, 2, 50, 1, '%'),
  ];
}

export function isSeedWarped(parameters: SeedParameterValues) {
  return parameters.warp === 'on';
}

// The Warp group draws these itself, so the pattern's own list leaves them out.
export function hideWarpParameters(controls: SeedParameter[]) {
  return controls.filter((control) => !WARP_PARAMETER_IDS.includes(control.id));
}

// Amount and Size, when the pattern can warp.
export function findSeedWarpControls(
  controls: readonly SeedParameter[],
): SeedWarpControls | null {
  const amount = controls.find((control) => control.id === 'warpAmount');
  const size = controls.find((control) => control.id === 'warpSize');

  return amount?.type === 'number' && size?.type === 'number'
    ? { amount, size }
    : null;
}

// The cell one step right or down, for the tests that keep warped one-cell
// bands unbroken where the warp changes faster than a cell per cell: a cell
// also counts when a band edge passes between it and that neighbour.
export const WARP_NEIGHBOR_STEPS: readonly (readonly [number, number])[] = [[1, 0], [0, 1]];

// One shared context, refilled for each neighbour, so warped draws allocate
// nothing per cell. It is valid only until the next call.
const neighborContext = createEmptySeedCellContext();

export function neighborSeedCellContext(
  context: SeedCellContext,
  dx: number,
  dy: number,
): SeedCellContext {
  neighborContext.x = context.x + dx;
  neighborContext.y = context.y + dy;
  neighborContext.localX = context.localX + dx;
  neighborContext.localY = context.localY + dy;
  neighborContext.centeredX = context.centeredX + dx;
  neighborContext.centeredY = context.centeredY + dy;
  neighborContext.gridCenteredX = context.gridCenteredX + dx;
  neighborContext.gridCenteredY = context.gridCenteredY + dy;
  neighborContext.boundsWidth = context.boundsWidth;
  neighborContext.boundsHeight = context.boundsHeight;
  neighborContext.gridWidth = context.gridWidth;
  neighborContext.gridHeight = context.gridHeight;
  neighborContext.parameters = context.parameters;
  neighborContext.seedValue = context.seedValue;

  return neighborContext;
}

function createEmptySeedCellContext(): SeedCellContext {
  return {
    x: 0,
    y: 0,
    localX: 0,
    localY: 0,
    centeredX: 0,
    centeredY: 0,
    gridCenteredX: 0,
    gridCenteredY: 0,
    boundsWidth: 1,
    boundsHeight: 1,
    gridWidth: 1,
    gridHeight: 1,
    parameters: {},
    seedValue: '',
  };
}

// Offsets for the last warped region, filled as cells ask for them: a warped
// cell and its two neighbours share samples, and redrawing after any other
// change (thickness, gap, shape, spokes) reuses them. Amount and the region
// size only scale the stored noise, so only the seed value, Size, and the
// region's sides key it.
type WarpNoiseCache = {
  boundsHeight: number;
  boundsWidth: number;
  noise: Float32Array;
  seedValue: string;
  size: number;
  stride: number;
};

let warpNoiseCache: WarpNoiseCache | null = null;

// This cell's shift, or null when Warp is off.
export function getSeedWarp(context: SeedCellContext): SeedWarp | null {
  if (!isSeedWarped(context.parameters)) {
    return null;
  }

  const side = Math.max(1, Math.min(context.boundsWidth, context.boundsHeight));
  const amount = numberValue(context.parameters, 'warpAmount') / 100 * side;
  const size = Math.max(1, numberValue(context.parameters, 'warpSize') / 100 * side);

  return { offset: readWarpSpread(context, size) * amount, amount };
}

// A neighbour's shift, in cells, for the tests that keep warped one-cell
// bands unbroken. Its region, and so its Amount, are the cell's own; this
// skips the object getSeedWarp builds.
export function getSeedWarpOffset(context: SeedCellContext, amount: number) {
  const side = Math.max(1, Math.min(context.boundsWidth, context.boundsHeight));
  const size = Math.max(1, numberValue(context.parameters, 'warpSize') / 100 * side);

  return readWarpSpread(context, size) * amount;
}

// The warp noise at this cell, from -1 to 1.
function readWarpSpread(context: SeedCellContext, size: number) {
  const { localX, localY } = context;
  const cache = Number.isInteger(localX)
    && Number.isInteger(localY)
    && localX >= 0
    && localY >= 0
    && localX <= context.boundsWidth
    && localY <= context.boundsHeight
    ? getWarpNoiseCache(context, size)
    : null;

  if (!cache) {
    return sampleWarpSpread(context.seedValue, localX, localY, size);
  }

  const index = localY * cache.stride + localX;
  let spread = cache.noise[index];

  if (Number.isNaN(spread)) {
    spread = sampleWarpSpread(context.seedValue, localX, localY, size);
    cache.noise[index] = spread;
  }

  return spread;
}

function getWarpNoiseCache(context: SeedCellContext, size: number) {
  const stride = context.boundsWidth + 1;

  if (stride * (context.boundsHeight + 1) > WARP_CACHE_LIMIT) {
    return null;
  }

  if (
    warpNoiseCache?.seedValue !== context.seedValue
    || warpNoiseCache.size !== size
    || warpNoiseCache.boundsWidth !== context.boundsWidth
    || warpNoiseCache.boundsHeight !== context.boundsHeight
  ) {
    warpNoiseCache = {
      boundsHeight: context.boundsHeight,
      boundsWidth: context.boundsWidth,
      noise: new Float32Array(stride * (context.boundsHeight + 1)).fill(Number.NaN),
      seedValue: context.seedValue,
      size,
      stride,
    };
  }

  return warpNoiseCache;
}

function sampleWarpSpread(seedValue: string, x: number, y: number, size: number) {
  const noise = fractalSeedNoise(seedValue, x / size, y / size, WARP_SALT);

  return Math.max(-1, Math.min(1, (noise - 0.5) / WARP_NOISE_SPREAD));
}
