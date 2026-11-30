import { lerp } from '../../../../utilities/numberUtils';
import {
  numberParameter,
  numberValue,
} from '../../../seeding/patterns/seedPatternMath';
import type { SeedParameterValues } from '../../../seeding/seedTypes';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternModule,
} from '../volumeSeedTypes';
import { minVolumeSide } from '../volumeSeedPatternMath';
import { randomFromVolumeSeed } from '../volumeSeedRandom';

const DEFAULT_DENSITY_PERCENT = 18;
const DEFAULT_SCALE = 1;
const LINEAGE_RANDOM_SALT = 1;

export const noiseVolumeSeedPattern: VolumeSeedPatternModule = {
  definition: {
    description:
      'Seeded noise ranging from independent voxels to broad clusters.',
    getParameters: (dimensions) => [
      numberParameter(
        'density',
        'Density',
        DEFAULT_DENSITY_PERCENT,
        1,
        99,
        1,
        '%',
      ),
      numberParameter(
        'scale',
        'Scale',
        DEFAULT_SCALE,
        1,
        Math.max(1, Math.floor(minVolumeSide(dimensions) / 2)),
      ),
    ],
    id: 'noise',
    name: 'Noise',
    stochastic: true,
  },
  evaluateCell: (context) => (
    noiseForCell(context) < densityFor(context.parameters)
  ),
  evaluateLineageSlot: (context, lineageCount) => {
    const scale = scaleFor(context.parameters);
    const value = scale === 1
      ? randomFromVolumeSeed(
          context.seedValue,
          context.localX,
          context.localY,
          context.localZ,
          LINEAGE_RANDOM_SALT,
        )
      : smoothVolumeNoise(
          context.seedValue,
          context.centeredX / scale,
          context.centeredY / scale,
          context.centeredZ / scale,
          LINEAGE_RANDOM_SALT,
        );

    return Math.min(
      lineageCount - 1,
      Math.floor(value * lineageCount),
    );
  },
};

function noiseForCell(context: VolumeSeedCellContext) {
  const scale = scaleFor(context.parameters);

  if (scale === 1) {
    return randomFromVolumeSeed(
      context.seedValue,
      context.localX,
      context.localY,
      context.localZ,
    );
  }

  return smoothVolumeNoise(
    context.seedValue,
    context.centeredX / scale,
    context.centeredY / scale,
    context.centeredZ / scale,
  );
}

function densityFor(parameters: SeedParameterValues) {
  return Number(
    parameters.density ?? DEFAULT_DENSITY_PERCENT,
  ) / 100;
}

function scaleFor(parameters: SeedParameterValues) {
  return Math.max(
    1,
    numberValue(parameters, 'scale') || DEFAULT_SCALE,
  );
}

// Smooth value noise with features one unit across, 0 to 1; shared with the
// Volume age stamp.
export function smoothVolumeNoise(
  seedValue: string,
  x: number,
  y: number,
  z: number,
  salt = 0,
) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const tx = fade(x - x0);
  const ty = fade(y - y0);
  const tz = fade(z - z0);
  const sample = (sampleX: number, sampleY: number, sampleZ: number) => (
    randomFromVolumeSeed(
      seedValue,
      sampleX,
      sampleY,
      sampleZ,
      salt,
    )
  );
  const z0Top = lerp(
    sample(x0, y0, z0),
    sample(x0 + 1, y0, z0),
    tx,
  );
  const z0Bottom = lerp(
    sample(x0, y0 + 1, z0),
    sample(x0 + 1, y0 + 1, z0),
    tx,
  );
  const z1Top = lerp(
    sample(x0, y0, z0 + 1),
    sample(x0 + 1, y0, z0 + 1),
    tx,
  );
  const z1Bottom = lerp(
    sample(x0, y0 + 1, z0 + 1),
    sample(x0 + 1, y0 + 1, z0 + 1),
    tx,
  );

  return lerp(
    lerp(z0Top, z0Bottom, ty),
    lerp(z1Top, z1Bottom, ty),
    tz,
  );
}

function fade(value: number) {
  return value * value * (3 - 2 * value);
}
