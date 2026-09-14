import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { GridMetrics } from '../engine/engineTypes';
import type {
  VolumeGridDimensions,
} from '../../state/volume/volumeTypes';
import type {
  SeedBounds,
  SeedRegion,
  VolumeSeedRegion,
} from './seedTypes';
import {
  choose,
  randomFloat,
  randomInteger,
  rollChance,
} from '../../utilities/randomUtils';

export const INITIAL_SEED_REGION: SeedRegion = {
  height: 0,
  width: 0,
  xOffset: 0,
  yOffset: 0,
};

export function createFullSeedRegion(
  gridMetrics: GridMetrics,
): SeedRegion {
  return {
    height: Math.max(1, gridMetrics.rows),
    width: Math.max(1, gridMetrics.columns),
    xOffset: 0,
    yOffset: 0,
  };
}

export function clampSeedRegion(
  region: SeedRegion,
  gridMetrics: GridMetrics,
): SeedRegion {
  const width = clampRegionSize(region.width, gridMetrics.columns);
  const height = clampRegionSize(region.height, gridMetrics.rows);

  return {
    height,
    width,
    xOffset: clampRegionOffset(
      region.xOffset,
      gridMetrics.columns,
      width,
    ),
    yOffset: clampRegionOffset(
      region.yOffset,
      gridMetrics.rows,
      height,
    ),
  };
}

export function reconcileSeedRegion(
  region: SeedRegion,
  previousGrid: GridMetrics,
  nextGrid: GridMetrics,
) {
  return clampSeedRegion({
    width: reconcileRegionSize(
      region.width,
      region.xOffset,
      previousGrid.columns,
      nextGrid.columns,
    ),
    height: reconcileRegionSize(
      region.height,
      region.yOffset,
      previousGrid.rows,
      nextGrid.rows,
    ),
    xOffset: region.xOffset,
    yOffset: region.yOffset,
  }, nextGrid);
}

export function resolveSeedBounds(
  region: SeedRegion,
  gridMetrics: GridMetrics,
): SeedBounds {
  const clamped = clampSeedRegion(region, gridMetrics);

  return {
    x: centeredRegionStart(
      gridMetrics.columns,
      clamped.width,
      clamped.xOffset,
    ),
    y: centeredRegionStart(
      gridMetrics.rows,
      clamped.height,
      clamped.yOffset,
    ),
    width: clamped.width,
    height: clamped.height,
  };
}

export function createSeedRegionGridMetrics(
  region: SeedRegion,
  gridMetrics: GridMetrics,
): GridMetrics {
  const clamped = clampSeedRegion(region, gridMetrics);

  return {
    ...gridMetrics,
    autoColumns: clamped.width,
    autoRows: clamped.height,
    columns: clamped.width,
    maxColumns: clamped.width,
    maxRows: clamped.height,
    rows: clamped.height,
  };
}

export function seedRegionIsFull(
  region: SeedRegion,
  gridMetrics: GridMetrics,
) {
  const clamped = clampSeedRegion(region, gridMetrics);

  return (
    clamped.width === Math.max(1, gridMetrics.columns)
    && clamped.height === Math.max(1, gridMetrics.rows)
    && clamped.xOffset === 0
    && clamped.yOffset === 0
  );
}

export function createRandomSeedRegion(
  gridMetrics: GridMetrics,
): SeedRegion {
  if (rollChance(RANDOMIZER_CONFIG['2d'].seed.region.fullSizeChance)) {
    return rollChance(
      RANDOMIZER_CONFIG['2d'].seed.region.largestSquareChanceWithinFullSize,
    )
      ? createLargestCenteredSquareRegion(gridMetrics)
      : createFullSeedRegion(gridMetrics);
  }

  const [width, height] = createRandomBoundedSeedSize(gridMetrics);
  const region = {
    height,
    width,
    xOffset: 0,
    yOffset: 0,
  };

  if (rollChance(RANDOMIZER_CONFIG['2d'].seed.region.offsetChanceWithinBounded)) {
    const axis = choose(['x', 'y'] as const);

    if (axis === 'x') {
      region.xOffset = randomNonzeroRegionOffset(
        gridMetrics.columns,
        width,
      );
    } else {
      region.yOffset = randomNonzeroRegionOffset(
        gridMetrics.rows,
        height,
      );
    }
  }

  return clampSeedRegion(region, gridMetrics);
}

function createLargestCenteredSquareRegion(
  gridMetrics: GridMetrics,
): SeedRegion {
  const size = Math.max(
    1,
    Math.min(gridMetrics.columns, gridMetrics.rows),
  );

  return {
    height: size,
    width: size,
    xOffset: 0,
    yOffset: 0,
  };
}

function createRandomBoundedSeedSize(
  gridMetrics: GridMetrics,
) {
  if (rollChance(RANDOMIZER_CONFIG['2d'].seed.region.squareChanceWithinBounded)) {
    const size = Math.max(
      1,
      Math.round(
        Math.min(gridMetrics.columns, gridMetrics.rows)
        * randomFloat(0.3, 0.75),
      ),
    );

    return [size, size] as const;
  }

  return [
    randomScaledRegionSize(gridMetrics.columns),
    randomScaledRegionSize(gridMetrics.rows),
  ] as const;
}

export function createFullVolumeSeedRegion(
  dimensions: VolumeGridDimensions,
): VolumeSeedRegion {
  return {
    depth: Math.max(1, dimensions.depth),
    height: Math.max(1, dimensions.height),
    width: Math.max(1, dimensions.width),
    xOffset: 0,
    yOffset: 0,
    zOffset: 0,
  };
}

export function clampVolumeSeedRegion(
  region: VolumeSeedRegion,
  dimensions: VolumeGridDimensions,
): VolumeSeedRegion {
  const width = clampRegionSize(region.width, dimensions.width);
  const height = clampRegionSize(region.height, dimensions.height);
  const depth = clampRegionSize(region.depth, dimensions.depth);

  return {
    depth,
    height,
    width,
    xOffset: clampRegionOffset(
      region.xOffset,
      dimensions.width,
      width,
    ),
    yOffset: clampRegionOffset(
      region.yOffset,
      dimensions.height,
      height,
    ),
    zOffset: clampRegionOffset(
      region.zOffset,
      dimensions.depth,
      depth,
    ),
  };
}

export function reconcileVolumeSeedRegion(
  region: VolumeSeedRegion,
  previousDimensions: VolumeGridDimensions,
  nextDimensions: VolumeGridDimensions,
) {
  return clampVolumeSeedRegion({
    width: reconcileRegionSize(
      region.width,
      region.xOffset,
      previousDimensions.width,
      nextDimensions.width,
    ),
    height: reconcileRegionSize(
      region.height,
      region.yOffset,
      previousDimensions.height,
      nextDimensions.height,
    ),
    depth: reconcileRegionSize(
      region.depth,
      region.zOffset,
      previousDimensions.depth,
      nextDimensions.depth,
    ),
    xOffset: region.xOffset,
    yOffset: region.yOffset,
    zOffset: region.zOffset,
  }, nextDimensions);
}

export function resolveVolumeSeedBounds(
  region: VolumeSeedRegion,
  dimensions: VolumeGridDimensions,
) {
  const clamped = clampVolumeSeedRegion(region, dimensions);

  return {
    startX: centeredRegionStart(
      dimensions.width,
      clamped.width,
      clamped.xOffset,
    ),
    startY: centeredRegionStart(
      dimensions.height,
      clamped.height,
      clamped.yOffset,
    ),
    startZ: centeredRegionStart(
      dimensions.depth,
      clamped.depth,
      clamped.zOffset,
    ),
    ...clamped,
  };
}

export function volumeSeedRegionDimensions(
  region: VolumeSeedRegion,
  dimensions: VolumeGridDimensions,
): VolumeGridDimensions {
  const clamped = clampVolumeSeedRegion(region, dimensions);

  return {
    depth: clamped.depth,
    height: clamped.height,
    width: clamped.width,
  };
}

export function volumeSeedRegionIsFull(
  region: VolumeSeedRegion,
  dimensions: VolumeGridDimensions,
) {
  const clamped = clampVolumeSeedRegion(region, dimensions);

  return (
    clamped.width === Math.max(1, dimensions.width)
    && clamped.height === Math.max(1, dimensions.height)
    && clamped.depth === Math.max(1, dimensions.depth)
    && clamped.xOffset === 0
    && clamped.yOffset === 0
    && clamped.zOffset === 0
  );
}

export function createRandomVolumeSeedRegion(
  dimensions: VolumeGridDimensions,
): VolumeSeedRegion {
  if (rollChance(RANDOMIZER_CONFIG['3d'].seed.region.fullSizeChance)) {
    return createFullVolumeSeedRegion(dimensions);
  }

  const [width, height, depth] = randomRegionSizes([
    dimensions.width,
    dimensions.height,
    dimensions.depth,
  ]);
  const region = {
    depth,
    height,
    width,
    xOffset: 0,
    yOffset: 0,
    zOffset: 0,
  };

  if (rollChance(RANDOMIZER_CONFIG['3d'].seed.region.offsetChanceWithinBounded)) {
    const axis = choose(['x', 'y', 'z'] as const);
    const offset = axis === 'x'
      ? randomNonzeroRegionOffset(dimensions.width, width)
      : axis === 'y'
        ? randomNonzeroRegionOffset(dimensions.height, height)
        : randomNonzeroRegionOffset(dimensions.depth, depth);

    region[`${axis}Offset`] = offset;
  }

  return clampVolumeSeedRegion(region, dimensions);
}

export function regionOffsetRange(gridSize: number, regionSize: number) {
  const safeGridSize = Math.max(1, Math.floor(gridSize));
  const safeRegionSize = clampRegionSize(regionSize, safeGridSize);
  const centeredStart = Math.floor(
    (safeGridSize - safeRegionSize) / 2,
  );

  return {
    max: safeGridSize - safeRegionSize - centeredStart,
    min: -centeredStart,
  };
}

function clampRegionSize(value: number, gridSize: number) {
  const safeGridSize = Math.max(1, Math.floor(gridSize));
  const safeValue = Number.isFinite(value)
    ? Math.round(value)
    : safeGridSize;

  return Math.min(
    safeGridSize,
    Math.max(1, safeValue <= 0 ? safeGridSize : safeValue),
  );
}

function clampRegionOffset(
  value: number,
  gridSize: number,
  regionSize: number,
) {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0;
  const range = regionOffsetRange(gridSize, regionSize);

  return Math.min(range.max, Math.max(range.min, safeValue));
}

function reconcileRegionSize(
  size: number,
  offset: number,
  previousGridSize: number,
  nextGridSize: number,
) {
  const wasFull = (
    size <= 0
    || (
      size >= Math.max(1, previousGridSize)
      && offset === 0
    )
  );

  return wasFull ? Math.max(1, nextGridSize) : size;
}

function centeredRegionStart(
  gridSize: number,
  regionSize: number,
  offset: number,
) {
  return Math.floor((gridSize - regionSize) / 2) + offset;
}

function randomRegionSizes(gridSizes: readonly number[]) {
  const sharedScale = randomFloat(0.3, 0.75);
  const scales = rollChance(
    RANDOMIZER_CONFIG['3d'].seed.region.sharedScaleChanceWithinBounded,
  )
    ? gridSizes.map(() => sharedScale)
    : gridSizes.map(() => randomFloat(0.3, 0.75));

  return gridSizes.map((gridSize, index) => (
    Math.max(1, Math.round(Math.max(1, gridSize) * scales[index]))
  ));
}

function randomScaledRegionSize(gridSize: number) {
  return Math.max(
    1,
    Math.round(Math.max(1, gridSize) * randomFloat(0.3, 0.75)),
  );
}

function randomNonzeroRegionOffset(
  gridSize: number,
  regionSize: number,
) {
  const { min, max } = regionOffsetRange(gridSize, regionSize);
  const offsets = [];

  if (min < 0) {
    offsets.push(randomInteger(min, -1));
  }
  if (max > 0) {
    offsets.push(randomInteger(1, max));
  }

  return offsets.length > 0 ? choose(offsets) : 0;
}
