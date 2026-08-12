import { normalizeRuleStateCount } from './ruleStateCount';
import { hasZeroNeighborBirth } from './ruleSafety';

export type RuleInstrumentId = '2d' | '3d';
export type RuleStateFamily = 'binary' | 'generations';
export type RulePresetProvenanceTier =
  | 'catalogued'
  | 'community'
  | 'experiment';
export type RulePresetNameOrigin =
  | 'documented'
  | 'descriptive'
  | 'notation';
export type RulePresetCaution = 'experimental' | 'strobing';

export type OuterTotalisticRule = {
  birth: readonly number[];
  stateCount: number;
  survival: readonly number[];
};

export type RulePresetProvenance = {
  nameOrigin: RulePresetNameOrigin;
  sourceLabel: string;
  sourceUrls: readonly string[];
  tier: RulePresetProvenanceTier;
};

export type RulePresetRandomizerSettings = {
  caution?: RulePresetCaution;
  enabled: boolean;
  weight: number;
};

export type RuleCatalogEntry<
  TInstrumentId extends RuleInstrumentId = RuleInstrumentId,
  TNeighborhoodId extends string = string,
> = OuterTotalisticRule & {
  id: string;
  instrumentId: TInstrumentId;
  maxNeighborCount: number;
  name: string;
  neighborhoodId: TNeighborhoodId;
  provenance: RulePresetProvenance;
  randomizer: RulePresetRandomizerSettings;
  stateFamily: RuleStateFamily;
  subtitle?: string;
  traits?: readonly string[];
};

export type RulePresetDefinition<TNeighborhoodId extends string> =
  OuterTotalisticRule & {
    id: string;
    name: string;
    neighborhoodId: TNeighborhoodId;
    subtitle?: string;
  };

export type RulePresetSource<TNeighborhoodId extends string = string> = {
  id: string;
  name: string;
  neighborhoodId: TNeighborhoodId;
};

type RuleCatalogCreationOptions<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
> = {
  getMaxNeighborCount: (neighborhoodId: TNeighborhoodId) => number;
  getRandomizerSettings?: (
    definition: RulePresetDefinition<TNeighborhoodId>,
  ) => Partial<RulePresetRandomizerSettings> | undefined;
  getTraits?: (
    definition: RulePresetDefinition<TNeighborhoodId>,
  ) => readonly string[] | undefined;
  instrumentId: TInstrumentId;
  provenance: RulePresetProvenance;
};

const DEFAULT_PRESET_WEIGHT = 1;

export function createRuleCatalogEntries<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  definitions: readonly RulePresetDefinition<TNeighborhoodId>[],
  options: RuleCatalogCreationOptions<TInstrumentId, TNeighborhoodId>,
): RuleCatalogEntry<TInstrumentId, TNeighborhoodId>[] {
  validateProvenance(options.provenance);

  return definitions.map((definition) => {
    if (
      definition.id.trim().length === 0
      || definition.name.trim().length === 0
    ) {
      throw new Error('Rule catalog entries require a non-empty id and name.');
    }

    const maxNeighborCount = options.getMaxNeighborCount(
      definition.neighborhoodId,
    );
    const rule = normalizeOuterTotalisticRule(
      definition,
      maxNeighborCount,
    );
    const requestedSettings = options.getRandomizerSettings?.(definition);
    const caution = requestedSettings?.caution ?? (
      hasZeroNeighborBirth(rule) ? 'strobing' : undefined
    );
    const traits = options.getTraits?.(definition);

    return {
      ...rule,
      id: definition.id,
      instrumentId: options.instrumentId,
      maxNeighborCount,
      name: definition.name,
      neighborhoodId: definition.neighborhoodId,
      provenance: {
        ...options.provenance,
        sourceUrls: [...options.provenance.sourceUrls],
      },
      randomizer: {
        caution,
        enabled: requestedSettings?.enabled ?? true,
        weight: normalizePresetWeight(requestedSettings?.weight),
      },
      stateFamily: getRuleStateFamily(rule.stateCount),
      subtitle: normalizeOptionalText(definition.subtitle),
      traits: traits === undefined ? undefined : [...traits],
    };
  });
}

export function validateRuleCatalog<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  catalog: readonly RuleCatalogEntry<TInstrumentId, TNeighborhoodId>[],
) {
  const keys = new Set<string>();
  const nameKeys = new Set<string>();
  const ruleKeys = new Set<string>();

  for (const entry of catalog) {
    const key = getRuleCatalogEntryKey(entry);
    const nameKey = [
      entry.instrumentId,
      entry.neighborhoodId,
      entry.name.trim().toLowerCase(),
    ].join(':');
    const ruleKey = [
      entry.instrumentId,
      entry.neighborhoodId,
      entry.stateCount,
      entry.birth.join(','),
      entry.survival.join(','),
    ].join(':');

    if (keys.has(key)) {
      throw new Error(`Duplicate rule catalog entry: ${key}.`);
    }

    if (nameKeys.has(nameKey)) {
      throw new Error(`Duplicate rule catalog name: ${nameKey}.`);
    }

    if (ruleKeys.has(ruleKey)) {
      throw new Error(`Duplicate rule catalog configuration: ${ruleKey}.`);
    }

    keys.add(key);
    nameKeys.add(nameKey);
    ruleKeys.add(ruleKey);
  }

  return catalog;
}

export function normalizeOuterTotalisticRule(
  rule: OuterTotalisticRule,
  maxNeighborCount: number,
): OuterTotalisticRule {
  if (!Number.isInteger(maxNeighborCount) || maxNeighborCount < 1) {
    throw new Error('Rule domains require a positive integer neighbor count.');
  }

  const stateCount = normalizeRuleStateCount(rule.stateCount);

  if (stateCount !== rule.stateCount) {
    throw new Error(`Invalid rule state count: ${rule.stateCount}.`);
  }

  return {
    birth: normalizeNeighborCounts(rule.birth, maxNeighborCount),
    stateCount,
    survival: normalizeNeighborCounts(rule.survival, maxNeighborCount),
  };
}

export function getRuleStateFamily(stateCount: number): RuleStateFamily {
  return normalizeRuleStateCount(stateCount) === 2
    ? 'binary'
    : 'generations';
}

export function getRuleCatalogEntryKey(
  entry: Pick<
    RuleCatalogEntry,
    'id' | 'instrumentId' | 'neighborhoodId'
  >,
) {
  return `${entry.instrumentId}:${entry.neighborhoodId}:${entry.id}`;
}

export function createRulePresetSource<TNeighborhoodId extends string>(
  entry: Pick<
    RuleCatalogEntry<RuleInstrumentId, TNeighborhoodId>,
    'id' | 'name' | 'neighborhoodId'
  >,
): RulePresetSource<TNeighborhoodId> {
  return {
    id: entry.id,
    name: entry.name,
    neighborhoodId: entry.neighborhoodId,
  };
}

export function matchesRuleCatalogEntry<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  entry: RuleCatalogEntry<TInstrumentId, TNeighborhoodId>,
  instrumentId: TInstrumentId,
  neighborhoodId: TNeighborhoodId,
  rule: OuterTotalisticRule,
) {
  if (
    entry.instrumentId !== instrumentId
    || entry.neighborhoodId !== neighborhoodId
  ) {
    return false;
  }

  try {
    const normalizedRule = normalizeOuterTotalisticRule(
      rule,
      entry.maxNeighborCount,
    );

    return entry.stateCount === normalizedRule.stateCount
      && matchesCounts(entry.birth, normalizedRule.birth)
      && matchesCounts(entry.survival, normalizedRule.survival);
  } catch {
    return false;
  }
}

export function findMatchingRuleCatalogEntry<
  TInstrumentId extends RuleInstrumentId,
  TNeighborhoodId extends string,
>(
  catalog: readonly RuleCatalogEntry<TInstrumentId, TNeighborhoodId>[],
  instrumentId: TInstrumentId,
  neighborhoodId: TNeighborhoodId,
  rule: OuterTotalisticRule,
) {
  return catalog.find((entry) =>
    matchesRuleCatalogEntry(
      entry,
      instrumentId,
      neighborhoodId,
      rule,
    ),
  );
}

function normalizeNeighborCounts(
  counts: readonly number[],
  maxNeighborCount: number,
) {
  for (const count of counts) {
    if (
      !Number.isInteger(count)
      || count < 0
      || count > maxNeighborCount
    ) {
      throw new Error(
        `Invalid neighbor count ${count} for maximum ${maxNeighborCount}.`,
      );
    }
  }

  return Array.from(new Set(counts)).sort((left, right) => left - right);
}

function normalizePresetWeight(weight: number | undefined) {
  if (weight === undefined) {
    return DEFAULT_PRESET_WEIGHT;
  }

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error(`Invalid rule preset weight: ${weight}.`);
  }

  return weight;
}

function validateProvenance(provenance: RulePresetProvenance) {
  if (
    provenance.sourceLabel.trim().length === 0
    || provenance.sourceUrls.length === 0
    || provenance.sourceUrls.some((url) => url.trim().length === 0)
  ) {
    throw new Error(
      'Rule preset provenance requires a source label and at least one URL.',
    );
  }
}

function normalizeOptionalText(value: string | undefined) {
  const normalizedValue = value?.trim();

  return normalizedValue ? normalizedValue : undefined;
}

function matchesCounts(
  leftCounts: readonly number[],
  rightCounts: readonly number[],
) {
  return leftCounts.length === rightCounts.length
    && leftCounts.every(
      (count, index) => count === rightCounts[index],
    );
}
