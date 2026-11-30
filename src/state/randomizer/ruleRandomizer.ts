import {
  RANDOMIZER_CONFIG,
  type FocusPresetShare,
  type FocusRuleBlend,
} from '../../constants/randomizerConfig';
import {
  findMatchingRuleCatalogEntry,
  RULE_CATALOG,
  type RuleTrait,
} from '../../constants/rulePresets';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRandomNeighborhoodRule,
  createRandomRuleForNeighborCount,
} from '../../simulation/rules/neighborhoodRuleRandomizer';
import {
  createRulePresetSource,
  type OuterTotalisticRule,
  type RuleCatalogEntry,
  type RuleStateFamily,
} from '../../simulation/rules/ruleCatalog';
import { createOppositeRule } from '../../simulation/rules/ruleOpposite';
import {
  createRuleSplitTransition,
} from '../../simulation/rules/ruleSplit';
import {
  ensureCustomOuterTotalisticRule,
} from '../../simulation/rules/ruleCustomization';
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
  RULE_NEIGHBORHOODS,
  createRuleNeighborhoodMask,
  createRuleNeighborhoodPresetMask,
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborCount,
  type RuleNeighborhoodId,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  createRandomRuleStateCount,
} from '../../simulation/rules/ruleStateCountRandomizer';
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type { InstrumentRuleRollRole } from './randomizerStrategyTypes';

type RuleRandomizationOptions = {
  randomizeNeighborhood: boolean;
};

type FocusRuleOptions = {
  focus: InstrumentRuleRollRole;
  preferCuratedRules: boolean;
  // Presets this roll leaves out (Mandala's Region B: those not paired
  // with Region A's preset).
  excludedPresetIds?: readonly string[];
};

type FocusRuleRandomizationOptions = RuleRandomizationOptions
  & FocusRuleOptions
  & {
    // Region B's roll, which keeps Region A's preset share (below).
    regionB?: boolean;
    // False skips `rule.focusRuleBlends`: Corona's boiling interiors need a
    // roll that seeds the whole sun and a look whose Age starts on a colour
    // (instrumentRandomizer.ts, coronaLook.ts).
    blendAllowed?: boolean;
    // True takes the blend whatever its chance (Rivers' lava under a lava
    // preset), still only in a neighbourhood the blend supports.
    blendForced?: boolean;
  };

type InstrumentRuleRandomizerResult =
  RuleRandomizerResult<'2d', RuleNeighborhoodId>;
type StandardRuleCatalogEntry =
  RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>;

const REGION_B_DISTINCT_RULE_ATTEMPTS = 4;

// Curated and Variation anchors each focus may use, besides its
// `rule.curatedPresetIds`; null keeps the whole catalogue. Pairing roles
// left out (Corona's boiling interiors and every Rivers, Coast, Mirror, and
// Mandala role) roll only their curated lists.
const FOCUS_CURATED_RULE_TRAITS: Readonly<
  Partial<Record<InstrumentRuleRollRole, readonly RuleTrait[] | null>>
> = {
  random: null,
  structured: null,
  kaleidoscope: null,
  organic: null,
  maze: ['maze'],
  bloom: ['blooming'],
  circuit: ['circuit'],
  traces: ['traces'],
  islands: ['domain'],
  waves: ['waves'],
  geometric: ['symmetric-growth'],
  // Worms and Microbes anchor only on their listed presets
  // (`curatedPresetIds`).
  worms: [],
  microbes: [],
  // Corona (regionPairings.ts): a bloom or maze inside Region A (the
  // Regions role), life-like rules outside.
  regions: ['blooming', 'maze'],
  'corona-outside': ['life-like'],
};

// Rule shuffles follow the Randomize selector and keep the neighbourhood.
export function createRandomRulePatch(
  state: InstrumentState,
  mode: RuleRandomizerMode,
): Partial<InstrumentState> {
  return createRulePatch(
    state,
    createRuleRandomizerResult(state, mode),
  );
}

// Global and section rolls follow the Focus and curated preference, not the
// Randomize selector.
export function createFocusRulePatch(
  state: InstrumentState,
  options: FocusRuleRandomizationOptions,
): Partial<InstrumentState> {
  return createRulePatch(
    state,
    createFocusRuleRandomizerResult(state, options),
  );
}

export function createFocusRegionBRulePatch(
  state: InstrumentState,
  options: FocusRuleOptions,
  random: RandomSource = Math.random,
): Partial<InstrumentState> {
  const createResult = () => createFocusRuleRandomizerResult(
    state,
    { ...options, randomizeNeighborhood: false, regionB: true },
    random,
  );
  let result = createResult();

  for (
    let attempt = 1;
    result !== undefined
      && rulesHaveSameTransition(result.rule, state.rule)
      && attempt < REGION_B_DISTINCT_RULE_ATTEMPTS;
    attempt += 1
  ) {
    result = createResult();
  }

  if (result === undefined) {
    return {};
  }

  return {
    ruleSplit: {
      ...state.ruleSplit,
      secondaryRule: createRuleSplitTransition(createInstrumentRule(result)),
      secondaryRulePresetSource: createRandomRulePresetSource(result),
    },
  };
}

// Mirror's Region B: the opposite of Region A's binary rule in the shared
// neighbourhood (ruleOpposite.ts), named after the preset it matches (Life's
// is AntiLife). A Generations Region A has no opposite, so Region B stays.
export function createOppositeRegionBRulePatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  const opposite = createOppositeRule(
    state.rule,
    getActiveRuleNeighborCount(state.ruleNeighborhoodMask),
  );

  if (opposite === undefined) {
    return {};
  }

  const neighborhoodId = getRuleNeighborhoodId(state.ruleNeighborhoodMask);
  const preset = isStandardRuleNeighborhoodId(neighborhoodId)
    ? findMatchingRuleCatalogEntry(neighborhoodId, opposite)
    : undefined;

  return {
    ruleSplit: {
      ...state.ruleSplit,
      secondaryRule: createRuleSplitTransition({
        ...opposite,
        id: preset?.id ?? 'custom',
        name: preset?.name ?? 'Custom',
      }),
      secondaryRulePresetSource: preset && isStandardRuleNeighborhoodId(neighborhoodId)
        ? createRulePresetSource({
            id: preset.id,
            name: preset.name,
            neighborhoodId,
          })
        : null,
    },
  };
}

// Shuffles stay in the current neighbourhood; only Any falls back to
// Procedural when it has no anchor.
function createRuleRandomizerResult(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  random: RandomSource = Math.random,
): InstrumentRuleRandomizerResult | undefined {
  const neighborhoodId = getRuleNeighborhoodId(state.ruleNeighborhoodMask);

  if (!isStandardRuleNeighborhoodId(neighborhoodId)) {
    return createCustomNeighborhoodRuleRandomizerResult(
      state,
      'random',
      random,
    );
  }

  const source = resolveRuleRandomizerSource(mode, '2d', random);

  if (source !== 'procedural') {
    const anchor = selectCuratedRulePreset(
      RULE_CATALOG,
      { instrumentId: '2d', neighborhoodIds: [neighborhoodId] },
      random,
    );

    if (anchor !== undefined) {
      return createAnchoredRuleRandomizerResult(anchor, source, random);
    }

    if (mode !== 'mixed') {
      return undefined;
    }
  }

  return createProceduralRuleRandomizerResultForNeighborhood(
    neighborhoodId,
    'random',
    random,
  );
}

// The neighbourhood is chosen before the source so thin catalogue coverage
// cannot skew it; a neighbourhood without anchors uses the focus profile.
// Some focuses pick a preset outright (`rule.focusPresetShares`) or take
// another focus's rule roll (`rule.focusRuleBlends`) on a share of their
// rolls.
function createFocusRuleRandomizerResult(
  state: InstrumentState,
  options: FocusRuleRandomizationOptions,
  random: RandomSource = Math.random,
): InstrumentRuleRandomizerResult | undefined {
  const sharedPreset = selectFocusSharedPreset(state, options, random);

  if (sharedPreset !== undefined) {
    return createCuratedRuleRandomizerResult(sharedPreset);
  }

  const blend = resolveFocusRuleBlend(state, options, random);

  const excludedPresetIds = options.excludedPresetIds ?? [];

  return blend
    ? rollFocusRule(
        state,
        { ...options, focus: blend.focus },
        random,
        [...blend.excludedPresetIds, ...excludedPresetIds],
      )
    : rollFocusRule(state, options, random, excludedPresetIds);
}

// A shared preset rolls only when the neighbourhood is free or already the
// preset's. Seeds follow Region A's preset, so Region B takes a shared preset
// exactly when Region A has one: Islands never pairs SediMental's sparse seed
// with a domain rule, or a domain rule's dense seed with SediMental.
function selectFocusSharedPreset(
  state: InstrumentState,
  options: FocusRuleRandomizationOptions,
  random: RandomSource,
): StandardRuleCatalogEntry | undefined {
  const shares: Partial<Record<InstrumentRuleRollRole, FocusPresetShare>> =
    RANDOMIZER_CONFIG['2d'].rule.focusPresetShares;
  const share = shares[options.focus];

  if (share === undefined) {
    return undefined;
  }

  const regionAShared = share.presetIds.includes(state.rulePresetSource?.id ?? '');

  if (options.regionB ? !regionAShared : random() >= share.chance) {
    return undefined;
  }

  const neighborhoodId = getRuleNeighborhoodId(state.ruleNeighborhoodMask);
  const candidates = RULE_CATALOG.filter((entry) =>
    share.presetIds.includes(entry.id)
    && entry.randomizer.enabled
    && (options.randomizeNeighborhood || entry.neighborhoodId === neighborhoodId));

  return candidates.length > 0
    ? candidates[Math.floor(random() * candidates.length)]
    : undefined;
}

// A blend applies only when the neighbourhood is free or a kept one the
// other focus supports, so its rules keep their look.
function resolveFocusRuleBlend(
  state: InstrumentState,
  options: FocusRuleRandomizationOptions,
  random: RandomSource,
): FocusRuleBlend | undefined {
  const blends: Partial<Record<InstrumentRuleRollRole, FocusRuleBlend>> =
    RANDOMIZER_CONFIG['2d'].rule.focusRuleBlends;
  const blend = blends[options.focus];

  if (
    blend === undefined
    || options.blendAllowed === false
    || (!options.blendForced && random() >= blend.chance)
  ) {
    return undefined;
  }

  if (options.randomizeNeighborhood) {
    return blend;
  }

  const neighborhoodId = getRuleNeighborhoodId(state.ruleNeighborhoodMask);

  return isStandardRuleNeighborhoodId(neighborhoodId)
    && RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights[blend.focus][neighborhoodId] > 0
    ? blend
    : undefined;
}

// Focus weights apply only to a free neighbourhood. Callers resolve a kept
// neighbourhood the focus does not support to Random first (focusSupport.ts).
function rollFocusRule(
  state: InstrumentState,
  options: FocusRuleRandomizationOptions,
  random: RandomSource,
  excludedPresetIds: readonly string[] = [],
): InstrumentRuleRandomizerResult | undefined {
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );

  if (!options.randomizeNeighborhood && currentNeighborhoodId === 'custom') {
    return createCustomNeighborhoodRuleRandomizerResult(
      state,
      options.focus,
      random,
    );
  }

  const neighborhoodId = options.randomizeNeighborhood
    ? selectRuleRandomizerNeighborhood(
        {
          neighborhoodIds: RULE_NEIGHBORHOODS.map((neighborhood) => neighborhood.id),
          neighborhoodWeights:
            RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights[options.focus],
        },
        random,
      )
    : isStandardRuleNeighborhoodId(currentNeighborhoodId)
      ? currentNeighborhoodId
      : undefined;

  if (neighborhoodId === undefined) {
    return undefined;
  }

  const curatedFamilyWeights: Partial<
    Record<InstrumentRuleRollRole, Weights<RuleStateFamily>>
  > = RANDOMIZER_CONFIG['2d'].rule.curatedStateFamilyWeights;
  const anchor = selectCuratedRulePreset(
    getFocusRuleCatalog(options.focus).filter(
      (entry) => !excludedPresetIds.includes(entry.id),
    ),
    {
      instrumentId: '2d',
      neighborhoodIds: [neighborhoodId],
      stateFamilyWeights: curatedFamilyWeights[options.focus],
    },
    random,
  );
  const source = resolveFocusRuleRandomizerSource(
    {
      anchorAvailable: anchor !== undefined,
      preferCuratedRules: options.preferCuratedRules,
      sourceWeights: RANDOMIZER_CONFIG['2d'].rule.sourceWeights[options.focus],
    },
    random,
  );

  return anchor !== undefined && source !== 'procedural'
    ? createAnchoredRuleRandomizerResult(anchor, source, random)
    : createProceduralRuleRandomizerResultForNeighborhood(
        neighborhoodId,
        options.focus,
        random,
      );
}

function createAnchoredRuleRandomizerResult(
  anchor: StandardRuleCatalogEntry,
  source: Exclude<RuleRandomizerSource, 'procedural'>,
  random: RandomSource,
) {
  return source === 'curated'
    ? createCuratedRuleRandomizerResult(anchor)
    : createVariationRuleRandomizerResult(
        ensureCustomRuleForNeighborhood(
          createRuleVariation(anchor, random),
          anchor.neighborhoodId,
          anchor.maxNeighborCount,
        ),
        anchor,
      );
}

// Narrow profiles can land on a named preset (Traces' B2/S345 core on Star
// Wars), so a repeat is rerolled from the same profile. A profile that keeps
// landing on presets applies the preset it found: in Moore 8 every domain
// rule is one (Anneal, Day & Night, Holstein). Toggling a count to make it
// Custom would add birth 1 first, which usually floods or explodes.
const PRESET_REPEAT_REROLLS = 8;

function createProceduralRuleRandomizerResultForNeighborhood(
  neighborhoodId: StandardRuleNeighborhoodId,
  focus: InstrumentRuleRollRole,
  random: RandomSource,
) {
  const stateFamily = selectFocusRuleStateFamily(focus, random);

  if (stateFamily === undefined) {
    return undefined;
  }

  const neighborhood = getRuleNeighborhood(neighborhoodId);
  const profile = selectFocusRuleProfile(focus, random);
  const createCandidate = (): OuterTotalisticRule => {
    const generatedRule = createRandomNeighborhoodRule(neighborhoodId, profile);

    return {
      birth: generatedRule.birth,
      stateCount: createFocusRuleStateCount(stateFamily, focus, random),
      survival: generatedRule.survival,
    };
  };
  let rule = createCandidate();

  for (
    let reroll = 0;
    reroll < PRESET_REPEAT_REROLLS
      && findMatchingRuleCatalogEntry(neighborhoodId, rule) !== undefined;
    reroll += 1
  ) {
    rule = createCandidate();
  }

  const repeatedPreset = findMatchingRuleCatalogEntry(neighborhoodId, rule);

  if (repeatedPreset !== undefined) {
    return createCuratedRuleRandomizerResult(repeatedPreset);
  }

  return createProceduralRuleRandomizerResult(
    rule,
    {
      instrumentId: '2d',
      maxNeighborCount: neighborhood.maxNeighborCount,
      neighborhoodId,
    },
  );
}

function selectFocusRuleStateFamily(
  focus: InstrumentRuleRollRole,
  random: RandomSource,
) {
  return selectRuleStateFamily(
    {
      instrumentId: '2d',
      stateFamilyWeights: RANDOMIZER_CONFIG['2d'].rule.stateFamilyWeights[focus],
    },
    random,
  );
}

function createFocusRuleStateCount(
  stateFamily: RuleStateFamily,
  focus: InstrumentRuleRollRole,
  random: RandomSource,
) {
  const minimumStateCounts: Partial<Record<InstrumentRuleRollRole, number>> =
    RANDOMIZER_CONFIG['2d'].rule.minimumStateCount;

  return createRandomRuleStateCount(
    stateFamily,
    '2d',
    random,
    RANDOMIZER_CONFIG['2d'].rule.stateCountBandWeights[focus],
    minimumStateCounts[focus],
  );
}

function getFocusRuleCatalog(focus: InstrumentRuleRollRole) {
  const traits = FOCUS_CURATED_RULE_TRAITS[focus];
  const focusTraits = new Set<string>(traits ?? []);
  const presetIdsByRole: Partial<
    Record<InstrumentRuleRollRole, readonly string[]>
  > = RANDOMIZER_CONFIG['2d'].rule.curatedPresetIds;
  const presetIds = presetIdsByRole[focus] ?? [];
  const catalog = traits === null
    ? RULE_CATALOG
    : RULE_CATALOG.filter((entry) =>
        presetIds.includes(entry.id)
        || (entry.traits?.some((trait) => focusTraits.has(trait)) ?? false));
  const boostsByFocus: Partial<
    Record<InstrumentRuleRollRole, Readonly<Record<string, number | undefined>>>
  > = RANDOMIZER_CONFIG['2d'].rule.curatedPresetBoosts;
  const boosts = boostsByFocus[focus];

  // Presets that suit the focus roll more often in it; a boost of 0 leaves
  // the preset out.
  return boosts
    ? catalog
        .filter((entry) => boosts[entry.id] !== 0)
        .map((entry) => {
          const boost = boosts[entry.id];

          return boost === undefined
            ? entry
            : {
                ...entry,
                randomizer: {
                  ...entry.randomizer,
                  weight: entry.randomizer.weight * boost,
                },
              };
        })
    : catalog;
}

function selectFocusRuleProfile(
  focus: InstrumentRuleRollRole,
  random: RandomSource,
) {
  return pickWeightedKey(
    RANDOMIZER_CONFIG['2d'].rule.proceduralProfileWeights[focus],
    undefined,
    random,
  );
}

function createRulePatch(
  state: InstrumentState,
  result: InstrumentRuleRandomizerResult | undefined,
): Partial<InstrumentState> {
  if (result === undefined) {
    return {};
  }

  const nextNeighborhoodId = result.domain.neighborhoodId;
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );

  if (!isStandardRuleNeighborhoodId(nextNeighborhoodId)) {
    return {
      rule: createInstrumentRule(result),
      rulePresetSource: null,
    };
  }

  return {
    rule: createInstrumentRule(result),
    rulePresetSource: createRandomRulePresetSource(result),
    previousCustomRuleNeighborhoodMask:
      currentNeighborhoodId === 'custom'
        ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
        : state.previousCustomRuleNeighborhoodMask,
    ruleNeighborhoodMask: createRuleNeighborhoodPresetMask(
      nextNeighborhoodId,
    ),
  };
}

function ensureCustomRuleForNeighborhood(
  rule: OuterTotalisticRule,
  neighborhoodId: StandardRuleNeighborhoodId,
  maxNeighborCount: number,
) {
  return ensureCustomOuterTotalisticRule(
    rule,
    maxNeighborCount,
    (candidate) => findMatchingRuleCatalogEntry(
      neighborhoodId,
      candidate,
    ) !== undefined,
  );
}

function createRuleVariation(
  anchor: StandardRuleCatalogEntry,
  random: RandomSource,
): OuterTotalisticRule {
  const mutateBirth = random() < 0.55;

  return {
    birth: mutateBirth
      ? toggleNeighborCount(anchor.birth, 1, anchor.maxNeighborCount, true, random)
      : [...anchor.birth],
    stateCount: anchor.stateCount,
    survival: mutateBirth
      ? [...anchor.survival]
      : toggleNeighborCount(
          anchor.survival,
          0,
          anchor.maxNeighborCount,
          false,
          random,
        ),
  };
}

function createCustomNeighborhoodRuleRandomizerResult(
  state: InstrumentState,
  focus: InstrumentRuleRollRole,
  random: RandomSource,
): RuleRandomizerResult<'2d', 'custom'> {
  const maxNeighborCount = getActiveRuleNeighborCount(
    state.ruleNeighborhoodMask,
  );
  const stateFamily = selectFocusRuleStateFamily(focus, random) ?? 'binary';
  const generatedRule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    selectFocusRuleProfile(focus, random),
  );

  return createProceduralRuleRandomizerResult(
    {
      birth: generatedRule.birth,
      stateCount: createFocusRuleStateCount(stateFamily, focus, random),
      survival: generatedRule.survival,
    },
    {
      instrumentId: '2d',
      maxNeighborCount,
      neighborhoodId: 'custom',
    },
  );
}

function toggleNeighborCount(
  counts: readonly number[],
  minimum: number,
  maximum: number,
  requireOne: boolean,
  random: RandomSource,
) {
  const activeCounts = new Set(counts);
  const addableCounts = rangeCounts(minimum, maximum).filter(
    (count) => !activeCounts.has(count),
  );
  const removableCounts = !requireOne || counts.length > 1
    ? [...counts]
    : [];
  const shouldRemove = removableCounts.length > 0
    && (addableCounts.length === 0 || random() < 0.5);
  const candidates = shouldRemove ? removableCounts : addableCounts;
  const selectedIndex = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(random() * candidates.length)),
  );
  const selectedCount = candidates[selectedIndex];

  if (selectedCount === undefined) {
    return [...counts];
  }

  if (shouldRemove) {
    activeCounts.delete(selectedCount);
  } else {
    activeCounts.add(selectedCount);
  }

  return [...activeCounts].sort((left, right) => left - right);
}

function createInstrumentRule(
  result: InstrumentRuleRandomizerResult,
): Moore8Rule {
  return {
    birth: [...result.rule.birth] as RuleNeighborCount[],
    id: result.identity.id,
    name: result.identity.name,
    stateCount: result.rule.stateCount,
    survival: [...result.rule.survival] as RuleNeighborCount[],
  };
}

function createRandomRulePresetSource(
  result: InstrumentRuleRandomizerResult,
) {
  return result.origin.kind === 'curated'
    && isStandardRuleNeighborhoodId(result.domain.neighborhoodId)
    ? createRulePresetSource({
        id: result.origin.presetId,
        name: result.origin.presetName,
        neighborhoodId: result.domain.neighborhoodId,
      })
    : null;
}

function rulesHaveSameTransition(
  left: OuterTotalisticRule,
  right: OuterTotalisticRule,
) {
  return left.stateCount === right.stateCount
    && countSetsMatch(left.birth, right.birth)
    && countSetsMatch(left.survival, right.survival);
}

function countSetsMatch(left: readonly number[], right: readonly number[]) {
  const leftCounts = new Set(left);
  const rightCounts = new Set(right);

  return leftCounts.size === rightCounts.size
    && [...leftCounts].every((count) => rightCounts.has(count));
}

function rangeCounts(start: number, end: number) {
  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index,
  );
}
