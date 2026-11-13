import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  pickWeighted,
  pickWeightedKey,
  type RandomSource,
  type Weights,
} from '../../utilities/randomUtils';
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

export type { RandomSource } from '../../utilities/randomUtils';

type RuleNeighborhoodSelectionRequest<
  TNeighborhoodId extends string,
> = {
  neighborhoodIds: readonly TNeighborhoodId[];
  neighborhoodWeights?: Partial<Record<TNeighborhoodId, number>>;
};

type RuleStateFamilySelectionRequest = {
  instrumentId: RuleInstrumentId;
  stateFamilies?: readonly RuleStateFamily[];
  stateFamilyWeights?: Partial<Record<RuleStateFamily, number>>;
};

export const DEFAULT_RULE_RANDOMIZER_MODE: RuleRandomizerMode = 'curated';

export const RULE_RANDOMIZER_MODE_OPTIONS = [
  { id: 'mixed', label: 'Any' },
  { id: 'curated', label: 'Curated' },
  { id: 'variations', label: 'Variations' },
  { id: 'procedural', label: 'Procedural' },
] as const satisfies readonly {
  id: RuleRandomizerMode;
  label: string;
}[];

export function resolveRuleRandomizerSource(
  mode: RuleRandomizerMode,
  instrumentId: RuleInstrumentId,
  random: RandomSource = Math.random,
): RuleRandomizerSource {
  if (mode === 'mixed') {
    // Any shuffles use the broad Random focus mix.
    return pickWeightedKey(
      RANDOMIZER_CONFIG[instrumentId].rule.sourceWeights.random,
      undefined,
      random,
    );
  }

  return mode === 'variations' ? 'variation' : mode;
}

// Focus rolls choose the neighbourhood first, then a source it can supply.
// Procedural is always available. Preferring curated rules takes the exact
// preset whenever an eligible anchor exists and skips the source weights.
export function resolveFocusRuleRandomizerSource(
  {
    anchorAvailable,
    preferCuratedRules,
    sourceWeights,
  }: {
    anchorAvailable: boolean;
    preferCuratedRules: boolean;
    sourceWeights: Weights<RuleRandomizerSource>;
  },
  random: RandomSource = Math.random,
): RuleRandomizerSource {
  if (preferCuratedRules) {
    return anchorAvailable ? 'curated' : 'procedural';
  }

  return pickWeightedKey(
    sourceWeights,
    anchorAvailable ? undefined : ['procedural'],
    random,
  );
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

  return pickWeighted(
    availableNeighborhoods.map((value) => ({
      value,
      weight: request.neighborhoodWeights?.[value] ?? 1,
    })),
    random,
  );
}

export function selectRuleStateFamily(
  request: RuleStateFamilySelectionRequest,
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

  return pickWeighted(
    availableFamilies.map((value) => ({
      value,
      // Without request weights, focus-free picks use Random's.
      weight: request.stateFamilyWeights?.[value]
        ?? RANDOMIZER_CONFIG[request.instrumentId].rule.stateFamilyWeights.random[value],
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
      instrumentId: request.instrumentId,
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

  return pickWeighted(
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
