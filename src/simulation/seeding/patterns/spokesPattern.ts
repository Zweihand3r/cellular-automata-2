import type { SeedCellContext } from '../seedTypes';
import {
  minGridSide,
  modulo,
  numberParameter,
  numberValue,
} from './seedPatternMath';
import type { SeedPatternModule } from './seedPatternModule';

const TAU = Math.PI * 2;

export const spokesPattern: SeedPatternModule = {
  definition: {
    id: 'spokes',
    name: 'Spokes',
    description: 'Radial rays or proportional wedges, twisted into spirals with signed Twist.',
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
    ],
  },
  evaluateCell: (context) => {
    const { radius, phase, count, twistRate } = spokeCoordinates(context);
    const phaseOffset = modulo(phase + 0.5, 1) - 0.5;

    if (context.parameters.widthMode === 'proportional') {
      // Half a cycle filled and half empty gives equal angular spoke/gap widths
      // at every radius, including when Twist shifts the phase radially.
      return Math.abs(phaseOffset) <= numberValue(context.parameters, 'coverage') / 200;
    }

    // Convert angular phase to approximate distance normal to the spiral.
    // At zero twist this is the exact distance to the nearest forward ray.
    const angle = phaseOffset * TAU / count;
    const distance = Math.abs(angle) > Math.PI / 2
      ? radius
      : radius * Math.abs(Math.sin(angle))
        / Math.hypot(1, radius * twistRate * TAU / count);

    return distance <= numberValue(context.parameters, 'thickness') / 2;
  },
  evaluateLineageSlot: (context) => {
    const { phase, count } = spokeCoordinates(context);

    return modulo(Math.round(phase), count);
  },
  getVisibleParameters: (parameters, controls) => {
    const hiddenWidth = parameters.widthMode === 'proportional' ? 'thickness' : 'coverage';

    return controls.filter((control) => control.id !== hiddenWidth);
  },
};

function spokeCoordinates(context: SeedCellContext) {
  const count = Math.max(1, numberValue(context.parameters, 'count'));
  const radius = Math.hypot(context.centeredX, context.centeredY);
  const scale = Math.max(1, Math.min(context.boundsWidth, context.boundsHeight));
  const twistRate = numberValue(context.parameters, 'twist') / scale;
  const phase = Math.atan2(context.centeredY, context.centeredX) / TAU * count
    - radius * twistRate
    - numberValue(context.parameters, 'rotation') / 360 * count;

  return { radius, phase, count, twistRate };
}
