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

const DEFAULT_SPACING = 5;
const DEFAULT_THICKNESS = 1;

export const planeBandsVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description:
      'Repeating diagonal voxel planes spanning all three volume axes.',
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
    id: 'plane-bands',
    name: 'Plane Bands',
    stochastic: false,
  },
  evaluateCell: (context) => {
    const { period, thickness } = getBandSettings(context);

    return isInCenteredBand(
      getPlanePosition(context),
      period,
      thickness,
    );
  },
  evaluateLineageSlot: (context) => {
    const { period, thickness } = getBandSettings(context);

    return centeredBandIndex(
      getPlanePosition(context),
      period,
      thickness,
    );
  },
};

function getPlanePosition(context: VolumeSeedCellContext) {
  return context.centeredX + context.centeredY + context.centeredZ;
}

function getBandSettings(context: VolumeSeedCellContext) {
  const spacing = Math.max(
    1,
    numberValue(context.parameters, 'spacing') || DEFAULT_SPACING,
  );
  const thickness = Math.max(
    1,
    numberValue(context.parameters, 'thickness') || DEFAULT_THICKNESS,
  );

  return {
    period: spacing + thickness,
    thickness,
  };
}
