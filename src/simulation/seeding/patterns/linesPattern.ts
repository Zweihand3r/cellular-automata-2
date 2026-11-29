import type { GridMetrics } from '../../engine/engineTypes';
import type { SeedCellContext } from '../seedTypes';
import {
  centeredBandIndex,
  centeredBlockIndex,
  getVisibleCenteredBandIndexRange,
  isInCenteredBand,
  lineageSlotFromProgress,
  lineSpacingMax,
  modulo,
  normalizeProgress,
  normalizeRangeProgress,
  numberParameter,
  numberValue,
  offsetMax,
  offsetMin,
} from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';

export const linesPattern: SeedPatternModule = {
  definition: {
    id: 'lines',
    name: 'Lines',
    description: 'Repeating vertical, horizontal, or diagonal bands.',
    stochastic: false,
    variantParameterId: 'direction',
    getParameters: (grid) => {
      const spacingMax = lineSpacingMax(grid);

      return [
        {
          type: 'select',
          id: 'direction',
          label: 'Direction',
          defaultValue: 'vertical',
          options: [
            { value: 'vertical', label: 'Vertical' },
            { value: 'horizontal', label: 'Horizontal' },
            { value: 'diagonal', label: 'Diagonal' },
            { value: 'wrapped', label: 'Wrapped' },
          ],
        },
        numberParameter('spacing', 'Spacing', 5, 1, spacingMax),
        numberParameter('thickness', 'Thickness', 1, 1, spacingMax),
        numberParameter('offset', 'Phase offset', 0, offsetMin(maxGridSide(grid)), offsetMax(maxGridSide(grid))),
        numberParameter('lineLength', 'Line length', Math.max(1, Math.floor(grid.columns / 20)), 1, Math.max(1, Math.floor(grid.columns / 2))),
        numberParameter('gap', 'Gap', Math.max(1, Math.floor(grid.columns / 15)), 1, Math.max(1, Math.floor(grid.columns / 2))),
      ];
    },
  },
  evaluateCell: evaluateLines,
  evaluateLineageSlot: evaluateLinesLineageSlot,
  getVisibleParameters: (parameters, controls) => {
    const direction = String(parameters.direction ?? 'vertical');
    const visibleIds = direction === 'wrapped'
      ? new Set(['direction', 'lineLength', 'gap', 'thickness'])
      : new Set(['direction', 'spacing', 'thickness', 'offset']);

    return controls.filter((control) => visibleIds.has(control.id));
  },
};

function evaluateLines({ centeredX, centeredY, boundsWidth, parameters }: SeedCellContext) {
  const direction = String(parameters.direction ?? 'vertical');

  if (direction === 'wrapped') {
    return evaluateWrappedLines({ centeredX, centeredY, boundsWidth, parameters });
  }

  const spacing = Math.max(1, numberValue(parameters, 'spacing'));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const offset = numberValue(parameters, 'offset');
  const position = linePosition(direction, centeredX, centeredY);

  return isInCenteredBand(position + offset, spacing + thickness, thickness);
}

function evaluateLinesLineageSlot(context: SeedCellContext, lineageCount: number) {
  const {
    centeredX,
    centeredY,
    localX,
    localY,
    boundsWidth,
    boundsHeight,
    parameters,
  } = context;
  const direction = String(parameters.direction ?? 'vertical');

  if (direction === 'wrapped') {
    const lineLength = Math.max(1, numberValue(parameters, 'lineLength'));
    const gap = Math.max(1, numberValue(parameters, 'gap'));
    const thickness = Math.max(1, numberValue(parameters, 'thickness'));
    const scanY = centeredBlockIndex(centeredY, thickness);
    const scanIndex = scanY * boundsWidth + centeredX;

    return Math.floor((scanIndex + Math.floor(lineLength / 2)) / (lineLength + gap));
  }

  const spacing = Math.max(1, numberValue(parameters, 'spacing'));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const offset = numberValue(parameters, 'offset');
  const position = linePosition(direction, centeredX, centeredY);
  const positionRange = getLinePositionRange(direction, boundsWidth, boundsHeight, offset);
  const visibleBands = getVisibleCenteredBandIndexRange(
    positionRange.min,
    positionRange.max,
    spacing + thickness,
    thickness,
  );

  if (visibleBands && visibleBands.first === visibleBands.last) {
    const progress = direction === 'horizontal'
      ? normalizeProgress(localX, boundsWidth)
      : direction === 'diagonal'
        ? getDiagonalProgress(localX, localY, boundsWidth, boundsHeight)
        : normalizeProgress(localY, boundsHeight);

    return lineageSlotFromProgress(progress, lineageCount);
  }

  return centeredBandIndex(position + offset, spacing + thickness, thickness);
}

type WrappedLineContext = Pick<
  SeedCellContext,
  'centeredX' | 'centeredY' | 'boundsWidth' | 'parameters'
>;

function evaluateWrappedLines({ centeredX, centeredY, boundsWidth, parameters }: WrappedLineContext) {
  const lineLength = Math.max(1, numberValue(parameters, 'lineLength'));
  const gap = Math.max(1, numberValue(parameters, 'gap'));
  const thickness = Math.max(1, numberValue(parameters, 'thickness'));
  const scanY = centeredBlockIndex(centeredY, thickness);
  const scanIndex = scanY * boundsWidth + centeredX;
  const value = modulo(scanIndex + Math.floor(lineLength / 2), lineLength + gap);

  return value < lineLength;
}

function linePosition(direction: string, centeredX: number, centeredY: number) {
  return direction === 'horizontal'
    ? centeredY
    : direction === 'diagonal'
      ? centeredX + centeredY
      : centeredX;
}

function getDiagonalProgress(
  localX: number,
  localY: number,
  boundsWidth: number,
  boundsHeight: number,
) {
  const diagonalPosition = localX + localY;
  const minX = Math.max(0, diagonalPosition - (boundsHeight - 1));
  const maxX = Math.min(boundsWidth - 1, diagonalPosition);

  return normalizeRangeProgress(localX, minX, maxX);
}

function getLinePositionRange(
  direction: string,
  boundsWidth: number,
  boundsHeight: number,
  offset: number,
) {
  const centerX = Math.floor(boundsWidth / 2);
  const centerY = Math.floor(boundsHeight / 2);
  const minX = -centerX;
  const maxX = boundsWidth - 1 - centerX;
  const minY = -centerY;
  const maxY = boundsHeight - 1 - centerY;

  if (direction === 'horizontal') {
    return { min: minY + offset, max: maxY + offset };
  }

  if (direction === 'diagonal') {
    return { min: minX + minY + offset, max: maxX + maxY + offset };
  }

  return { min: minX + offset, max: maxX + offset };
}

function maxGridSide(grid: GridMetrics) {
  return Math.max(1, Math.max(grid.columns, grid.rows));
}
