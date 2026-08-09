import {
  getRuleCatalogEntryKey,
  normalizeOuterTotalisticRule,
  type OuterTotalisticRule,
  type RuleCatalogEntry,
  type RuleInstrumentId,
  type RuleStateFamily,
} from './ruleCatalog';

export type RuleRandomizerMode =
  | 'curated'
  | 'variations'
  | 'procedural'
  | 'mixed';

export type RuleRandomizerSource =
  | 'curated'
  | 'variation'
  | 'procedural';

export type RuleRandomizerDomain<
  TInstrumentId extends RuleInstrumentId = RuleInstrumentId,
  TNeighborhoodId extends string = string,
> = {
  instrumentId: TInstrumentId;
  maxNeighborCount: number;
  neighborhoodId: TNeighborhoodId;
};

export type RuleRandomizerRequest<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
> = {
  includeCautions?: boolean;
  instrumentId: TInstrumentId;
  mode: RuleRandomizerMode;
  neighborhoodIds: readonly TNeighborhoodId[];
  neighborhoodWeights?: Partial<Record<TNeighborhoodId, number>>;
  stateFamilies?: readonly RuleStateFamily[];
  stateFamilyWeights?: Partial<Record<RuleStateFamily, number>>;
};

export type RuleCatalogSelectionRequest<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
> = Omit<
  RuleRandomizerRequest<TInstrumentId, TNeighborhoodId>,
  'mode'
>;

export type RuleRandomizerOrigin =
  | {
      kind: 'curated';
      presetId: string;
      presetKey: string;
      presetName: string;
    }
  | {
      anchorPresetId: string;
      anchorPresetKey: string;
      anchorPresetName: string;
      kind: 'variation';
    }
  | { kind: 'procedural' };

export type RuleRandomizerResult<
  TInstrumentId extends RuleInstrumentId = RuleInstrumentId,
  TNeighborhoodId extends string = string,
> = {
  domain: RuleRandomizerDomain<TInstrumentId, TNeighborhoodId>;
  identity: {
    id: string;
    name: string;
  };
  origin: RuleRandomizerOrigin;
  rule: OuterTotalisticRule;
};

export type RandomSource = () => number;

type RuleNeighborhoodSelectionRequest<
  TNeighborhoodId extends string,
> = {
  neighborhoodIds: readonly TNeighborhoodId[];
  neighborhoodWeights?: Partial<Record<TNeighborhoodId, number>>;
};

type RuleStateFamilySelectionRequest = {
  stateFamilies?: readonly RuleStateFamily[];
  stateFamilyWeights?: Partial<Record<RuleStateFamily, number>>;
};

type WeightedValue<T> = {
  value: T;
  weight: number;
};

const DEFAULT_STATE_FAMILY_WEIGHTS: Record<RuleStateFamily, number> = {
  binary: 0.6,
  generations: 0.4,
};

const MIXED_SOURCE_WEIGHTS: readonly WeightedValue<RuleRandomizerSource>[] = [
  { value: 'curated', weight: 0.55 },
  { value: 'variation', weight: 0.3 },
  { value: 'procedural', weight: 0.15 },
];

export const DEFAULT_RULE_RANDOMIZER_MODE: RuleRandomizerMode = 'curated';

export const RULE_RANDOMIZER_MODE_OPTIONS = [
  { id: 'curated', label: 'Curated' },
  { id: 'variations', label: 'Variations' },
  { id: 'procedural', label: 'Procedural' },
  { id: 'mixed', label: 'Mixed' },
] as const satisfies readonly {
  id: RuleRandomizerMode;
  label: string;
}[];

export function resolveRuleRandomizerSource(
  mode: RuleRandomizerMode,
  random: RandomSource = Math.random,
): RuleRandomizerSource {
  if (mode === 'mixed') {
    return chooseWeighted(MIXED_SOURCE_WEIGHTS, random);
  }

  return mode === 'variations' ? 'variation' : mode;
}

export function isRuleRandomizerMode(
  value: unknown,
): value is RuleRandomizerMode {
  return RULE_RANDOMIZER_MODE_OPTIONS.some(
    (option) => option.id === value,
  );
}

export function selectRuleRandomizerNeighborhood<
  TNeighborhoodId extends string,
>(
  request: RuleNeighborhoodSelectionRequest<TNeighborhoodId>,
  random: RandomSource = Math.random,
) {
  const availableNeighborhoods = Array.from(
    new Set(request.neighborhoodIds),
  );

  if (availableNeighborhoods.length === 0) {
    return undefined;
  }

  return chooseWeighted(
    availableNeighborhoods.map((value) => ({
      value,
      weight: request.neighborhoodWeights?.[value] ?? 1,
    })),
    random,
  );
}

export function selectRuleStateFamily(
  request: RuleStateFamilySelectionRequest = {},
  random: RandomSource = Math.random,
) {
  const availableFamilies = Array.from(
    new Set<RuleStateFamily>(
      request.stateFamilies ?? ['binary', 'generations'],
    ),
  );

  if (availableFamilies.length === 0) {
    return undefined;
  }

  return chooseWeighted(
    availableFamilies.map((value) => ({
      value,
      weight: request.stateFamilyWeights?.[value]
        ?? DEFAULT_STATE_FAMILY_WEIGHTS[value],
    })),
    random,
  );
}

export function selectCuratedRulePreset<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  catalog: readonly RuleCatalogEntry<TInstrumentId, TNeighborhoodId>[],
  request: RuleCatalogSelectionRequest<TInstrumentId, TNeighborhoodId>,
  random: RandomSource = Math.random,
) {
  const requestedNeighborhoods = Array.from(
    new Set(request.neighborhoodIds),
  );
  const requestedFamilies = Array.from(new Set<RuleStateFamily>(
    request.stateFamilies ?? ['binary', 'generations'],
  ));
  const eligibleCatalog = catalog.filter((entry) =>
    entry.instrumentId === request.instrumentId
    && requestedNeighborhoods.includes(entry.neighborhoodId)
    && requestedFamilies.includes(entry.stateFamily)
    && entry.randomizer.enabled
    && (request.includeCautions || entry.randomizer.caution === undefined),
  );
  const availableNeighborhoods = requestedNeighborhoods.filter(
    (neighborhoodId) => eligibleCatalog.some(
      (entry) => entry.neighborhoodId === neighborhoodId,
    ),
  );

  if (availableNeighborhoods.length === 0) {
    return undefined;
  }

  const neighborhoodId = selectRuleRandomizerNeighborhood(
    {
      neighborhoodIds: availableNeighborhoods,
      neighborhoodWeights: request.neighborhoodWeights,
    },
    random,
  );

  if (neighborhoodId === undefined) {
    return undefined;
  }

  const neighborhoodCatalog = eligibleCatalog.filter(
    (entry) => entry.neighborhoodId === neighborhoodId,
  );
  const availableFamilies = requestedFamilies.filter((stateFamily) =>
    neighborhoodCatalog.some((entry) => entry.stateFamily === stateFamily),
  );

  if (availableFamilies.length === 0) {
    return undefined;
  }

  const stateFamily = selectRuleStateFamily(
    {
      stateFamilies: availableFamilies,
      stateFamilyWeights: request.stateFamilyWeights,
    },
    random,
  );

  if (stateFamily === undefined) {
    return undefined;
  }
  const familyCatalog = neighborhoodCatalog.filter(
    (entry) => entry.stateFamily === stateFamily,
  );

  return chooseWeighted(
    familyCatalog.map((value) => ({
      value,
      weight: value.randomizer.weight,
    })),
    random,
  );
}

export function createCuratedRuleRandomizerResult<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  preset: RuleCatalogEntry<TInstrumentId, TNeighborhoodId>,
): RuleRandomizerResult<TInstrumentId, TNeighborhoodId> {
  return {
    domain: getPresetDomain(preset),
    identity: {
      id: preset.id,
      name: preset.name,
    },
    origin: {
      kind: 'curated',
      presetId: preset.id,
      presetKey: getRuleCatalogEntryKey(preset),
      presetName: preset.name,
    },
    rule: cloneRule(preset),
  };
}

export function createVariationRuleRandomizerResult<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  rule: OuterTotalisticRule,
  anchor: RuleCatalogEntry<TInstrumentId, TNeighborhoodId>,
): RuleRandomizerResult<TInstrumentId, TNeighborhoodId> {
  return {
    domain: getPresetDomain(anchor),
    identity: getCustomIdentity(),
    origin: {
      anchorPresetId: anchor.id,
      anchorPresetKey: getRuleCatalogEntryKey(anchor),
      anchorPresetName: anchor.name,
      kind: 'variation',
    },
    rule: normalizeOuterTotalisticRule(
      rule,
      anchor.maxNeighborCount,
    ),
  };
}

export function createProceduralRuleRandomizerResult<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  rule: OuterTotalisticRule,
  domain: RuleRandomizerDomain<TInstrumentId, TNeighborhoodId>,
): RuleRandomizerResult<TInstrumentId, TNeighborhoodId> {
  return {
    domain: { ...domain },
    identity: getCustomIdentity(),
    origin: { kind: 'procedural' },
    rule: normalizeOuterTotalisticRule(
      rule,
      domain.maxNeighborCount,
    ),
  };
}

export function isCustomRuleRandomizerResult(
  result: RuleRandomizerResult,
) {
  return result.origin.kind !== 'curated';
}

function getPresetDomain<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  preset: RuleCatalogEntry<TInstrumentId, TNeighborhoodId>,
): RuleRandomizerDomain<TInstrumentId, TNeighborhoodId> {
  return {
    instrumentId: preset.instrumentId,
    maxNeighborCount: preset.maxNeighborCount,
    neighborhoodId: preset.neighborhoodId,
  };
}

function cloneRule(rule: OuterTotalisticRule): OuterTotalisticRule {
  return {
    birth: [...rule.birth],
    stateCount: rule.stateCount,
    survival: [...rule.survival],
  };
}

function getCustomIdentity() {
  return {
    id: 'custom',
    name: 'Custom',
  };
}

function chooseWeighted<T>(
  options: readonly WeightedValue<T>[],
  random: RandomSource,
) {
  if (options.length === 0) {
    throw new Error('Cannot choose from an empty weighted collection.');
  }

  const weightedOptions = options.filter(
    (option) => Number.isFinite(option.weight) && option.weight > 0,
  );

  if (weightedOptions.length === 0) {
    return options[0].value;
  }

  const totalWeight = weightedOptions.reduce(
    (total, option) => total + option.weight,
    0,
  );
  const normalizedRandom = Math.max(0, Math.min(1, random()));
  const roll = normalizedRandom * totalWeight;
  let cursor = 0;

  for (const option of weightedOptions) {
    cursor += option.weight;

    if (roll < cursor) {
      return option.value;
    }
  }

  return weightedOptions[weightedOptions.length - 1].value;
}
