import {
  centeredBandIndex,
  isInCenteredBand,
  numberParameter,
  numberValue,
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
      'A repeating XYZ scaffold formed where axis-aligned bands intersect.',
    getParameters: (dimensions) => {
      const spacingMax = volumeSeedSpacingMax(dimensions);

      return [
        numberParameter(
          'spacing',
          'Spacing',
          DEFAULT_SPACING,
          1,
          spacingMax,
        ),
        numberParameter(
          'thickness',
          'Thickness',
          DEFAULT_THICKNESS,
          1,
          spacingMax,
        ),
      ];
    },
    id: 'lattice',
    name: '3D Lattice',
    stochastic: false,
  },
  evaluateCell: (context) => {
    const [xBand, yBand, zBand] = getLatticeBands(context);

    return (
      (xBand.active && yBand.active) ||
      (xBand.active && zBand.active) ||
      (yBand.active && zBand.active)
    );
  },
  evaluateLineageSlot: (context) => {
    const [xBand, yBand, zBand] = getLatticeBands(context);

    return (
      (xBand.active ? xBand.lineageIndex : 0) +
      (yBand.active ? yBand.lineageIndex : 0) +
      (zBand.active ? zBand.lineageIndex : 0)
    );
  },
};

function getLatticeBands(context: VolumeSeedCellContext) {
  const spacing = Math.max(
    1,
    numberValue(context.parameters, 'spacing') || DEFAULT_SPACING,
  );
  const thickness = Math.max(
    1,
    numberValue(context.parameters, 'thickness') || DEFAULT_THICKNESS,
  );
  const period = spacing + thickness;

  return [
    createBand(context.centeredX, period, thickness, 1),
    createBand(context.centeredY, period, thickness, 3),
    createBand(context.centeredZ, period, thickness, 5),
  ];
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
