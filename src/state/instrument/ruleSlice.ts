import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { DEFAULT_RULE_SPLIT_SETTINGS } from '../../constants/ruleSplit';
import { createCustomMoore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRulePresetSource,
  normalizeOuterTotalisticRule,
} from '../../simulation/rules/ruleCatalog';
import {
  cloneRuleSplitSettings,
  cloneRuleSplitSelector,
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
import {
  createNeighborhoodMaskUpdate,
  createPatternDocumentedRuleUpdate,
} from './patternRuleUpdate';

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
  ruleSplitTemporarilyEnabled: false,
  applyPatternDocumentedRule: (patternId) => {
    const state = get();

    if (!createPatternDocumentedRuleUpdate(state, patternId)) {
      return null;
    }

    const previousConfiguration = cloneRuleConfiguration(state);

    set((currentState) =>
      createPatternDocumentedRuleUpdate(currentState, patternId) ?? {});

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
  // The switch is yours: setting it on or off always ends temporary regions.
  setRuleSplitEnabled: (enabled) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        enabled,
      },
      ruleSplitTemporarilyEnabled: false,
    }));
  },
  setRuleSplitSelector: (selector) => {
    set((state) => ({
      ruleSplit: {
        ...state.ruleSplit,
        selector: cloneRuleSplitSelector(selector),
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
    ruleSplitTemporarilyEnabled: configuration.ruleSplitTemporarilyEnabled,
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
