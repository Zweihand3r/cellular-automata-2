import type { LifeLikeRule, NeighborCount } from '../simulation/rules/lifeLikeRule';

export const RULE_PRESETS: LifeLikeRule[] = [
  createRulePreset('conway', "Conway's Life", '3', '23'),
  createRulePreset('2x2', '2x2', '36', '125'),
  createRulePreset('34-life', '34 Life', '34', '34'),
  createRulePreset('amoeba', 'Amoeba', '357', '1358'),
  createRulePreset('anneal', 'Anneal / Vote 4/5', '4678', '35678'),
  createRulePreset('anti-life', 'AntiLife', '0123478', '01234678'),
  createRulePreset('assimilation', 'Assimilation', '345', '4567'),
  createRulePreset('b25-s4', 'B25/S4', '25', '4'),
  createRulePreset('bacteria', 'Bacteria', '34', '456'),
  createRulePreset('coagulations', 'Coagulations', '378', '235678'),
  createRulePreset('coral', 'Coral', '3', '45678'),
  createRulePreset('day-and-night', 'Day & Night', '3678', '34678'),
  createRulePreset('diamoeba', 'Diamoeba', '35678', '5678'),
  createRulePreset('dot-life', 'DotLife', '3', '023'),
  createRulePreset('dry-life', 'DryLife', '37', '23'),
  createRulePreset('eight-life', 'EightLife', '3', '238'),
  createRulePreset('flock', 'Flock', '3', '12'),
  createRulePreset('fredkin', 'Fredkin', '1357', '02468'),
  createRulePreset('gnarl', 'Gnarl', '1', '1'),
  createRulePreset('grounded-life', 'Grounded Life', '35', '23'),
  createRulePreset('high-life', 'HighLife', '36', '23'),
  createRulePreset('iceballs', 'Iceballs', '25678', '5678'),
  createRulePreset('inverse-life', 'InverseLife', '0123478', '34678'),
  createRulePreset('life-without-death', 'Life without Death', '3', '012345678'),
  createRulePreset('live-free-or-die', 'Live Free or Die', '2', '0'),
  createRulePreset('long-life', 'Long Life', '345', '5'),
  createRulePreset('majority-vote', 'Majority / Vote', '5678', '45678'),
  createRulePreset('maze', 'Maze', '3', '12345'),
  createRulePreset('maze-with-mice', 'Maze with Mice', '37', '12345'),
  createRulePreset('mazectric', 'Mazectric', '3', '1234'),
  createRulePreset('morley-move', 'Morley / Move', '368', '245'),
  createRulePreset('oscillators-rule', 'Oscillators Rule', '45', '1235'),
  createRulePreset('pedestrian-life', 'Pedestrian Life', '38', '23'),
  createRulePreset('pseudo-life', 'Pseudo Life', '357', '238'),
  createRulePreset('replicator', 'Replicator', '1357', '1357'),
  createRulePreset('seeds', 'Seeds', '2', ''),
  createRulePreset('serviettes', 'Serviettes', '234', ''),
  createRulePreset('stains', 'Stains', '3678', '235678'),
  createRulePreset('star-trek', 'Star Trek', '3', '0248'),
  createRulePreset('walled-cities', 'Walled Cities', '45678', '2345'),
];

export const DEFAULT_RULE = RULE_PRESETS[0];

function createRulePreset(
  id: string,
  name: string,
  birth: string,
  survival: string,
): LifeLikeRule {
  return {
    id,
    name,
    birth: parseNeighborCounts(birth),
    survival: parseNeighborCounts(survival),
  };
}

function parseNeighborCounts(counts: string): NeighborCount[] {
  return [...counts].map((count) => Number(count) as NeighborCount);
}
