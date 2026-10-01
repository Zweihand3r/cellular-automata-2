import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { DEFAULT_RULE_SPLIT_SETTINGS } from '../../constants/ruleSplit';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import {
  getPatternDocumentedRule,
  matchesPatternDocumentedRule,
} from '../../simulation/patterns/patternRules';
import { createCustomMoore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRulePresetSource,
  normalizeOuterTotalisticRule,
} from '../../simulation/rules/ruleCatalog';
import {
  cloneRuleSplitSettings,
  createRuleSplitAnalyticLineSelector,
  createRuleSplitTransition,
} from '../../simulation/rules/ruleSplit';
import {
  createRuleNeighborhoodMask,
  createRuleNeighborhoodPresetMask,
  DEFAULT_RULE_NEIGHBORHOOD,
  getRuleNeighborhoodId,
  isEditableRuleNeighborhoodOffset,
  type RuleNeighborCount,
} from '../../simulation/rules/ruleNeighborhood';
import type {
  InstrumentSliceCreator,
  RestorableRuleConfiguration,
  RuleSlice,
} from './instrumentTypes';

export const createRuleSlice: InstrumentSliceCreator<RuleSlice> = (
  set,
  get,
) => ({
  previousCustomRuleNeighborhoodMask: null,
  rule: DEFAULT_MOORE8_RULE,
  ruleNeighborhoodMask: createRuleNeighborhoodPresetMask(
    DEFAULT_RULE_NEIGHBORHOOD,
  ),
  rulePresetSource: createRulePresetSource({
    id: DEFAULT_MOORE8_RULE.id,
    name: DEFAULT_MOORE8_RULE.name,
    neighborhoodId: DEFAULT_RULE_NEIGHBORHOOD,
  }),
  ruleSplit: cloneRuleSplitSettings(DEFAULT_RULE_SPLIT_SETTINGS),
  applyPatternDocumentedRule: (patternId) => {
    const state = get();
    const definition = getPatternDefinition(patternId);

    if (matchesPatternDocumentedRule(
      definition,
      state.rule,
      state.ruleNeighborhoodMask,
    )) {
      return null;
    }

    const previousConfiguration = cloneRuleConfiguration(state);
    const documentedRule = getPatternDocumentedRule(definition);
    const neighborhoodMask = createRuleNeighborhoodMask(
      documentedRule.neighborhoodOffsets,
    );
    const nextRule = documentedRule.presetSource
      ? {
          birth: [...documentedRule.birth] as RuleNeighborCount[],
          id: documentedRule.presetSource.id,
          name: documentedRule.name,
          stateCount: documentedRule.stateCount,
          survival: [...documentedRule.survival] as RuleNeighborCount[],
        }
      : createCustomMoore8Rule(
          [...documentedRule.birth] as RuleNeighborCount[],
          [...documentedRule.survival] as RuleNeighborCount[],
          documentedRule.stateCount,
        );

    set((currentState) => ({
      ...createNeighborhoodMaskUpdate(currentState, neighborhoodMask),
      rule: nextRule,
      rulePresetSource: documentedRule.presetSource
        ? { ...documentedRule.presetSource }
        : null,
    }));

    return previousConfiguration;
  },
  applyCustomRuleConfiguration: ({
    birth,
    neighborhoodOffsets,
    stateCount,
    survival,
  }) => {
    if (!neighborhoodOffsets.some(isEditableRuleNeighborhoodOffset)) {
      return;
    }

    set((state) => {
      const neighborhoodMask = createRuleNeighborhoodMask(
        neighborhoodOffsets,
      );
      const normalizedRule = normalizeOuterTotalisticRule(
        { birth, stateCount, survival },
        neighborhoodMask.offsets.length,
      );

      return {
        ...createNeighborhoodMaskUpdate(state, neighborhoodMask),
        rule: createCustomMoore8Rule(
          [...normalizedRule.birth] as RuleNeighborCount[],
          [...normalizedRule.survival] as RuleNeighborCount[],
          normalizedRule.stateCount,
        ),
        rulePresetSource: null,
      };
    });
  },
  restoreRuleConfiguration: (configuration) => {
    set(cloneRuleConfiguration(configuration));
  },
  setBirthCounts: (birth) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        [...birth],
        state.rule.survival,
        state.rule.stateCount,
      ),
      rulePresetSource: null,
    }));
  },
  setRuleStateCount: (stateCount) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        state.rule.birth,
        state.rule.survival,
        stateCount,
      ),
      rulePresetSource: null,
    }));
  },
  setSurvivalCounts: (survival) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        state.rule.birth,
        [...survival],
        state.rule.stateCount,
      ),
      rulePresetSource: null,
    }));
  },
  selectRulePreset: (rule, rulePresetSource) => {
    set({ rule, rulePresetSource });
  },
  applyRuleNeighborhoodPreset: (ruleNeighborhood) => {
    set((state) => ({
      previousCustomRuleNeighborhoodMask:
        getRuleNeighborhoodId(state.ruleNeighborhoodMask) === 'custom'
          ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
          : state.previousCustomRuleNeighborhoodMask,
      ruleNeighborhoodMask: createRuleNeighborhoodPresetMask(
        ruleNeighborhood,
      ),
    }));
  },
  restorePreviousCustomRuleNeighborhoodMask: () => {
    set((state) => {
      if (!state.previousCustomRuleNeighborhoodMask) {
        return state;
      }

      return {
        ruleNeighborhoodMask: createRuleNeighborhoodMask(
          state.previousCustomRuleNeighborhoodMask.offsets,
        ),
      };
    });
  },
  setRuleNeighborhoodMaskOffsets: (offsets) => {
    if (!offsets.some(isEditableRuleNeighborhoodOffset)) {
      return;
    }

    set((state) => createNeighborhoodMaskUpdate(
      state,
      createRuleNeighborhoodMask(offsets),
    ));
  },
  setRuleSplitBoundary: (boundary) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        boundary,
      },
    }));
  },
  setRuleSplitEnabled: (enabled) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        enabled,
      },
    }));
  },
  setRuleSplitLineAngle: (angleDegrees) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        selector: createRuleSplitAnalyticLineSelector({
          ...state.ruleSplit.selector,
          angleDegrees,
        }),
      },
    }));
  },
  setRuleSplitLinePosition: (position) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        selector: createRuleSplitAnalyticLineSelector({
          ...state.ruleSplit.selector,
          position,
        }),
      },
    }));
  },
  setRuleSplitBirthCounts: (birth) => {
    set((state) => ({
      ruleSplit: createCustomRuleSplitUpdate(state.ruleSplit, { birth }),
    }));
  },
  setRuleSplitStateCount: (stateCount) => {
    set((state) => ({
      ruleSplit: createCustomRuleSplitUpdate(
        state.ruleSplit,
        { stateCount },
      ),
    }));
  },
  setRuleSplitSurvivalCounts: (survival) => {
    set((state) => ({
      ruleSplit: createCustomRuleSplitUpdate(
        state.ruleSplit,
        { survival },
      ),
    }));
  },
  selectRuleSplitPreset: (rule, source) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        secondaryRule: createRuleSplitTransition(rule),
        secondaryRulePresetSource: { ...source },
      },
    }));
  },
});

function createCustomRuleSplitUpdate(
  settings: RuleSlice['ruleSplit'],
  update: Partial<Pick<
    RuleSlice['ruleSplit']['secondaryRule'],
    'birth' | 'stateCount' | 'survival'
  >>,
) {
  return {
    ...settings,
    secondaryRule: createRuleSplitTransition({
      ...settings.secondaryRule,
      ...update,
      id: 'custom',
      name: 'Custom',
    }),
    secondaryRulePresetSource: null,
  };
}

function cloneRuleConfiguration(
  configuration: RestorableRuleConfiguration,
): RestorableRuleConfiguration {
  return {
    previousCustomRuleNeighborhoodMask:
      configuration.previousCustomRuleNeighborhoodMask
        ? createRuleNeighborhoodMask(
            configuration.previousCustomRuleNeighborhoodMask.offsets,
          )
        : null,
    rule: {
      ...configuration.rule,
      birth: [...configuration.rule.birth],
      survival: [...configuration.rule.survival],
    },
    ruleNeighborhoodMask: createRuleNeighborhoodMask(
      configuration.ruleNeighborhoodMask.offsets,
    ),
    rulePresetSource: configuration.rulePresetSource
      ? { ...configuration.rulePresetSource }
      : null,
    ruleSplit: cloneRuleSplitSettings(configuration.ruleSplit),
  };
}

function createNeighborhoodMaskUpdate(
  state: Pick<
    RuleSlice,
    'previousCustomRuleNeighborhoodMask' | 'ruleNeighborhoodMask'
  >,
  nextMask: RuleSlice['ruleNeighborhoodMask'],
) {
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );
  const nextNeighborhoodId = getRuleNeighborhoodId(nextMask);

  return {
    previousCustomRuleNeighborhoodMask:
      nextNeighborhoodId === 'custom'
        ? createRuleNeighborhoodMask(nextMask.offsets)
        : currentNeighborhoodId === 'custom'
          ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
          : state.previousCustomRuleNeighborhoodMask,
    ruleNeighborhoodMask: nextMask,
  };
}
