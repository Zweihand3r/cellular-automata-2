import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { createCustomMoore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRulePresetSource,
  normalizeOuterTotalisticRule,
} from '../../simulation/rules/ruleCatalog';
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
  RuleSlice,
} from './instrumentTypes';

export const createRuleSlice: InstrumentSliceCreator<RuleSlice> = (set) => ({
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
});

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
