import {
  centeredBandIndex,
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

const DEFAULT_SPACING = 5;
const DEFAULT_THICKNESS = 1;

export const planeBandsVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description:
      'Repeating axis-aligned or diagonal planes through the volume.',
    getParameters: (dimensions) => {
      const spacingMax = volumeSeedSpacingMax(dimensions);

      return [
        {
          defaultValue: 'diagonal',
          id: 'direction',
          label: 'Direction',
          options: [
            { label: 'Diagonal', value: 'diagonal' },
            { label: 'Horizontal (XZ)', value: 'horizontal' },
            { label: 'Vertical (YZ)', value: 'vertical' },
            { label: 'Depth (XY)', value: 'depth' },
          ],
          type: 'select',
        },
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
        numberParameter(
          'offset',
          'Phase Offset',
          0,
          offsetMin(
            dimensions.width +
            dimensions.height +
            dimensions.depth,
          ),
          offsetMax(
            dimensions.width +
            dimensions.height +
            dimensions.depth,
          ),
        ),
      ];
    },
    id: 'plane-bands',
    name: 'Planes',
    stochastic: false,
    variantParameterId: 'direction',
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
  const direction = String(
    context.parameters.direction ?? 'diagonal',
  );
  const position = direction === 'horizontal'
    ? context.centeredY
    : direction === 'vertical'
      ? context.centeredX
      : direction === 'depth'
        ? context.centeredZ
        : (
            context.centeredX +
            context.centeredY +
            context.centeredZ
          );

  return position + numberValue(context.parameters, 'offset');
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
