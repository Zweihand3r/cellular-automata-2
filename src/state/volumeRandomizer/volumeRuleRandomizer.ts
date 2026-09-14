import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  findMatchingVolumeRuleCatalogEntry,
  VOLUME_RULE_CATALOG,
} from '../../constants/volumeRulePresets';
import type { OuterTotalisticRule } from '../../simulation/rules/ruleCatalog';
import {
  ensureCustomOuterTotalisticRule,
} from '../../simulation/rules/ruleCustomization';
import { getVolumeMaxNeighborCount } from '../../constants/volumeDefaults';
import {
  createCuratedRuleRandomizerResult,
  createProceduralRuleRandomizerResult,
  createVariationRuleRandomizerResult,
  resolveRuleRandomizerSource,
  selectCuratedRulePreset,
  selectRuleRandomizerNeighborhood,
  selectRuleStateFamily,
  type RandomSource,
  type RuleRandomizerMode,
  type RuleRandomizerResult,
} from '../../simulation/rules/ruleRandomizerContract';
import {
  createProceduralVolumeRule,
  createVolumeRuleVariation,
} from '../../simulation/volume/rules/volumeRuleRandomizer';
import type {
  VolumeInstrumentState,
  VolumeNeighborhoodId,
} from '../volume/volumeTypes';
import type {
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

const VOLUME_NEIGHBORHOODS = [
  'von-neumann-6',
  'moore-26',
] as const satisfies readonly VolumeNeighborhoodId[];

type VolumeRuleRandomizationOptions = {
  structured?: boolean;
};

export function createRandomVolumeRulePatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  mode: RuleRandomizerMode,
  options: VolumeRuleRandomizationOptions = {},
): Partial<VolumeInstrumentState> {
  return createVolumeRulePatch(
    createVolumeRuleRandomizerResult(
      mode,
      locks.ruleNeighborhood
        ? [state.neighborhoodId]
        : VOLUME_NEIGHBORHOODS,
      options,
    ),
  );
}

export function createRandomVolumeRuleForCurrentNeighborhoodPatch(
  state: VolumeInstrumentState,
  mode: RuleRandomizerMode,
): Partial<VolumeInstrumentState> {
  return createVolumeRulePatch(
    createVolumeRuleRandomizerResult(
      mode,
      [state.neighborhoodId],
    ),
  );
}

export function createVolumeRuleRandomizerResult(
  mode: RuleRandomizerMode,
  neighborhoodIds: readonly VolumeNeighborhoodId[],
  options: VolumeRuleRandomizationOptions = {},
  random: RandomSource = Math.random,
): RuleRandomizerResult<'3d', VolumeNeighborhoodId> | undefined {
  const source = resolveRuleRandomizerSource(mode, '3d', random);

  if (source === 'curated' || source === 'variation') {
    const anchor = selectCuratedRulePreset(
      VOLUME_RULE_CATALOG,
      {
        instrumentId: '3d',
        neighborhoodIds,
        neighborhoodWeights: RANDOMIZER_CONFIG['3d'].rule.neighborhoodWeights,
      },
      random,
    );

    if (anchor !== undefined) {
      return source === 'curated'
        ? createCuratedRuleRandomizerResult(anchor)
        : createVariationRuleRandomizerResult(
            ensureCustomVolumeRule(
              createVolumeRuleVariation(anchor),
              anchor.neighborhoodId,
              anchor.maxNeighborCount,
            ),
            anchor,
          );
    }

    if (mode !== 'mixed') {
      return undefined;
    }
  }

  const neighborhoodId = selectRuleRandomizerNeighborhood(
    {
      neighborhoodIds,
      neighborhoodWeights: RANDOMIZER_CONFIG['3d'].rule.neighborhoodWeights,
    },
    random,
  );
  const stateFamily = selectRuleStateFamily(
    { instrumentId: '3d' },
    random,
  );

  if (neighborhoodId === undefined || stateFamily === undefined) {
    return undefined;
  }

  return createProceduralRuleRandomizerResult(
    ensureCustomVolumeRule(
      createProceduralVolumeRule(
        neighborhoodId,
        stateFamily,
        options.structured,
      ),
      neighborhoodId,
      getVolumeMaxNeighborCount(neighborhoodId),
    ),
    {
      instrumentId: '3d',
      maxNeighborCount: getVolumeMaxNeighborCount(neighborhoodId),
      neighborhoodId,
    },
  );
}

function ensureCustomVolumeRule(
  rule: OuterTotalisticRule,
  neighborhoodId: VolumeNeighborhoodId,
  maxNeighborCount: number,
): OuterTotalisticRule {
  return ensureCustomOuterTotalisticRule(
    rule,
    maxNeighborCount,
    (candidate) => matchesNamedVolumeRule(candidate, neighborhoodId),
  );
}

function matchesNamedVolumeRule(
  rule: OuterTotalisticRule,
  neighborhoodId: VolumeNeighborhoodId,
) {
  return findMatchingVolumeRuleCatalogEntry(
    neighborhoodId,
    rule.birth,
    rule.stateCount,
    rule.survival,
  ) !== undefined;
}

function createVolumeRulePatch(
  result: RuleRandomizerResult<'3d', VolumeNeighborhoodId> | undefined,
): Partial<VolumeInstrumentState> {
  if (result === undefined) {
    return {};
  }

  return {
    birth: [...result.rule.birth],
    neighborhoodId: result.domain.neighborhoodId,
    stateCount: result.rule.stateCount,
    survival: [...result.rule.survival],
  };
}
