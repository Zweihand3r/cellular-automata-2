import {
  normalizeOuterTotalisticRule,
  type OuterTotalisticRule,
  type RulePresetProvenance,
} from '../simulation/rules/ruleCatalog';
import { parseRuleCounts } from '../simulation/rules/ruleNotation';
import {
  createRuleNeighborhoodMask,
  getRuleNeighborhoodId,
  MOORE24_RULE_NEIGHBORHOOD_OFFSETS,
  type RuleNeighborCount,
  type RuleNeighborhoodOffset,
} from '../simulation/rules/ruleNeighborhood';

export type ExtendedRulePreset = Omit<
  OuterTotalisticRule,
  'birth' | 'survival'
> & {
  birth: readonly RuleNeighborCount[];
  id: string;
  name: string;
  provenance: RulePresetProvenance;
  subtitle?: string;
  survival: readonly RuleNeighborCount[];
};

export type ExtendedRulePresetGroup = {
  id: string;
  label: string;
  neighborhoodOffsets: readonly RuleNeighborhoodOffset[];
  presets: readonly ExtendedRulePreset[];
};

const CHECKERBOARD_12_OFFSETS = createExtendedNeighborhoodOffsets(
  (x, y) => Math.abs(x + y) % 2 === 1,
);
const CROSS_8_OFFSETS = createExtendedNeighborhoodOffsets(
  (x, y) => x === 0 || y === 0,
);
const HASH_16_OFFSETS = createExtendedNeighborhoodOffsets(
  (x, y) => Math.abs(x) === 1 || Math.abs(y) === 1,
);
const FAR_CORNERS_8_OFFSETS = createExtendedNeighborhoodOffsets(
  (x, y) => (
    (Math.abs(x) === 2 && Math.abs(y) === 2)
    || Math.abs(x) + Math.abs(y) === 1
  ),
);
const MARINE_15_OFFSETS = createExtendedNeighborhoodOffsets(
  (x, y) => x >= -1 && y >= -1,
);

const CAVIEWER_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'CAViewer HROT collections',
  sourceUrls: [
    'https://jedlimlx.github.io/Cellular-Automaton-Viewer/wiki/Sample-Rules.html',
  ],
  tier: 'community',
};

const GOLLY_PATTERN_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'Golly pattern collection',
  sourceUrls: [
    'https://github.com/AlephAlpha/golly/blob/34de86c7ae41b9d82badb6fba6517418ea79dc05/Patterns/Larger-than-Life/crystal-chaos.rle',
  ],
  tier: 'catalogued',
};

const CONWAYLIFE_COMMUNITY_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'notation',
  sourceLabel: 'ConwayLife HROT community research',
  sourceUrls: [
    'https://conwaylife.com/forums/search.php?author_id=2299&sr=posts',
  ],
  tier: 'community',
};

const LIFEWIKI_LTL_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'LifeWiki Larger than Life catalog',
  sourceUrls: [
    'https://conwaylife.com/wiki/LTL',
  ],
  tier: 'catalogued',
};

const MARINE_PROVENANCE: RulePresetProvenance = {
  nameOrigin: 'documented',
  sourceLabel: 'LifeWiki Marine catalog',
  sourceUrls: [
    'https://conwaylife.com/wiki/OCA:Marine',
  ],
  tier: 'community',
};

export const EXTENDED_RULE_PRESET_GROUPS = [
  createExtendedRulePresetGroup({
    id: 'checkerboard-12',
    label: 'Checkerboard 12',
    neighborhoodOffsets: CHECKERBOARD_12_OFFSETS,
    presets: [
      {
        birth: '3,8',
        id: 'checkerboard-pedestrian-life',
        name: 'Checkerboard Pedestrian Life',
        provenance: {
          ...CAVIEWER_PROVENANCE,
          nameOrigin: 'documented',
        },
        stateCount: 5,
        survival: '2-3',
      },
      {
        birth: '4,11-12',
        id: 'crystal-chaos',
        name: 'Crystal Chaos',
        provenance: GOLLY_PATTERN_PROVENANCE,
        stateCount: 2,
        survival: '4-7,9-12',
      },
    ],
  }),
  createExtendedRulePresetGroup({
    id: 'cross-8',
    label: 'Cross 8',
    neighborhoodOffsets: CROSS_8_OFFSETS,
    presets: [
      {
        birth: '0-7',
        id: 'crosslife',
        name: 'CrossLife',
        provenance: {
          ...CONWAYLIFE_COMMUNITY_PROVENANCE,
          nameOrigin: 'documented',
        },
        stateCount: 2,
        survival: '3-4,6',
      },
      {
        birth: '0,2-4',
        id: 'cross-b0-2-4-s0-3-c2',
        name: 'B0234/S0123/C2',
        provenance: CAVIEWER_PROVENANCE,
        stateCount: 2,
        subtitle: 'App description · Six oscillators and a c/34 spaceship',
        survival: '0-3',
      },
    ],
  }),
  createExtendedRulePresetGroup({
    id: 'hash-16',
    label: 'Hash 16',
    neighborhoodOffsets: HASH_16_OFFSETS,
    presets: [
      {
        birth: '5-6',
        id: 'hash',
        name: 'Hash',
        provenance: LIFEWIKI_LTL_PROVENANCE,
        stateCount: 2,
        survival: '4-6',
      },
    ],
  }),
  createExtendedRulePresetGroup({
    id: 'far-corners-8',
    label: 'Far Corners 8',
    neighborhoodOffsets: FAR_CORNERS_8_OFFSETS,
    presets: [
      {
        birth: '3',
        id: 'far-corners-b3-s2-3-c2',
        name: 'B3/S23/C2',
        provenance: CONWAYLIFE_COMMUNITY_PROVENANCE,
        stateCount: 2,
        subtitle: 'App description · Compact c/2, c/3, and 4c/6 spaceships',
        survival: '2-3',
      },
    ],
  }),
  createExtendedRulePresetGroup({
    id: 'marine-15',
    label: 'Marine 15',
    neighborhoodOffsets: MARINE_15_OFFSETS,
    presets: [
      {
        birth: '6-8',
        id: 'marine',
        name: 'Marine',
        provenance: MARINE_PROVENANCE,
        stateCount: 2,
        survival: '4,6-9',
      },
    ],
  }),
] as const satisfies readonly ExtendedRulePresetGroup[];

type ExtendedRulePresetSource = Omit<
  ExtendedRulePreset,
  'birth' | 'stateCount' | 'survival'
> & {
  birth: string;
  stateCount: number;
  survival: string;
};

type ExtendedRulePresetGroupSource = Omit<
  ExtendedRulePresetGroup,
  'presets'
> & {
  presets: readonly ExtendedRulePresetSource[];
};

function createExtendedRulePresetGroup(
  source: ExtendedRulePresetGroupSource,
): ExtendedRulePresetGroup {
  const neighborhoodMask = createRuleNeighborhoodMask(
    source.neighborhoodOffsets,
  );

  if (
    neighborhoodMask.offsets.length !== source.neighborhoodOffsets.length
    || getRuleNeighborhoodId(neighborhoodMask) !== 'custom'
  ) {
    throw new Error(
      `Extended rule group ${source.id} requires a unique valid custom mask.`,
    );
  }

  const maxNeighborCount = neighborhoodMask.offsets.length;

  return {
    ...source,
    neighborhoodOffsets: neighborhoodMask.offsets,
    presets: source.presets.map((preset) => {
      const rule = normalizeOuterTotalisticRule({
        birth: parseRuleCounts(preset.birth, maxNeighborCount),
        stateCount: preset.stateCount,
        survival: parseRuleCounts(preset.survival, maxNeighborCount),
      }, maxNeighborCount);

      return {
        ...preset,
        birth: [...rule.birth] as RuleNeighborCount[],
        stateCount: rule.stateCount,
        survival: [...rule.survival] as RuleNeighborCount[],
      };
    }),
  };
}

function createExtendedNeighborhoodOffsets(
  includesOffset: (x: number, y: number) => boolean,
) {
  return MOORE24_RULE_NEIGHBORHOOD_OFFSETS.filter(
    ([x, y]) => includesOffset(x, y),
  ).map(
    ([x, y]): RuleNeighborhoodOffset => [x, y],
  );
}
