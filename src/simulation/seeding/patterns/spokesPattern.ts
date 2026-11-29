import type { SeedCellContext } from '../seedTypes';
import {
  minGridSide,
  modulo,
  numberParameter,
  numberValue,
} from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';
import {
  createWarpParameters,
  getSeedWarp,
  hideWarpParameters,
  isSeedWarped,
  neighborSeedCellContext,
  WARP_NEIGHBOR_STEPS,
} from './seedWarp';

const TAU = Math.PI * 2;

export const spokesPattern: SeedPatternModule = {
  definition: {
    id: 'spokes',
    name: 'Spokes',
    description: 'Radial rays or proportional wedges, twisted into spirals with signed Twist, optionally warped.',
    stochastic: false,
    variantParameterId: 'widthMode',
    getParameters: (grid) => [
      {
        type: 'select',
        id: 'widthMode',
        label: 'Width mode',
        defaultValue: 'cells',
        options: [
          { value: 'cells', label: 'Cells' },
          { value: 'proportional', label: 'Proportional' },
        ],
      },
      numberParameter('count', 'Spokes', 8, 1, 32),
      numberParameter('thickness', 'Thickness', 1, 1, minGridSide(grid), 1, 'cells'),
      numberParameter('coverage', 'Thickness', 50, 1, 99, 1, '%'),
      numberParameter('rotation', 'Rotation', 0, 0, 360, 1, '°'),
      numberParameter('twist', 'Twist', 0, -8, 8, 0.25, 'turns'),
      ...createWarpParameters(),
    ],
  },
  evaluateCell: (context) => {
    const coordinates = spokeCoordinates(context);

    if (context.parameters.widthMode === 'proportional') {
      // Half a cycle filled and half empty gives equal angular spoke/gap widths
      // at every radius, including when Twist shifts the phase radially.
      return Math.abs(rayOffset(coordinates.phase))
        <= numberValue(context.parameters, 'coverage') / 200;
    }

    const ray = rayDistance(coordinates);

    if (Math.abs(ray.distance) <= numberValue(context.parameters, 'thickness') / 2) {
      return true;
    }

    // A warped ray can shift more than a cell per cell and slip between two
    // cells, so a cell also counts when its ray passes between it and its
    // right or lower neighbour.
    return isSeedWarped(context.parameters) && WARP_NEIGHBOR_STEPS.some(([dx, dy]) => {
      const neighbor = rayDistance(spokeCoordinates(neighborSeedCellContext(context, dx, dy)));

      return neighbor.spoke === ray.spoke
        && Math.sign(neighbor.distance) !== Math.sign(ray.distance);
    });
  },
  evaluateLineageSlot: (context) => {
    const { phase, count } = spokeCoordinates(context);

    return modulo(Math.round(phase), count);
  },
  getVisibleParameters: (parameters, controls) => {
    const hiddenWidth = parameters.widthMode === 'proportional' ? 'thickness' : 'coverage';

    return hideWarpParameters(
      controls.filter((control) => control.id !== hiddenWidth),
    );
  },
  // Warped spokes draw from the seed value.
  isStochastic: isSeedWarped,
};

function rayOffset(phase: number) {
  return modulo(phase + 0.5, 1) - 0.5;
}

// Signed distance across the nearest ray, and which ray it is. Converts
// angular phase to approximate distance normal to the spiral; at zero twist
// this is the exact distance to the nearest forward ray.
function rayDistance({
  radius,
  phase,
  count,
  twistRate,
}: ReturnType<typeof spokeCoordinates>) {
  const phaseOffset = rayOffset(phase);
  const angle = phaseOffset * TAU / count;
  const distance = Math.abs(angle) > Math.PI / 2
    ? radius
    : radius * Math.abs(Math.sin(angle))
      / Math.hypot(1, radius * twistRate * TAU / count);

  return {
    distance: Math.sign(phaseOffset) * distance,
    spoke: Math.round(phase - phaseOffset),
  };
}

function spokeCoordinates(context: SeedCellContext) {
  const count = Math.max(1, numberValue(context.parameters, 'count'));
  const radius = Math.hypot(context.centeredX, context.centeredY);
  const scale = Math.max(1, Math.min(context.boundsWidth, context.boundsHeight));
  const twistRate = numberValue(context.parameters, 'twist') / scale;
  const phase = Math.atan2(context.centeredY, context.centeredX) / TAU * count
    - radius * twistRate
    - numberValue(context.parameters, 'rotation') / 360 * count
    + warpPhase(context, radius, count);

  return { radius, phase, count, twistRate };
}

// Warp shifts each cell sideways across its spoke by the warp offset, as a
// phase change at its radius, so rays and wedges bend without thinning.
// Within the warp amount of the centre the shift tapers off, keeping the hub
// from scrambling.
function warpPhase(context: SeedCellContext, radius: number, count: number) {
  const warp = getSeedWarp(context);

  return warp
    ? warp.offset * count / (TAU * Math.max(radius, warp.amount, 1))
    : 0;
}
