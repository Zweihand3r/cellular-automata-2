import type { SeedParameterValues } from '../../../seeding/seedTypes';
import type { VolumeSeedPatternModule } from '../volumeSeedTypes';
import { spatialVolumeLineageSlot } from '../volumeSeedPatternMath';

const DEFAULT_RADIUS_PERCENT = 52;

export const sphereVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description: 'A deterministic solid sphere centered in the volume.',
    getParameters: () => [
      {
        defaultValue: DEFAULT_RADIUS_PERCENT,
        id: 'radius',
        label: 'Radius',
        max: 90,
        min: 10,
        step: 1,
        type: 'number',
        unit: '%',
      },
    ],
    id: 'sphere',
    name: 'Solid Sphere',
    stochastic: false,
  },
  evaluateCell: (context) => {
    const radius = radiusFor(context.parameters);
    const radiusSquared =
      context.normalizedX * context.normalizedX +
      context.normalizedY * context.normalizedY +
      context.normalizedZ * context.normalizedZ;

    return radiusSquared <= radius * radius;
  },
  evaluateLineageSlot: spatialVolumeLineageSlot,
};

function radiusFor(parameters: SeedParameterValues) {
  return Number(
    parameters.radius ?? DEFAULT_RADIUS_PERCENT,
  ) / 100;
}
