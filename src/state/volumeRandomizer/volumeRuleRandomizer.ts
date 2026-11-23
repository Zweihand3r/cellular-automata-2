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
  resolveFocusRuleRandomizerSource,
  resolveRuleRandomizerSource,
  selectCuratedRulePreset,
  selectRuleRandomizerNeighborhood,
  selectRuleStateFamily,
  type RandomSource,
  type RuleRandomizerMode,
  type RuleRandomizerResult,
  type RuleRandomizerSource,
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
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

type VolumeRuleRandomizerResult =
  RuleRandomizerResult<'3d', VolumeNeighborhoodId>;
type VolumeRuleCatalogEntry = (typeof VOLUME_RULE_CATALOG)[number];
type FocusVolumeRuleOptions = {
  focus: VolumeRandomizerFocus;
  preferCuratedRules: boolean;
};

const VOLUME_NEIGHBORHOODS = [
  'von-neumann-6',
  'moore-26',
] as const satisfies readonly VolumeNeighborhoodId[];

// Patterns draw Curated and Variation anchors only from presets with their
// trait (`VOLUME_RULE_TRAITS`); Random and the Forms use the whole catalogue.
const VOLUME_FOCUS_CURATED_RULE_TRAITS: Record<
  VolumeRandomizerFocus,
  readonly string[] | null
> = {
  random: null,
  structured: null,
  kaleidoscope: null,
  organic: null,
  crystal: ['crystal'],
  bursts: ['bursts'],
  fractals: ['fractal'],
};

// A generated rule that repeats a named preset is rerolled; if it still
// repeats one, that preset applies as curated. Toggling a count to make it
// Custom would break the look (Crystal's generator can write Crystal Growth
// 1 exactly).
const PRESET_REPEAT_REROLLS = 8;

// Rule shuffles follow the Randomize selector and keep the neighbourhood.
export function createRandomVolumeRuleForCurrentNeighborhoodPatch(
  state: VolumeInstrumentState,
  mode: RuleRandomizerMode,
): Partial<VolumeInstrumentState> {
  return createVolumeRulePatch(
    createVolumeRuleRandomizerResult(mode, state.neighborhoodId),
  );
}

// Global and section rolls follow the Focus and curated preference, not
// the Randomize selector.
export function createFocusVolumeRulePatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  options: FocusVolumeRuleOptions,
): Partial<VolumeInstrumentState> {
  return createVolumeRulePatch(
    createFocusVolumeRuleRandomizerResult(
      options,
      resolveCandidateNeighborhoods(state, locks),
    ),
  );
}

// Shuffles stay in the current neighbourhood; only Any falls back to
// Procedural when it has no anchor.
export function createVolumeRuleRandomizerResult(
  mode: RuleRandomizerMode,
  neighborhoodId: VolumeNeighborhoodId,
  random: RandomSource = Math.random,
): VolumeRuleRandomizerResult | undefined {
  const source = resolveRuleRandomizerSource(mode, '3d', random);

  if (source !== 'procedural') {
    const anchor = selectCuratedRulePreset(
      VOLUME_RULE_CATALOG,
      { instrumentId: '3d', neighborhoodIds: [neighborhoodId] },
      random,
    );

    if (anchor !== undefined) {
      return createAnchoredVolumeRuleRandomizerResult(anchor, source);
    }

    if (mode !== 'mixed') {
      return undefined;
    }
  }

  return createProceduralVolumeRuleRandomizerResult(
    neighborhoodId,
    'random',
    random,
  );
}

// The neighbourhood is chosen before the source, as in 2D focus rolls.
function createFocusVolumeRuleRandomizerResult(
  { focus, preferCuratedRules }: FocusVolumeRuleOptions,
  neighborhoodIds: readonly VolumeNeighborhoodId[],
  random: RandomSource = Math.random,
): VolumeRuleRandomizerResult | undefined {
  const neighborhoodId = selectRuleRandomizerNeighborhood(
    {
      neighborhoodIds,
      neighborhoodWeights: RANDOMIZER_CONFIG['3d'].rule.neighborhoodWeights[focus],
    },
    random,
  );

  if (neighborhoodId === undefined) {
    return undefined;
  }

  const anchor = selectCuratedRulePreset(
    getVolumeFocusRuleCatalog(focus),
    {
      instrumentId: '3d',
      neighborhoodIds: [neighborhoodId],
    },
    random,
  );
  const source = resolveFocusRuleRandomizerSource(
    {
      anchorAvailable: anchor !== undefined,
      preferCuratedRules,
      sourceWeights: RANDOMIZER_CONFIG['3d'].rule.sourceWeights[focus],
    },
    random,
  );

  return anchor !== undefined && source !== 'procedural'
    ? createAnchoredVolumeRuleRandomizerResult(anchor, source)
    : createProceduralVolumeRuleRandomizerResult(
        neighborhoodId,
        focus,
        random,
      );
}

function getVolumeFocusRuleCatalog(focus: VolumeRandomizerFocus) {
  const traits = VOLUME_FOCUS_CURATED_RULE_TRAITS[focus];

  if (traits === null) {
    return VOLUME_RULE_CATALOG;
  }

  const focusTraits = new Set<string>(traits);

  return VOLUME_RULE_CATALOG.filter((entry) =>
    entry.traits?.some((trait) => focusTraits.has(trait)) ?? false);
}

function resolveCandidateNeighborhoods(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): readonly VolumeNeighborhoodId[] {
  return locks.ruleNeighborhood
    ? [state.neighborhoodId]
    : VOLUME_NEIGHBORHOODS;
}

function createAnchoredVolumeRuleRandomizerResult(
  anchor: VolumeRuleCatalogEntry,
  source: Exclude<RuleRandomizerSource, 'procedural'>,
) {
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

function createProceduralVolumeRuleRandomizerResult(
  neighborhoodId: VolumeNeighborhoodId,
  focus: VolumeRandomizerFocus,
  random: RandomSource,
): VolumeRuleRandomizerResult | undefined {
  const stateFamily = selectRuleStateFamily(
    {
      instrumentId: '3d',
      stateFamilyWeights: RANDOMIZER_CONFIG['3d'].rule.stateFamilyWeights[focus],
    },
    random,
  );

  if (stateFamily === undefined) {
    return undefined;
  }

  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const createCandidate = () => createProceduralVolumeRule(
    neighborhoodId,
    stateFamily,
    RANDOMIZER_CONFIG['3d'].rule.proceduralProfileWeights[focus],
    RANDOMIZER_CONFIG['3d'].rule.stateCountBandWeights[focus],
  );
  let rule = createCandidate();

  for (
    let reroll = 0;
    reroll < PRESET_REPEAT_REROLLS
      && findNamedVolumeRule(rule, neighborhoodId) !== undefined;
    reroll += 1
  ) {
    rule = createCandidate();
  }

  const repeatedPreset = findNamedVolumeRule(rule, neighborhoodId);

  if (repeatedPreset !== undefined) {
    return createCuratedRuleRandomizerResult(repeatedPreset);
  }

  return createProceduralRuleRandomizerResult(
    rule,
    {
      instrumentId: '3d',
      maxNeighborCount,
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
  return findNamedVolumeRule(rule, neighborhoodId) !== undefined;
}

function findNamedVolumeRule(
  rule: OuterTotalisticRule,
  neighborhoodId: VolumeNeighborhoodId,
) {
  return findMatchingVolumeRuleCatalogEntry(
    neighborhoodId,
    rule.birth,
    rule.stateCount,
    rule.survival,
  );
}

function createVolumeRulePatch(
  result: VolumeRuleRandomizerResult | undefined,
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
