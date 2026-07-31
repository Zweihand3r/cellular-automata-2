import type {
  VolumeGridDimensions,
} from '../../../state/volume/volumeTypes';
import type {
  SeedParameterValues,
} from '../../seeding/seedTypes';
import {
  centeredLayerCount,
} from '../../seeding/patterns/seedPatternMath';
import type {
  VolumeSeedPreset,
} from './volumeSeedTypes';
import {
  minVolumeSide,
  volumeSeedSpacingMax,
} from './volumeSeedPatternMath';

export const VOLUME_SEED_PRESETS: VolumeSeedPreset[] = [
  {
    id: 'volume-sparse-random',
    name: 'Sparse Random',
    parameters: () => ({ density: 8, scale: 1 }),
    patternId: 'noise',
  },
  {
    id: 'volume-balanced-random',
    name: 'Balanced Random',
    parameters: () => ({ density: 18, scale: 1 }),
    patternId: 'noise',
  },
  {
    id: 'volume-dense-random',
    name: 'Dense Random',
    parameters: () => ({ density: 36, scale: 1 }),
    patternId: 'noise',
  },
  {
    id: 'volume-soft-clusters',
    name: 'Soft Clusters',
    parameters: (dimensions) => ({
      density: 42,
      scale: clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 8),
        3,
        8,
      ),
    }),
    patternId: 'noise',
  },
  {
    id: 'volume-large-islands',
    name: 'Large Islands',
    parameters: (dimensions) => ({
      density: 48,
      scale: clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 5),
        5,
        12,
      ),
    }),
    patternId: 'noise',
  },
  {
    id: 'volume-cloud-gaps',
    name: 'Cloud Gaps',
    parameters: (dimensions) => ({
      density: 34,
      scale: clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 7),
        4,
        10,
      ),
    }),
    patternId: 'noise',
  },
  {
    id: 'volume-vertical-planes',
    name: 'Vertical Planes',
    parameters: (dimensions) => ({
      direction: 'vertical',
      offset: 0,
      spacing: repeatedAxisPlaneSpacing(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-horizontal-planes',
    name: 'Horizontal Planes',
    parameters: (dimensions) => ({
      direction: 'horizontal',
      offset: 0,
      spacing: repeatedAxisPlaneSpacing(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-diagonal-bands',
    name: 'Diagonal Bands',
    parameters: (dimensions) => ({
      direction: 'diagonal',
      offset: 0,
      spacing: clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 14),
        4,
        14,
      ),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-depth-planes',
    name: 'Depth Planes',
    parameters: (dimensions) => ({
      direction: 'depth',
      offset: 0,
      spacing: repeatedAxisPlaneSpacing(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-single-diagonal',
    name: 'Single Diagonal',
    parameters: (dimensions) => ({
      direction: 'diagonal',
      offset: 0,
      spacing: volumeSeedSpacingMax(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-single-vertical',
    name: 'Single Vertical',
    parameters: (dimensions) => ({
      direction: 'vertical',
      offset: 0,
      spacing: volumeSeedSpacingMax(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-single-horizontal',
    name: 'Single Horizontal',
    parameters: (dimensions) => ({
      direction: 'horizontal',
      offset: 0,
      spacing: volumeSeedSpacingMax(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-single-depth',
    name: 'Single Depth',
    parameters: (dimensions) => ({
      direction: 'depth',
      offset: 0,
      spacing: volumeSeedSpacingMax(dimensions),
      thickness: 2,
    }),
    patternId: 'plane-bands',
  },
  {
    id: 'volume-fine-mesh',
    name: 'Fine Mesh',
    parameters: (dimensions) => meshParameters(
      clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 12),
        3,
        6,
      ),
      1,
    ),
    patternId: 'lattice',
  },
  {
    id: 'volume-open-mesh',
    name: 'Open Mesh',
    parameters: (dimensions) => meshParameters(
      clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 4),
        8,
        18,
      ),
      1,
    ),
    patternId: 'lattice',
  },
  {
    id: 'volume-block-mesh',
    name: 'Block Mesh',
    parameters: (dimensions) => {
      const size = clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 10),
        3,
        7,
      );

      return meshParameters(size, size);
    },
    patternId: 'lattice',
  },
  {
    id: 'volume-center-scaffold',
    name: 'Center Scaffold',
    parameters: (dimensions) => (
      meshParameters(volumeSeedSpacingMax(dimensions), 1)
    ),
    patternId: 'lattice',
  },
  {
    id: 'volume-checker-blocks',
    name: 'Checker Blocks',
    parameters: () => checkerParameters(3),
    patternId: 'lattice',
  },
  {
    id: 'volume-large-blocks',
    name: 'Large Blocks',
    parameters: (dimensions) => checkerParameters(
      clampPresetValue(
        Math.floor(minVolumeSide(dimensions) / 6),
        5,
        12,
      ),
    ),
    patternId: 'lattice',
  },
  {
    id: 'volume-box-shell',
    name: 'Box Shell',
    parameters: (dimensions) => shapeParameters(
      'box',
      1,
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-filled-box',
    name: 'Filled Box',
    parameters: (dimensions) => shapeParameters(
      'box',
      shapeGapMax(dimensions),
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-nested-boxes',
    name: 'Nested Boxes',
    parameters: () => shapeParameters('box', 1, 3),
    patternId: 'shape',
  },
  {
    id: 'volume-octahedron-shell',
    name: 'Octahedron Shell',
    parameters: (dimensions) => shapeParameters(
      'octahedron',
      1,
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-filled-octahedron',
    name: 'Filled Octahedron',
    parameters: (dimensions) => shapeParameters(
      'octahedron',
      shapeGapMax(dimensions),
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-nested-octahedra',
    name: 'Nested Octahedra',
    parameters: () => shapeParameters('octahedron', 1, 3),
    patternId: 'shape',
  },
  {
    id: 'volume-ellipsoid-shell',
    name: 'Ellipsoid Shell',
    parameters: (dimensions) => shapeParameters(
      'ellipsoid',
      1,
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-filled-ellipsoid',
    name: 'Filled Ellipsoid',
    parameters: (dimensions) => shapeParameters(
      'ellipsoid',
      shapeGapMax(dimensions),
      shapeGapMax(dimensions),
    ),
    patternId: 'shape',
  },
  {
    id: 'volume-concentric-ellipsoids',
    name: 'Concentric Ellipsoids',
    parameters: () => shapeParameters('ellipsoid', 1, 3),
    patternId: 'shape',
  },
];

export function resolveVolumeSeedPresetParameters(
  preset: VolumeSeedPreset,
  dimensions: VolumeGridDimensions,
) {
  return preset.parameters(dimensions);
}

function meshParameters(
  spacing: number,
  thickness: number,
): SeedParameterValues {
  return {
    pattern: 'mesh',
    xOffset: 0,
    xSpacing: spacing,
    xThickness: thickness,
    yOffset: 0,
    ySpacing: spacing,
    yThickness: thickness,
    zOffset: 0,
    zSpacing: spacing,
    zThickness: thickness,
  };
}

function checkerParameters(size: number): SeedParameterValues {
  return {
    cellDepth: size,
    cellHeight: size,
    cellWidth: size,
    pattern: 'checkered',
  };
}

function repeatedAxisPlaneSpacing(
  dimensions: VolumeGridDimensions,
) {
  return clampPresetValue(
    Math.floor(minVolumeSide(dimensions) / 18),
    3,
    10,
  );
}

function shapeParameters(
  shape: string,
  thickness: number,
  gap: number,
): SeedParameterValues {
  return {
    gap,
    shape,
    thickness,
  };
}

function shapeGapMax(dimensions: VolumeGridDimensions) {
  return centeredLayerCount(minVolumeSide(dimensions));
}

function clampPresetValue(value: number, min: number, max: number) {
  const safeValue = Number.isFinite(value) ? value : min;

  return Math.round(Math.min(max, Math.max(min, safeValue)));
}
