import type { PatternRightsId } from './patternRights';

export const PATTERN_CATEGORIES = [
  'still-life',
  'oscillator',
  'spaceship',
  'methuselah',
  'gun',
  'puffer',
  'rake',
  'breeder',
  'replicator',
  'growth',
  'other',
] as const;

export const PATTERN_TAGS = [
  'diehard',
  'showcase',
] as const;

export type PatternCategory = (typeof PATTERN_CATEGORIES)[number];
export type PatternTag = (typeof PATTERN_TAGS)[number];

export type PatternDefinition = {
  category: PatternCategory;
  credit?: string;
  id: string;
  name: string;
  period?: number;
  rights: PatternRightsId;
  rle: string;
  ruleKey: string;
  tags?: readonly PatternTag[];
};

export const PATTERN_DEFINITIONS = [
  {
    category: 'still-life',
    id: 'life-b3s23-block',
    name: 'Block',
    period: 1,
    rights: 'golly',
    rle: '2o$2o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'still-life',
    id: 'life-b3s23-beehive',
    name: 'Beehive',
    period: 1,
    rights: 'golly',
    rle: 'b2o$o2bo$b2o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'still-life',
    id: 'life-b3s23-loaf',
    name: 'Loaf',
    period: 1,
    rights: 'golly',
    rle: 'b2o$o2bo$obo$bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'still-life',
    id: 'life-b3s23-boat',
    name: 'Boat',
    period: 1,
    rights: 'golly',
    rle: '2o$obo$bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'still-life',
    id: 'life-b3s23-tub',
    name: 'Tub',
    period: 1,
    rights: 'golly',
    rle: 'bo$obo$bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'oscillator',
    id: 'life-b3s23-blinker',
    name: 'Blinker',
    period: 2,
    rights: 'golly',
    rle: '3o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'oscillator',
    credit: 'Simon Norton',
    id: 'life-b3s23-toad',
    name: 'Toad',
    period: 2,
    rights: 'lifewiki-mirror',
    rle: 'b3o$3o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'oscillator',
    id: 'life-b3s23-beacon',
    name: 'Beacon',
    period: 2,
    rights: 'golly',
    rle: '2o$o$3bo$2b2o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'oscillator',
    id: 'life-b3s23-pulsar',
    name: 'Pulsar',
    period: 3,
    rights: 'golly',
    rle: '2b3o3b3o$$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o$$2b3o3b3o$o4bobo4bo$o4bobo4bo$o4bobo4bo$$2b3o3b3o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'oscillator',
    id: 'life-b3s23-pentadecathlon',
    name: 'Pentadecathlon',
    period: 15,
    rights: 'golly',
    rle: '2bo4bo$2ob4ob2o$2bo4bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'spaceship',
    id: 'life-b3s23-glider',
    name: 'Glider',
    period: 4,
    rights: 'golly',
    rle: 'b2o$2o$2bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'spaceship',
    id: 'life-b3s23-lwss',
    name: 'Lightweight spaceship',
    period: 4,
    rights: 'golly',
    rle: '4o$o3bo$o$bo2bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'spaceship',
    id: 'life-b3s23-mwss',
    name: 'Middleweight spaceship',
    period: 4,
    rights: 'golly',
    rle: '5o$o4bo$o$bo3bo$3bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'spaceship',
    id: 'life-b3s23-hwss',
    name: 'Heavyweight spaceship',
    period: 4,
    rights: 'golly',
    rle: '6o$o5bo$o$bo4bo$3b2o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'methuselah',
    id: 'life-b3s23-r-pentomino',
    name: 'R-pentomino',
    rights: 'golly',
    rle: 'b2o$2o$bo!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'methuselah',
    credit: 'Charles Corderman',
    id: 'life-b3s23-acorn',
    name: 'Acorn',
    rights: 'golly',
    rle: 'bo$3bo$2o2b3o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'methuselah',
    id: 'life-b3s23-diehard',
    name: 'Diehard',
    rights: 'lifewiki-mirror',
    rle: '6bo$2o$bo3b3o!',
    ruleKey: '2d:moore8:conway',
    tags: ['diehard'],
  },
  {
    category: 'gun',
    credit: 'Bill Gosper',
    id: 'life-b3s23-gosper-glider-gun',
    name: 'Gosper glider gun',
    period: 30,
    rights: 'lifewiki-mirror',
    rle: '24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'puffer',
    credit: 'Alan Hensel lifebc collection',
    id: 'life-b3s23-classic-puffer-train',
    name: 'Classic puffer train',
    period: 4,
    rights: 'golly',
    rle: '3bo$4bo$o3bo$b4o4$o$boo$bbo$bbo$bo3$3bo$4bo$o3bo$b4o!',
    ruleKey: '2d:moore8:conway',
  },
  {
    category: 'replicator',
    credit: 'Dominique Giard, 1999',
    id: 'life-b3578s23-2d-replicator',
    name: 'B3578/S23 two-dimensional replicator',
    rights: 'golly',
    rle: '3o$obo$3o2$4b3o$bo2bobo$4b3o!',
    ruleKey: '2d:moore8:b3578-s23',
  },
  {
    category: 'spaceship',
    credit: 'Possibly David Eppstein, as qualified by the source',
    id: 'life-b3457s4568-gems-spaceship',
    name: 'Gems c/5648 spaceship',
    period: 5648,
    rights: 'golly',
    rle: '4bo2bo$4b4o$2b8o$2b2ob2ob2o$obobo2bobobo$2ob6ob2o$ob3o2b3obo$3ob4ob3o$2ob6ob2o$b3o4b3o$b3o4b3o$3b2o2b2o$3bo4bo$5b2o!',
    ruleKey: '2d:moore8:gems',
  },
  {
    category: 'other',
    credit: 'Mirek Wojtowicz, June 1999',
    id: 'generations-b3457s2367c5-banner',
    name: 'Banner',
    rights: 'golly',
    rle: '19.2A$19.AD2A$20.DBA$17.D.A2BA$16.C2.3A$15.B2D2A$14.A2CA$11.D.A2BA$6.D3.C2.3A$4.2C3.B2D2A$4.2D2.A2CA$3.C2D.A2BA$2.2AD2.3A$.A2B2D2A$.AB2CA$.2BCA$ADBA$3A!',
    ruleKey: '2d:moore8:banners',
    tags: ['showcase'],
  },
  {
    category: 'puffer',
    credit: 'Tony Smith, 15 November 2010',
    id: 'generations-b37s3458c4-sawfish',
    name: 'Sawfish',
    period: 80,
    rights: 'golly',
    rle: '4.CA$4.B3A$.B3.C2A$C7A$.2ACA$4.A$3.C4A$3.B.C2A$4.B3A$4.CA!',
    ruleKey: '2d:moore8:b37-s3458-c4',
  },
  {
    category: 'growth',
    credit: 'gameoflifeboy, 30 June 2015',
    id: 'generations-b2s34568c10-unusual-ruler',
    name: 'Unusual ruler',
    rights: 'golly',
    rle: '2A$2A!',
    ruleKey: '2d:moore8:b2-s34568-c10',
  },
  {
    category: 'growth',
    credit: 'David Griffeath; experiment by Kellie Evans; MCell collection by Mirek Wojtowicz',
    id: 'hrot-r1-diamond-b1s0-gnarl',
    name: 'Gnarl',
    rights: 'golly',
    rle: 'bo$o!',
    ruleKey: '2d:von-neumann4:gnarl',
  },
  {
    category: 'other',
    credit: 'Connor Steppie, 17 November 2020; arrangement by Dave Greene',
    id: 'hrot-r2-checkerboard-crystal-chaos',
    name: 'Crystal chaos',
    rights: 'golly',
    rle: '3o251bo$3o252bo$b2o251bo$2o253bo!',
    ruleKey: '2d:checkerboard-12:crystal-chaos',
    tags: ['showcase'],
  },
] as const satisfies readonly PatternDefinition[];

export type PatternId = (typeof PATTERN_DEFINITIONS)[number]['id'];
export type PatternCatalogueDefinition = PatternDefinition & {
  id: PatternId;
};
