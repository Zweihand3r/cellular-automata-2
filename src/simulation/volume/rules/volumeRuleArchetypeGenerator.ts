import {
  getVolumeRulePresets,
  getVolumeRuleResearchAnchors,
  type VolumeRulePreset,
  type VolumeRuleResearchArchetypeId,
} from '../../../constants/volumeRulePresets';
import type {
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import {
  choose,
  randomInteger,
  rollChance,
} from '../../../utilities/randomUtils';
import {
  createRandomRuleForNeighborCount,
} from '../../rules/neighborhoodRuleRandomizer';
import {
  normalizeVolumeStateCount,
  type VolumeRule,
} from './volumeRule';

type CountBounds = readonly [min: number, max: number];
type CountSizeRange = readonly [min: number, max: number];

type RuleMutationProfile = {
  birthBandChance?: number;
  birthSize: CountSizeRange;
  exactPresetChance: number;
  spreadChance?: number;
  survivalBandChance?: number;
  survivalSize: CountSizeRange;
};

type ResearchEnvelope = {
  birth: CountBounds;
  survival: CountBounds;
};

type VolumeRuleCounts = {
  birth: number[];
  stateCount: number;
  survival: number[];
};

const MULTISTATE_RULE_CHANCE = 0.38;

const profiles: Record<
  VolumeRuleResearchArchetypeId,
  RuleMutationProfile
> = {
  balanced: {
    birthSize: [1, 2],
    exactPresetChance: 0.18,
    survivalBandChance: 0.28,
    survivalSize: [2, 4],
  },
  bloom: {
    birthBandChance: 0.3,
    birthSize: [1, 3],
    exactPresetChance: 0.1,
    survivalBandChance: 0.72,
    survivalSize: [3, 8],
  },
  cloud: {
    birthBandChance: 0.42,
    birthSize: [2, 3],
    exactPresetChance: 0.1,
    survivalBandChance: 0.6,
    survivalSize: [3, 6],
  },
  crystal: {
    birthSize: [1, 1],
    exactPresetChance: 0.2,
    survivalBandChance: 0.65,
    survivalSize: [2, 3],
  },
  domain: {
    birthBandChance: 0.85,
    birthSize: [2, 5],
    exactPresetChance: 0.08,
    survivalBandChance: 0.9,
    survivalSize: [4, 9],
  },
  filament: {
    birthSize: [1, 2],
    exactPresetChance: 0.1,
    spreadChance: 0.75,
    survivalSize: [2, 5],
  },
  maze: {
    birthSize: [1, 2],
    exactPresetChance: 0.1,
    survivalBandChance: 0.82,
    survivalSize: [3, 7],
  },
  parity: {
    birthSize: [2, 4],
    exactPresetChance: 0,
    survivalSize: [2, 5],
  },
  phoenix: {
    birthSize: [1, 3],
    exactPresetChance: 0,
    spreadChance: 0.4,
    survivalSize: [0, 1],
  },
  'sparse-geometry': {
    birthSize: [1, 3],
    exactPresetChance: 0.1,
    spreadChance: 0.86,
    survivalSize: [1, 3],
  },
};

export function createResearchCalibratedVolumeRule(
  neighborhoodId: VolumeNeighborhoodId,
  archetype: VolumeRuleResearchArchetypeId,
  maxNeighborCount: number,
): VolumeRuleCounts {
  const allPresets = getVolumeRulePresets(neighborhoodId);
  const multistatePresets = allPresets.filter(
    (preset) => preset.stateCount > 2,
  );
  const useMultistate =
    multistatePresets.length > 0 &&
    rollChance(MULTISTATE_RULE_CHANCE);
  const presets = allPresets.filter((preset) =>
    useMultistate
      ? preset.stateCount > 2
      : preset.stateCount === 2,
  );
  const anchors = getVolumeRuleResearchAnchors(
    neighborhoodId,
    archetype,
  ).filter((preset) =>
    useMultistate
      ? preset.stateCount > 2
      : preset.stateCount === 2,
  );
  const anchor = choose(anchors.length > 0 ? anchors : presets);
  const profile = profiles[archetype];

  if (rollChance(profile.exactPresetChance)) {
    return clonePresetRule(anchor);
  }

  const envelope = createResearchEnvelope(
    presets,
    maxNeighborCount,
  );
  const proceduralRule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    archetype,
  );
  const guide = {
    birth: projectCountsIntoBounds(
      proceduralRule.birth,
      maxNeighborCount,
      envelope.birth,
    ),
    survival: projectCountsIntoBounds(
      proceduralRule.survival,
      maxNeighborCount,
      envelope.survival,
    ),
  };

  if (archetype === 'parity') {
    return createParityRule(anchor, envelope, profile);
  }

  if (archetype === 'phoenix') {
    return createPhoenixRule(anchor, guide, envelope, profile);
  }

  return {
    birth: mutateCounts(
      anchor.birth,
      guide.birth,
      envelope.birth,
      profile.birthSize,
      profile.birthBandChance ?? 0,
      profile.spreadChance ?? 0,
    ),
    stateCount: createGeneratedStateCount(anchor),
    survival: mutateCounts(
      anchor.survival,
      guide.survival,
      envelope.survival,
      profile.survivalSize,
      profile.survivalBandChance ?? 0,
      profile.spreadChance ?? 0,
    ),
  };
}

function clonePresetRule(
  preset: VolumeRulePreset,
): VolumeRuleCounts {
  return {
    birth: [...preset.birth],
    stateCount: preset.stateCount,
    survival: [...preset.survival],
  };
}

function createResearchEnvelope(
  presets: readonly VolumeRulePreset[],
  maxNeighborCount: number,
): ResearchEnvelope {
  return {
    birth: expandBounds(
      presets.flatMap((preset) => preset.birth),
      1,
      maxNeighborCount,
    ),
    survival: expandBounds(
      presets.flatMap((preset) => preset.survival),
      0,
      maxNeighborCount,
    ),
  };
}

function expandBounds(
  counts: readonly number[],
  floor: number,
  ceiling: number,
): CountBounds {
  return [
    Math.max(floor, Math.min(...counts) - 1),
    Math.min(ceiling, Math.max(...counts) + 1),
  ];
}

function projectCountsIntoBounds(
  counts: readonly number[],
  sourceMax: number,
  bounds: CountBounds,
) {
  return dedupeSortCounts(
    counts.map((count) =>
      Math.round(
        bounds[0] +
        (count / Math.max(1, sourceMax)) *
        (bounds[1] - bounds[0]),
      ),
    ),
  );
}

function mutateCounts(
  anchorCounts: readonly number[],
  guideCounts: readonly number[],
  bounds: CountBounds,
  sizeRange: CountSizeRange,
  bandChance: number,
  spreadChance: number,
) {
  const capacity = bounds[1] - bounds[0] + 1;
  const minSize = Math.min(sizeRange[0], capacity);
  const maxSize = Math.min(sizeRange[1], capacity);
  const targetSize = randomInteger(minSize, maxSize);
  const jitterRadius = rollChance(spreadChance) ? 2 : 1;
  let counts = dedupeSortCounts(
    anchorCounts.map((count) =>
      rollChance(0.5)
        ? clampCount(
            count + randomInteger(-jitterRadius, jitterRadius),
            bounds,
          )
        : clampCount(count, bounds),
    ),
  );

  while (counts.length < targetSize) {
    const candidates = createCandidateCounts(
      counts,
      guideCounts,
      bounds,
      jitterRadius,
    );

    counts.push(choose(candidates));
    counts = dedupeSortCounts(counts);
  }

  while (counts.length > targetSize) {
    counts.splice(randomInteger(0, counts.length - 1), 1);
  }

  if (
    counts.length >= 2 &&
    rollChance(bandChance)
  ) {
    return createContiguousBand(counts, bounds, targetSize);
  }

  return dedupeSortCounts(counts);
}

function createCandidateCounts(
  counts: readonly number[],
  guideCounts: readonly number[],
  bounds: CountBounds,
  radius: number,
) {
  const unusedGuides = guideCounts.filter(
    (count) => !counts.includes(count),
  );

  if (unusedGuides.length > 0 && rollChance(0.64)) {
    return unusedGuides;
  }

  const nearbyCounts = rangeCounts(bounds[0], bounds[1]).filter(
    (count) =>
      !counts.includes(count) &&
      counts.some((current) =>
        Math.abs(count - current) <= radius,
      ),
  );

  if (nearbyCounts.length > 0) {
    return nearbyCounts;
  }

  return rangeCounts(bounds[0], bounds[1]).filter(
    (count) => !counts.includes(count),
  );
}

function createContiguousBand(
  counts: readonly number[],
  bounds: CountBounds,
  size: number,
) {
  const center = Math.round(
    counts.reduce((total, count) => total + count, 0) /
      counts.length,
  );
  const maxStart = bounds[1] - size + 1;
  const start = Math.max(
    bounds[0],
    Math.min(maxStart, center - Math.floor(size / 2)),
  );

  return rangeCounts(start, start + size - 1);
}

function createParityRule(
  anchor: VolumeRulePreset,
  envelope: ResearchEnvelope,
  profile: RuleMutationProfile,
): VolumeRuleCounts {
  const birthParity = randomInteger(0, 1);
  const survivalParity = rollChance(0.5)
    ? birthParity
    : 1 - birthParity;

  return {
    birth: createWindowedParityCounts(
      envelope.birth,
      birthParity,
      profile.birthSize,
      anchor.birth,
    ),
    stateCount: createGeneratedStateCount(anchor),
    survival: createWindowedParityCounts(
      envelope.survival,
      survivalParity,
      profile.survivalSize,
      anchor.survival,
    ),
  };
}

function createWindowedParityCounts(
  bounds: CountBounds,
  parity: number,
  sizeRange: CountSizeRange,
  anchorCounts: readonly number[],
) {
  const available = rangeCounts(bounds[0], bounds[1]).filter(
    (count) => count % 2 === parity,
  );
  const minSize = Math.min(sizeRange[0], available.length);
  const maxSize = Math.min(sizeRange[1], available.length);
  const targetSize = randomInteger(minSize, maxSize);
  const anchorCenter = anchorCounts.reduce(
    (total, count) => total + count,
    0,
  ) / Math.max(1, anchorCounts.length);
  const maxStartIndex = available.length - targetSize;
  const nearestStartIndex = rangeCounts(0, maxStartIndex).sort(
    (left, right) =>
      Math.abs(available[left] - anchorCenter) -
      Math.abs(available[right] - anchorCenter),
  )[0] ?? 0;
  const startIndex = rollChance(0.68)
    ? nearestStartIndex
    : randomInteger(0, maxStartIndex);

  return available.slice(startIndex, startIndex + targetSize);
}

function createPhoenixRule(
  anchor: VolumeRulePreset,
  guide: Pick<VolumeRuleCounts, 'birth' | 'survival'>,
  envelope: ResearchEnvelope,
  profile: RuleMutationProfile,
): VolumeRuleCounts {
  const birth = mutateCounts(
    anchor.birth,
    guide.birth,
    envelope.birth,
    profile.birthSize,
    0,
    profile.spreadChance ?? 0,
  );

  if (rollChance(0.62)) {
    return {
      birth,
      stateCount: createGeneratedStateCount(anchor),
      survival: [],
    };
  }

  const survivalCandidates = dedupeSortCounts([
    0,
    1,
    ...anchor.survival,
    ...guide.survival,
  ]).filter((count) =>
    count <= Math.min(2, envelope.survival[1]),
  );

  return {
    birth,
    stateCount: createGeneratedStateCount(anchor),
    survival: [choose(survivalCandidates)],
  };
}

function createGeneratedStateCount(
  anchor: Pick<VolumeRule, 'stateCount'>,
) {
  if (anchor.stateCount === 2 || rollChance(0.7)) {
    return anchor.stateCount;
  }

  return Math.max(
    3,
    normalizeVolumeStateCount(
      anchor.stateCount + randomInteger(-1, 1),
    ),
  );
}

function clampCount(
  count: number,
  bounds: CountBounds,
) {
  return Math.max(bounds[0], Math.min(bounds[1], count));
}

function dedupeSortCounts(
  counts: readonly number[],
) {
  return Array.from(new Set(counts)).sort(
    (left, right) => left - right,
  );
}

function rangeCounts(
  start: number,
  end: number,
) {
  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index,
  );
}
