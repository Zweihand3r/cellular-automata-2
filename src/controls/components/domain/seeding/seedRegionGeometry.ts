import type {
  SeedRegion,
  VolumeSeedRegion,
} from '../../../../simulation/seeding/seedTypes';

export type RegionDimensions = {
  depth?: number;
  height: number;
  width: number;
};

export const SEED_REGION_AXES = [
  {
    dimension: 'width',
    label: 'Width',
    offset: 'xOffset',
    offsetLabel: 'X Offset',
  },
  {
    dimension: 'height',
    label: 'Height',
    offset: 'yOffset',
    offsetLabel: 'Y Offset',
  },
  {
    dimension: 'depth',
    label: 'Depth',
    offset: 'zOffset',
    offsetLabel: 'Z Offset',
  },
] as const;

export type RegionAxis = (typeof SEED_REGION_AXES)[number];
export type RegionAspect = 'equal' | 'fit';

export function getRegionAxes(dimensions: RegionDimensions) {
  return SEED_REGION_AXES.filter(({ dimension }) => (
    dimensions[dimension] !== undefined
  ));
}

export function getRegionAspect(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
): RegionAspect | null {
  const isGridSized = axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
  ));

  if (isGridSized) {
    return 'fit';
  }

  const firstSize = region[axes[0].dimension];

  if (axes.every((axis) => region[axis.dimension] === firstSize)) {
    return 'equal';
  }

  const scale = getFitScale(axes, dimensions, region);
  const isFit = axes.every((axis) => (
    Math.abs(
      region[axis.dimension]
      - scaledDimension(axisGridSize(dimensions, axis), scale),
    ) <= 1
  ));

  return isFit ? 'fit' : null;
}

export function isMaximumRegion(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
  aspect: RegionAspect | null,
) {
  if (aspect === 'equal') {
    const shortestSide = Math.min(
      ...axes.map((axis) => axisGridSize(dimensions, axis)),
    );

    return axes.every((axis) => (
      region[axis.dimension] === shortestSide
    ));
  }

  return aspect === 'fit' && axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
  ));
}

export function getRegionScalePercent(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
  aspect: RegionAspect | null,
) {
  if (aspect === 'equal') {
    const shortestSide = Math.min(
      ...axes.map((axis) => axisGridSize(dimensions, axis)),
    );

    return clampScalePercent(
      region[axes[0].dimension] / shortestSide * 100,
    );
  }

  return clampScalePercent(
    getFitScale(axes, dimensions, region) * 100,
  );
}

export function createProportionalRegion(
  region: SeedRegion | VolumeSeedRegion,
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  aspect: RegionAspect,
  scalePercent: number,
): SeedRegion | VolumeSeedRegion {
  const scale = Math.min(100, Math.max(1, scalePercent)) / 100;
  const shortestSide = Math.min(
    ...axes.map((axis) => axisGridSize(dimensions, axis)),
  );
  const nextRegion = { ...region } as VolumeSeedRegion;

  for (const axis of axes) {
    nextRegion[axis.dimension] = aspect === 'equal'
      ? scaledDimension(shortestSide, scale)
      : scaledDimension(axisGridSize(dimensions, axis), scale);
    nextRegion[axis.offset] = 0;
  }

  return nextRegion;
}

export function regionMatchesGrid(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
) {
  return axes.every((axis) => (
    region[axis.dimension] === axisGridSize(dimensions, axis)
    && region[axis.offset] === 0
  ));
}

export function regionIsCentered(
  axes: readonly RegionAxis[],
  region: VolumeSeedRegion,
) {
  return axes.every((axis) => region[axis.offset] === 0);
}

export function regionHasEqualSides(
  axes: readonly RegionAxis[],
  region: VolumeSeedRegion,
) {
  const firstSize = region[axes[0].dimension];

  return axes.every((axis) => region[axis.dimension] === firstSize);
}

export function equalizeRegion(
  region: SeedRegion | VolumeSeedRegion,
  axes: readonly RegionAxis[],
): SeedRegion | VolumeSeedRegion {
  const keyedRegion = region as VolumeSeedRegion;
  const size = Math.min(
    ...axes.map((axis) => keyedRegion[axis.dimension]),
  );
  const nextRegion = { ...region } as VolumeSeedRegion;

  for (const axis of axes) {
    nextRegion[axis.dimension] = size;
  }

  return nextRegion;
}

export function axisGridSize(
  dimensions: RegionDimensions,
  axis: RegionAxis,
) {
  return Math.max(1, dimensions[axis.dimension] ?? 1);
}

export function createFullRegion(
  region: SeedRegion | VolumeSeedRegion,
  dimensions: RegionDimensions,
): SeedRegion | VolumeSeedRegion {
  const fullRegion = {
    ...region,
    height: Math.max(1, dimensions.height),
    width: Math.max(1, dimensions.width),
    xOffset: 0,
    yOffset: 0,
  };

  return dimensions.depth === undefined
    ? fullRegion
    : {
        ...fullRegion,
        depth: Math.max(1, dimensions.depth),
        zOffset: 0,
      };
}

export function centerRegion(
  region: SeedRegion | VolumeSeedRegion,
): SeedRegion | VolumeSeedRegion {
  return 'depth' in region
    ? {
        ...region,
        xOffset: 0,
        yOffset: 0,
        zOffset: 0,
      }
    : {
        ...region,
        xOffset: 0,
        yOffset: 0,
      };
}

function getFitScale(
  axes: readonly RegionAxis[],
  dimensions: RegionDimensions,
  region: VolumeSeedRegion,
) {
  return Math.min(
    ...axes.map((axis) => (
      region[axis.dimension] / axisGridSize(dimensions, axis)
    )),
  );
}

function scaledDimension(dimension: number, scale: number) {
  return Math.max(1, Math.round(dimension * scale));
}

function clampScalePercent(value: number) {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 100;

  return Math.min(100, Math.max(1, safeValue));
}
