import {
  centeredBandIndex,
  centeredBlockIndex,
  isInCenteredBand,
  numberParameter,
  numberValue,
  offsetMax,
  offsetMin,
} from '../../../seeding/patterns/seedPatternMath';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternModule,
} from '../volumeSeedTypes';
import { volumeSeedSpacingMax } from '../volumeSeedPatternMath';

const DEFAULT_SPACING = 7;
const DEFAULT_THICKNESS = 1;

export const latticeVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description:
      'Repeating scaffold and checkered voxel structures.',
    getParameters: (dimensions) => {
      const spacingMax = volumeSeedSpacingMax(dimensions);

      return [
        {
          defaultValue: 'mesh',
          id: 'pattern',
          label: 'Pattern',
          options: [
            { label: 'Mesh', value: 'mesh' },
            { label: 'Checkered', value: 'checkered' },
          ],
          type: 'select',
        },
        numberParameter(
          'xSpacing',
          'X Spacing',
          DEFAULT_SPACING,
          1,
          spacingMax,
        ),
        numberParameter(
          'ySpacing',
          'Y Spacing',
          DEFAULT_SPACING,
          1,
          spacingMax,
        ),
        numberParameter(
          'zSpacing',
          'Z Spacing',
          DEFAULT_SPACING,
          1,
          spacingMax,
        ),
        numberParameter(
          'xThickness',
          'X Thickness',
          DEFAULT_THICKNESS,
          1,
          spacingMax,
        ),
        numberParameter(
          'yThickness',
          'Y Thickness',
          DEFAULT_THICKNESS,
          1,
          spacingMax,
        ),
        numberParameter(
          'zThickness',
          'Z Thickness',
          DEFAULT_THICKNESS,
          1,
          spacingMax,
        ),
        numberParameter(
          'xOffset',
          'X Offset',
          0,
          offsetMin(dimensions.width),
          offsetMax(dimensions.width),
        ),
        numberParameter(
          'yOffset',
          'Y Offset',
          0,
          offsetMin(dimensions.height),
          offsetMax(dimensions.height),
        ),
        numberParameter(
          'zOffset',
          'Z Offset',
          0,
          offsetMin(dimensions.depth),
          offsetMax(dimensions.depth),
        ),
        numberParameter(
          'cellWidth',
          'Cell Width',
          4,
          1,
          Math.max(1, Math.floor(dimensions.width / 2)),
        ),
        numberParameter(
          'cellHeight',
          'Cell Height',
          4,
          1,
          Math.max(1, Math.floor(dimensions.height / 2)),
        ),
        numberParameter(
          'cellDepth',
          'Cell Depth',
          4,
          1,
          Math.max(1, Math.floor(dimensions.depth / 2)),
        ),
      ];
    },
    id: 'lattice',
    name: 'Lattice',
    stochastic: false,
    variantParameterId: 'pattern',
  },
  evaluateCell: (context) => (
    context.parameters.pattern === 'checkered'
      ? evaluateCheckered(context)
      : evaluateMesh(context)
  ),
  evaluateLineageSlot: (context) => {
    if (context.parameters.pattern === 'checkered') {
      const [blockX, blockY, blockZ] = getCheckerBlocks(context);

      return Math.floor((blockX + blockY + blockZ) / 2);
    }

    const [xBand, yBand, zBand] = getLatticeBands(context);

    return (
      (xBand.active ? xBand.lineageIndex : 0) +
      (yBand.active ? yBand.lineageIndex : 0) +
      (zBand.active ? zBand.lineageIndex : 0)
    );
  },
  getVisibleParameters: (parameters, controls) => {
    const pattern = String(parameters.pattern ?? 'mesh');
    const visibleIds = pattern === 'checkered'
      ? new Set([
          'pattern',
          'cellWidth',
          'cellHeight',
          'cellDepth',
        ])
      : new Set([
          'pattern',
          'xSpacing',
          'ySpacing',
          'zSpacing',
          'xThickness',
          'yThickness',
          'zThickness',
          'xOffset',
          'yOffset',
          'zOffset',
        ]);

    return controls.filter((control) => visibleIds.has(control.id));
  },
};

function evaluateMesh(context: VolumeSeedCellContext) {
  const [xBand, yBand, zBand] = getLatticeBands(context);

  return (
    (xBand.active && yBand.active) ||
    (xBand.active && zBand.active) ||
    (yBand.active && zBand.active)
  );
}

function getLatticeBands(context: VolumeSeedCellContext) {
  return [
    createAxisBand(context, 'x', context.centeredX, 1),
    createAxisBand(context, 'y', context.centeredY, 3),
    createAxisBand(context, 'z', context.centeredZ, 5),
  ];
}

function createAxisBand(
  context: VolumeSeedCellContext,
  axis: 'x' | 'y' | 'z',
  position: number,
  lineageWeight: number,
) {
  const spacing = Math.max(
    1,
    numberValue(context.parameters, `${axis}Spacing`) ||
      DEFAULT_SPACING,
  );
  const thickness = Math.max(
    1,
    numberValue(context.parameters, `${axis}Thickness`) ||
      DEFAULT_THICKNESS,
  );
  const offset = numberValue(context.parameters, `${axis}Offset`);

  return createBand(
    position - offset,
    spacing + thickness,
    thickness,
    lineageWeight,
  );
}

function createBand(
  position: number,
  period: number,
  thickness: number,
  lineageWeight: number,
) {
  return {
    active: isInCenteredBand(position, period, thickness),
    lineageIndex:
      centeredBandIndex(position, period, thickness) * lineageWeight,
  };
}

function evaluateCheckered(context: VolumeSeedCellContext) {
  const [blockX, blockY, blockZ] = getCheckerBlocks(context);

  return (blockX + blockY + blockZ) % 2 === 0;
}

function getCheckerBlocks(context: VolumeSeedCellContext) {
  const cellWidth = Math.max(
    1,
    numberValue(context.parameters, 'cellWidth'),
  );
  const cellHeight = Math.max(
    1,
    numberValue(context.parameters, 'cellHeight'),
  );
  const cellDepth = Math.max(
    1,
    numberValue(context.parameters, 'cellDepth'),
  );

  return [
    centeredBlockIndex(context.centeredX, cellWidth),
    centeredBlockIndex(context.centeredY, cellHeight),
    centeredBlockIndex(context.centeredZ, cellDepth),
  ];
}
