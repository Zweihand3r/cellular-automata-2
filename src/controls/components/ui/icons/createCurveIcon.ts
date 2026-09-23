import {
  createLucideIcon,
  type IconNode,
  type LucideIcon,
} from 'lucide-react';

const CURVE_CHART_AXIS: IconNode[number] = [
  'path',
  {
    d: 'M3 3v16a2 2 0 0 0 2 2h16',
    key: 'curve-chart-axis',
  },
];

export function createCurveIcon(
  name: string,
  curvePath: string,
): LucideIcon {
  return createLucideIcon(name, [
    CURVE_CHART_AXIS,
    [
      'path',
      {
        d: curvePath,
        key: 'curve',
      },
    ],
  ]);
}
