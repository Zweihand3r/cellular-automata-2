import type { GridMetrics } from '../engine/engineTypes';
import type { SeedParameterValues, SeedPreset } from './seedTypes';

export const SEED_PRESETS: SeedPreset[] = [
  {
    id: 'sparse-random',
    name: 'Sparse Random',
    patternId: 'random',
    parameters: () => ({ density: 16 }),
  },
  {
    id: 'balanced-random',
    name: 'Balanced Random',
    patternId: 'random',
    parameters: () => ({ density: 34 }),
  },
  {
    id: 'dense-random',
    name: 'Dense Random',
    patternId: 'random',
    parameters: () => ({ density: 58 }),
  },
  {
    id: 'soft-clusters',
    name: 'Soft Clusters',
    patternId: 'clustered-noise',
    parameters: (grid) => ({
      density: 46,
      scale: clampPresetValue(Math.floor(minGridSide(grid) / 8), 4, 18),
    }),
  },
  {
    id: 'large-islands',
    name: 'Large Islands',
    patternId: 'clustered-noise',
    parameters: (grid) => ({
      density: 52,
      scale: clampPresetValue(Math.floor(minGridSide(grid) / 5), 8, 32),
    }),
  },
  {
    id: 'cloud-gaps',
    name: 'Cloud Gaps',
    patternId: 'clustered-noise',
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
    patternId: 'mesh',
    parameters: (grid) => {
      const spacing = clampPresetValue(Math.floor(minGridSide(grid) / 18), 4, 12);

      return {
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
    patternId: 'mesh',
    parameters: (grid) => {
      const spacing = clampPresetValue(Math.floor(minGridSide(grid) / 5), 12, 44);

      return {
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
    patternId: 'mesh',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 12), 4, 18);

      return {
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
    patternId: 'mesh',
    parameters: (grid) => ({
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
    patternId: 'mesh',
    parameters: (grid) => ({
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
    patternId: 'mesh',
    parameters: (grid) => ({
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
    patternId: 'mesh',
    parameters: (grid) => ({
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
    patternId: 'checkered',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 24), 3, 10);

      return {
        cellWidth: size,
        cellHeight: size,
      };
    },
  },
  {
    id: 'large-tiles',
    name: 'Large Tiles',
    patternId: 'checkered',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) / 7), 10, 40);

      return {
        cellWidth: size,
        cellHeight: size,
      };
    },
  },
  {
    id: 'wide-tiles',
    name: 'Wide Tiles',
    patternId: 'checkered',
    parameters: (grid) => ({
      cellWidth: clampPresetValue(Math.floor(grid.columns / 10), 5, 24),
      cellHeight: clampPresetValue(Math.floor(grid.rows / 28), 2, 8),
    }),
  },
  {
    id: 'tall-tiles',
    name: 'Tall Tiles',
    patternId: 'checkered',
    parameters: (grid) => ({
      cellWidth: clampPresetValue(Math.floor(grid.columns / 28), 2, 8),
      cellHeight: clampPresetValue(Math.floor(grid.rows / 10), 5, 24),
    }),
  },
  {
    id: 'canvas-border',
    name: 'Canvas Border',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'rectangle',
      width: grid.columns,
      height: grid.rows,
      thickness: 1,
      gap: shapeGapMax(grid),
      xOffset: 0,
      yOffset: 0,
    }),
  },
  {
    id: 'center-frame',
    name: 'Center Frame',
    patternId: 'shape',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) * 0.62), 2, minGridSide(grid));

      return {
        shape: 'rectangle',
        width: size,
        height: size,
        thickness: 1,
        gap: shapeGapMax(grid),
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'filled-ellipse',
    name: 'Filled Ellipse',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'ellipse',
      width: clampPresetValue(Math.floor(grid.columns * 0.62), 2, grid.columns),
      height: clampPresetValue(Math.floor(grid.rows * 0.62), 2, grid.rows),
      thickness: shapeGapMax(grid),
      gap: shapeGapMax(grid),
      xOffset: 0,
      yOffset: 0,
    }),
  },
  {
    id: 'bullseye',
    name: 'Bullseye',
    patternId: 'shape',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) * 0.82), 2, minGridSide(grid));

      return {
        shape: 'ellipse',
        width: size,
        height: size,
        thickness: 1,
        gap: clampPresetValue(Math.floor(minGridSide(grid) / 18), 2, 8),
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'nested-diamonds',
    name: 'Nested Diamonds',
    patternId: 'shape',
    parameters: (grid) => {
      const size = clampPresetValue(Math.floor(minGridSide(grid) * 0.86), 2, minGridSide(grid));

      return {
        shape: 'diamond',
        width: size,
        height: size,
        thickness: 1,
        gap: clampPresetValue(Math.floor(minGridSide(grid) / 20), 2, 8),
        xOffset: 0,
        yOffset: 0,
      };
    },
  },
  {
    id: 'nested-boxes',
    name: 'Nested Boxes',
    patternId: 'shape',
    parameters: (grid) => ({
      shape: 'rectangle',
      width: clampPresetValue(Math.floor(grid.columns * 0.86), 2, grid.columns),
      height: clampPresetValue(Math.floor(grid.rows * 0.86), 2, grid.rows),
      thickness: 1,
      gap: clampPresetValue(Math.floor(minGridSide(grid) / 20), 2, 8),
      xOffset: 0,
      yOffset: 0,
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
  return Math.max(1, Math.floor(minGridSide(grid) / 2));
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
