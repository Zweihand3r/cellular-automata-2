import type { SeedCellContext } from '../seedTypes';
import {
  centeredBandIndex,
  centeredBlockIndex,
  getVisibleCenteredBandIndexRange,
  isInCenteredBand,
  lineageSlotFromProgress,
  lineSpacingMax,
  modulo,
  numberParameter,
  numberValue,
  offsetMax,
  offsetMin,
} from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';

export const latticePattern: SeedPatternModule = {
  definition: {
    id: 'lattice',
    name: 'Lattice',
    description: 'Repeating mesh and checkered structures.',
    stochastic: false,
    variantParameterId: 'pattern',
    getParameters: (grid) => {
      const spacingMax = lineSpacingMax(grid);

      return [
        {
          type: 'select',
          id: 'pattern',
          label: 'Pattern',
          defaultValue: 'mesh',
          options: [
            { value: 'mesh', label: 'Mesh' },
            { value: 'checkered', label: 'Checkered' },
          ],
        },
        numberParameter('xSpacing', 'X Spacing', 8, 1, spacingMax),
        numberParameter('ySpacing', 'Y Spacing', 8, 1, spacingMax),
        numberParameter('xThickness', 'X Thickness', 1, 1, spacingMax),
        numberParameter('yThickness', 'Y Thickness', 1, 1, spacingMax),
        numberParameter('xOffset', 'X Offset', 0, offsetMin(grid.columns), offsetMax(grid.columns)),
        numberParameter('yOffset', 'Y Offset', 0, offsetMin(grid.rows), offsetMax(grid.rows)),
        numberParameter('cellWidth', 'Cell Width', 4, 1, Math.max(1, Math.floor(grid.columns / 2))),
        numberParameter('cellHeight', 'Cell Height', 4, 1, Math.max(1, Math.floor(grid.rows / 2))),
      ];
    },
  },
  evaluateCell: evaluateLattice,
  evaluateLineageSlot: evaluateLatticeLineageSlot,
  getVisibleParameters: (parameters, controls) => {
    const pattern = String(parameters.pattern ?? 'mesh');
    const visibleIds = pattern === 'checkered'
      ? new Set(['pattern', 'cellWidth', 'cellHeight'])
      : new Set([
          'pattern',
          'xSpacing',
          'ySpacing',
          'xThickness',
          'yThickness',
          'xOffset',
          'yOffset',
        ]);

    return controls.filter((control) => visibleIds.has(control.id));
  },
};

function evaluateLattice(context: SeedCellContext) {
  return context.parameters.pattern === 'checkered'
    ? evaluateCheckered(context)
    : evaluateMesh(context);
}

function evaluateLatticeLineageSlot(context: SeedCellContext, lineageCount: number) {
  if (context.parameters.pattern === 'checkered') {
    const cellWidth = Math.max(1, numberValue(context.parameters, 'cellWidth'));
    const cellHeight = Math.max(1, numberValue(context.parameters, 'cellHeight'));
    const blockX = centeredBlockIndex(context.centeredX, cellWidth);
    const blockY = centeredBlockIndex(context.centeredY, cellHeight);

    return Math.floor((blockX + blockY) / 2);
  }

  const { horizontal, vertical } = getMeshBands(context);
  const singleCrossSlot = evaluateSingleCrossLineageSlot(context, lineageCount);

  if (singleCrossSlot !== null) {
    return singleCrossSlot;
  }

  if (vertical.active && horizontal.active) {
    // Alternate which axis owns crossings so neither set of bands always overwrites the other.
    const verticalWins = modulo(vertical.index + horizontal.index, 2) === 0;

    return verticalWins ? vertical.index : horizontal.index;
  }

  return vertical.active ? vertical.index : horizontal.index;
}

function evaluateMesh(context: SeedCellContext) {
  const { horizontal, vertical } = getMeshBands(context);

  return vertical.active || horizontal.active;
}

type MeshBandContext = Pick<SeedCellContext, 'centeredX' | 'centeredY' | 'parameters'>;

function getMeshBands({ centeredX, centeredY, parameters }: MeshBandContext) {
  const xSpacing = Math.max(1, numberValue(parameters, 'xSpacing'));
  const ySpacing = Math.max(1, numberValue(parameters, 'ySpacing'));
  const xThickness = Math.max(1, numberValue(parameters, 'xThickness'));
  const yThickness = Math.max(1, numberValue(parameters, 'yThickness'));
  const xOffset = numberValue(parameters, 'xOffset');
  const yOffset = numberValue(parameters, 'yOffset');
  const xPosition = centeredX - xOffset;
  const yPosition = centeredY - yOffset;

  return {
    vertical: {
      active: isInCenteredBand(xPosition, xSpacing + xThickness, xThickness),
      index: centeredBandIndex(xPosition, xSpacing + xThickness, xThickness),
    },
    horizontal: {
      active: isInCenteredBand(yPosition, ySpacing + yThickness, yThickness),
      index: centeredBandIndex(yPosition, ySpacing + yThickness, yThickness),
    },
  };
}

function evaluateSingleCrossLineageSlot(
  context: SeedCellContext,
  lineageCount: number,
) {
  const xSpacing = Math.max(1, numberValue(context.parameters, 'xSpacing'));
  const ySpacing = Math.max(1, numberValue(context.parameters, 'ySpacing'));
  const xThickness = Math.max(1, numberValue(context.parameters, 'xThickness'));
  const yThickness = Math.max(1, numberValue(context.parameters, 'yThickness'));
  const xOffset = numberValue(context.parameters, 'xOffset');
  const yOffset = numberValue(context.parameters, 'yOffset');
  const verticalRange = getSingleBandLocalRange({
    boundsSize: context.boundsWidth,
    offset: xOffset,
    spacing: xSpacing,
    thickness: xThickness,
  });
  const horizontalRange = getSingleBandLocalRange({
    boundsSize: context.boundsHeight,
    offset: yOffset,
    spacing: ySpacing,
    thickness: yThickness,
  });

  if (!verticalRange || !horizontalRange) {
    return null;
  }

  const { horizontal, vertical } = getMeshBands(context);

  if (vertical.active && horizontal.active) {
    return 0;
  }

  if (vertical.active) {
    return lineageSlotFromProgress(
      progressAwayFromRange(context.localY, horizontalRange, context.boundsHeight),
      lineageCount,
    );
  }

  return lineageSlotFromProgress(
    progressAwayFromRange(context.localX, verticalRange, context.boundsWidth),
    lineageCount,
  );
}

type SingleBandRangeOptions = {
  boundsSize: number;
  offset: number;
  spacing: number;
  thickness: number;
};

type CellRange = {
  start: number;
  end: number;
};

function getSingleBandLocalRange({
  boundsSize,
  offset,
  spacing,
  thickness,
}: SingleBandRangeOptions): CellRange | null {
  const center = Math.floor(boundsSize / 2);
  const period = spacing + thickness;
  const halfThickness = Math.floor(thickness / 2);
  const minPosition = -center - offset;
  const maxPosition = boundsSize - 1 - center - offset;
  const visibleBands = getVisibleCenteredBandIndexRange(
    minPosition,
    maxPosition,
    period,
    thickness,
  );

  if (!visibleBands || visibleBands.first !== visibleBands.last) {
    return null;
  }

  const startPosition = visibleBands.first * period - halfThickness;
  const unclippedStart = startPosition + offset + center;

  return {
    start: Math.max(0, unclippedStart),
    end: Math.min(boundsSize - 1, unclippedStart + thickness - 1),
  };
}

function progressAwayFromRange(value: number, range: CellRange, boundsSize: number) {
  if (value < range.start) {
    return range.start <= 0 ? 0 : (range.start - value) / range.start;
  }

  if (value > range.end) {
    const distanceToEdge = boundsSize - 1 - range.end;

    return distanceToEdge <= 0 ? 0 : (value - range.end) / distanceToEdge;
  }

  return 0;
}

function evaluateCheckered({ centeredX, centeredY, parameters }: SeedCellContext) {
  const cellWidth = Math.max(1, numberValue(parameters, 'cellWidth'));
  const cellHeight = Math.max(1, numberValue(parameters, 'cellHeight'));

  return (centeredBlockIndex(centeredX, cellWidth) + centeredBlockIndex(centeredY, cellHeight)) % 2 === 0;
}
