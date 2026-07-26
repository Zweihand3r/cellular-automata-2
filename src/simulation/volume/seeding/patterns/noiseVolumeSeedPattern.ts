import type { SeedParameterValues } from '../../../seeding/seedTypes';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternModule,
} from '../volumeSeedTypes';
import { randomFromVolumeSeed } from '../volumeSeedRandom';

const DEFAULT_DENSITY_PERCENT = 18;
const LINEAGE_RANDOM_SALT = 1;

export const noiseVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description: 'Independent seeded noise distributed throughout the volume.',
    getParameters: () => [
      {
        defaultValue: DEFAULT_DENSITY_PERCENT,
        id: 'density',
        label: 'Density',
        max: 50,
        min: 1,
        step: 1,
        type: 'number',
        unit: '%',
      },
    ],
    id: 'noise',
    name: '3D Noise',
    stochastic: true,
  },
  evaluateCell: (context) =>
    randomForCell(context) < densityFor(context.parameters),
  evaluateLineageSlot: (context, lineageCount) =>
    Math.min(
      lineageCount - 1,
      Math.floor(
        randomFromVolumeSeed(
          context.seedValue,
          context.x,
          context.y,
          context.z,
          LINEAGE_RANDOM_SALT,
        ) * lineageCount,
      ),
    ),
};

function randomForCell(context: VolumeSeedCellContext) {
  return randomFromVolumeSeed(
    context.seedValue,
    context.x,
    context.y,
    context.z,
  );
}

function densityFor(parameters: SeedParameterValues) {
  return Number(
    parameters.density ?? DEFAULT_DENSITY_PERCENT,
  ) / 100;
}
