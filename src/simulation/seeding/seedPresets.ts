import type { GridMetrics } from '../engine/engineTypes';
import {
  centeredLayerCount,
} from './patterns/seedPatternMath';
import type {
  SeedParameterValues,
  SeedPreset,
} from './seedTypes';

export const SEED_PRESETS: SeedPreset[] = [
  {
    id: 'sparse-random',
    name: 'Sparse Random',
    patternId: 'noise',
    parameters: () => ({ density: 16, scale: 1 }),
  },
  {
    id: 'balanced-random',
    name: 'Balanced Random',
    patternId: 'noise',
    parameters: () => ({ density: 34, scale: 1 }),
  },
  {
    id: 'dense-random',
    name: 'Dense Random',
    patternId: 'noise',
    parameters: () => ({ density: 58, scale: 1 }),
  },
  {
    id: 'soft-clusters',
    name: 'Soft Clusters',
    patternId: 'noise',
    parameters: (grid) => ({
      density: 46,
      scale: clampPresetValue(Math.floor(minGridSide(grid) / 8), 4, 18),
    }),
  },
  {
    id: 'large-islands',
    name: 'Large Islands',
    patternId: 'noise',
    parameters: (grid) => ({
      density: 52,
      scale: clampPresetValue(Math.floor(minGridSide(grid) / 5), 8, 32),
    }),
  },
  {
    id: 'cloud-gaps',
    name: 'Cloud Gaps',
    patternId: 'noise',
    parameters: (grid) => ({
      density: 36,
      scale: clampPresetValue(Math.floor(minGridSide(grid) / 7), 5, 24),
    }),
  },
  {
    id: 'vertical-bars',
    name: 'Vertical Bars',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'vertical',
      spacing: clampPresetValue(Math.floor(minGridSide(grid) / 18), 3, 10),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'horizontal-bars',
    name: 'Horizontal Bars',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'horizontal',
      spacing: clampPresetValue(Math.floor(minGridSide(grid) / 18), 3, 10),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'diagonal-bands',
    name: 'Diagonal Bands',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'diagonal',
      spacing: clampPresetValue(Math.floor(minGridSide(grid) / 14), 4, 14),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'single-diagonal',
    name: 'Single Diagonal',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'diagonal',
      spacing: lineSpacingMax(grid),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'single-vertical',
    name: 'Single Vertical',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'vertical',
      spacing: lineSpacingMax(grid),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'single-horizontal',
    name: 'Single Horizontal',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'horizontal',
      spacing: lineSpacingMax(grid),
      thickness: 2,
      offset: 0,
    }),
  },
  {
    id: 'wrapped-interference',
    name: 'Wrapped Interference',
    patternId: 'lines',
    parameters: (grid) => ({
      direction: 'wrapped',
      lineLength: clampPresetValue(Math.floor(grid.columns / 20), 2, 12),
      gap: clampPresetValue(Math.floor(grid.columns / 15), 3, 16),
      thickness: 1,
    }),
  },
  {
    id: 'fine-mesh',
    name: 'Fine Mesh',
    patternId: 'lattice',
    parameters: (grid) => {
      const spacing = clampPresetValue(Math.floor(minGridSide(grid) / 18), 4, 12);

      return {
        pattern: 'mesh',
        xSpacing: spacing,
        ySpacing: spacing,
        xThickness: 1,
        yThickness: 1,
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'open-mesh',
    name: 'Open Mesh',
    patternId: 'lattice',
    parameters: (grid) => {
      const spacing = clampPresetValue(Math.floor(minGridSide(grid) / 5), 12, 44);

      return {
        pattern: 'mesh',
        xSpacing: spacing,
        ySpacing: spacing,
        xThickness: 1,
        yThickness: 1,
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'block-mesh',
    name: 'Block Mesh',
    patternId: 'lattice',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 12), 4, 18);

      return {
        pattern: 'mesh',
        xSpacing: size,
        ySpacing: size,
        xThickness: size,
        yThickness: size,
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'wide-mesh',
    name: 'Wide Mesh',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'mesh',
      xSpacing: clampPresetValue(Math.floor(grid.columns / 8), 8, 34),
      ySpacing: clampPresetValue(Math.floor(grid.rows / 22), 3, 10),
      xThickness: 1,
      yThickness: 1,
      xOffset: 0,
      yOffset: 0,
    }),
  },
  {
    id: 'tall-mesh',
    name: 'Tall Mesh',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'mesh',
      xSpacing: clampPresetValue(Math.floor(grid.columns / 22), 3, 10),
      ySpacing: clampPresetValue(Math.floor(grid.rows / 8), 8, 34),
      xThickness: 1,
      yThickness: 1,
      xOffset: 0,
      yOffset: 0,
    }),
  },
  {
    id: 'center-cross',
    name: 'Center Cross',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'mesh',
      xSpacing: lineSpacingMax(grid),
      ySpacing: lineSpacingMax(grid),
      xThickness: 1,
      yThickness: 1,
      xOffset: 0,
      yOffset: 0,
    }),
  },
  {
    id: 'offset-cross',
    name: 'Offset Cross',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'mesh',
      xSpacing: lineSpacingMax(grid),
      ySpacing: lineSpacingMax(grid),
      xThickness: 1,
      yThickness: 1,
      xOffset: randomOffset(grid.columns),
      yOffset: randomOffset(grid.rows),
    }),
  },
  {
    id: 'checker-blocks',
    name: 'Checker Blocks',
    patternId: 'lattice',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 24), 3, 10);

      return {
        pattern: 'checkered',
        cellWidth: size,
        cellHeight: size,
      };
    },
  },
  {
    id: 'large-tiles',
    name: 'Large Tiles',
    patternId: 'lattice',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 7), 10, 40);

      return {
        pattern: 'checkered',
        cellWidth: size,
        cellHeight: size,
      };
    },
  },
  {
    id: 'wide-tiles',
    name: 'Wide Tiles',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'checkered',
      cellWidth: clampPresetValue(Math.floor(grid.columns / 10), 5, 24),
      cellHeight: clampPresetValue(Math.floor(grid.rows / 28), 2, 8),
    }),
  },
  {
    id: 'tall-tiles',
    name: 'Tall Tiles',
    patternId: 'lattice',
    parameters: (grid) => ({
      pattern: 'checkered',
      cellWidth: clampPresetValue(Math.floor(grid.columns / 28), 2, 8),
      cellHeight: clampPresetValue(Math.floor(grid.rows / 10), 5, 24),
    }),
  },
  {
    id: 'rectangle-frame',
    name: 'Rectangle Frame',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'rectangle',
      thickness: 1,
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'filled-rectangle',
    name: 'Filled Rectangle',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'rectangle',
      thickness: shapeGapMax(grid),
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'nested-rectangles',
    name: 'Nested Rectangles',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'rectangle',
      thickness: 1,
      gap: clampPresetValue(Math.floor(minGridSide(grid) / 20), 2, 8),
    }),
  },
  {
    id: 'diamond-frame',
    name: 'Diamond Frame',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'diamond',
      thickness: 1,
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'filled-diamond',
    name: 'Filled Diamond',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'diamond',
      thickness: shapeGapMax(grid),
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'nested-diamonds',
    name: 'Nested Diamonds',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'diamond',
      thickness: 1,
      gap: clampPresetValue(Math.floor(minGridSide(grid) / 20), 2, 8),
    }),
  },
  {
    id: 'ellipse-frame',
    name: 'Ellipse Frame',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: 1,
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'filled-ellipse',
    name: 'Filled Ellipse',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: shapeGapMax(grid),
      gap: shapeGapMax(grid),
    }),
  },
  {
    id: 'bullseye',
    name: 'Bullseye',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: 1,
      gap: clampPresetValue(Math.floor(minGridSide(grid) / 18), 2, 8),
    }),
  },
  // Warped shapes (menu only until a focus takes Warp): a fresh seed value
  // on each pick gives a new warp.
  {
    id: 'blob',
    name: 'Blob',
    patternId: 'shape',
    menuOnly: true,
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: shapeGapMax(grid),
      gap: shapeGapMax(grid),
      warp: 'on',
      warpAmount: 12,
      warpSize: 15,
    }),
  },
  {
    id: 'tree-rings',
    name: 'Tree Rings',
    patternId: 'shape',
    menuOnly: true,
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: 1,
      gap: clampPresetValue(Math.floor(minGridSide(grid) / 18), 2, 8),
      warp: 'on',
      warpAmount: 8,
      warpSize: 20,
    }),
  },
  {
    id: 'membrane',
    name: 'Membrane',
    patternId: 'shape',
    menuOnly: true,
    parameters: (grid) => ({
      shape: 'ellipse',
      thickness: 2,
      gap: shapeGapMax(grid),
      warp: 'on',
      warpAmount: 10,
      warpSize: 12,
    }),
  },
  {
    id: 'starburst',
    name: 'Starburst',
    patternId: 'spokes',
    parameters: () => ({
      count: 12,
      thickness: 1,
      rotation: 0,
      twist: 0,
    }),
  },
  {
    id: 'spiral',
    name: 'Spiral',
    patternId: 'spokes',
    parameters: () => ({
      count: 3,
      thickness: 2,
      rotation: 0,
      twist: 4,
    }),
  },
  {
    id: 'counter-spiral',
    name: 'Counter Spiral',
    patternId: 'spokes',
    parameters: () => ({
      count: 5,
      thickness: 1,
      rotation: 0,
      twist: -4,
    }),
  },
  {
    id: 'pinwheel',
    name: 'Pinwheel',
    patternId: 'spokes',
    parameters: () => ({
      widthMode: 'proportional',
      count: 6,
      coverage: 50,
      rotation: 0,
      twist: 2,
    }),
  },
  {
    id: 'single-coil',
    name: 'Single Coil',
    patternId: 'spokes',
    parameters: () => ({
      count: 1,
      thickness: 1,
      rotation: 0,
      twist: 6,
    }),
  },
  {
    id: 'twin-spiral',
    name: 'Twin Spiral',
    patternId: 'spokes',
    parameters: () => ({
      widthMode: 'proportional',
      count: 2,
      coverage: 50,
      rotation: 0,
      twist: 8,
    }),
  },
  {
    id: 'broad-spokes',
    name: 'Broad Spokes',
    patternId: 'spokes',
    parameters: () => ({
      widthMode: 'proportional',
      count: 8,
      coverage: 50,
      rotation: 0,
      twist: 0,
    }),
  },
  {
    id: 'broad-spiral',
    name: 'Broad Spiral',
    patternId: 'spokes',
    parameters: () => ({
      widthMode: 'proportional',
      count: 3,
      coverage: 50,
      rotation: 0,
      twist: 4,
    }),
  },
  // Warped spokes (menu only until a focus takes Warp).
  {
    id: 'wavy-spiral',
    name: 'Wavy Spiral',
    patternId: 'spokes',
    menuOnly: true,
    parameters: () => ({
      widthMode: 'proportional',
      count: 3,
      coverage: 50,
      rotation: 0,
      twist: 4,
      warp: 'on',
      warpAmount: 8,
      warpSize: 15,
    }),
  },
  {
    id: 'tendrils',
    name: 'Tendrils',
    patternId: 'spokes',
    menuOnly: true,
    parameters: () => ({
      count: 12,
      thickness: 1,
      rotation: 0,
      twist: 0,
      warp: 'on',
      warpAmount: 6,
      warpSize: 15,
    }),
  },
  {
    id: 'contour-lines',
    name: 'Contour Lines',
    patternId: 'contours',
    parameters: (grid) => ({
      scale: Math.max(8, Math.floor(minGridSide(grid) * 0.4)),
      levels: 9,
      width: 12,
    }),
  },
  {
    id: 'contour-bands',
    name: 'Contour Bands',
    patternId: 'contours',
    parameters: (grid) => ({
      scale: Math.max(8, Math.floor(minGridSide(grid) * 0.4)),
      levels: 6,
      width: 45,
    }),
  },
  {
    id: 'fine-contours',
    name: 'Fine Contours',
    patternId: 'contours',
    parameters: (grid) => ({
      scale: Math.max(6, Math.floor(minGridSide(grid) * 0.15)),
      levels: 10,
      width: 15,
    }),
  },
  {
    id: 'terraces',
    name: 'Terraces',
    patternId: 'contours',
    parameters: (grid) => ({
      scale: Math.max(8, Math.floor(minGridSide(grid) * 0.4)),
      levels: 4,
      width: 60,
    }),
  },
  {
    id: 'ripples',
    name: 'Ripples',
    patternId: 'contours',
    parameters: (grid) => ({
      scale: Math.max(8, Math.floor(minGridSide(grid) * 0.3)),
      levels: 16,
      width: 30,
    }),
  },
];

export function resolveSeedPresetParameters(
  preset: SeedPreset,
  gridMetrics: GridMetrics,
): SeedParameterValues {
  return preset.parameters(gridMetrics);
}

function minGridSide(grid: GridMetrics) {
  return Math.max(1, Math.min(grid.columns, grid.rows));
}

function lineSpacingMax(grid: GridMetrics) {
  return Math.max(1, grid.columns + grid.rows);
}

function shapeGapMax(grid: GridMetrics) {
  return centeredLayerCount(minGridSide(grid));
}

function clampPresetValue(value: number, min: number, max: number) {
  const safeValue = Number.isFinite(value) ? value : min;

  return Math.round(Math.min(max, Math.max(min, safeValue)));
}

function randomOffset(size: number) {
  const radius = Math.max(0, Math.floor((size - 1) / 2));

  if (radius === 0) {
    return 0;
  }

  return Math.floor(Math.random() * (radius * 2 + 1)) - radius;
}
