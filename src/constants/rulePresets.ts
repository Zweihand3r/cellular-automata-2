import type { LifeLikeRule } from '../simulation/rules/lifeLikeRule';

export const RULE_PRESETS: LifeLikeRule[] = [
  {
    id: 'conway',
    name: 'Conway',
    birth: [3],
    survival: [2, 3],
  },
  {
    id: 'high-life',
    name: 'HighLife',
    birth: [3, 6],
    survival: [2, 3],
  },
  {
    id: 'seeds',
    name: 'Seeds',
    birth: [2],
    survival: [],
  },
  {
    id: 'day-and-night',
    name: 'Day & Night',
    birth: [3, 6, 7, 8],
    survival: [3, 4, 6, 7, 8],
  },
  {
    id: 'maze',
    name: 'Maze',
    birth: [3],
    survival: [1, 2, 3, 4, 5],
  },
  {
    id: 'replicator',
    name: 'Replicator',
    birth: [1, 3, 5, 7],
    survival: [1, 3, 5, 7],
  },
];

export const DEFAULT_RULE = RULE_PRESETS[0];
