import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import { createCustomMoore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRuleNeighborhoodMask,
  createRuleNeighborhoodPresetMask,
  DEFAULT_RULE_NEIGHBORHOOD,
  getRuleNeighborhoodId,
  getRuleNeighborhoodOffsetKey,
  isEditableRuleNeighborhoodOffset,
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
  setBirthCounts: (birth) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        [...birth],
        state.rule.survival,
        state.rule.stateCount,
      ),
    }));
  },
  setRuleStateCount: (stateCount) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        state.rule.birth,
        state.rule.survival,
        stateCount,
      ),
    }));
  },
  setSurvivalCounts: (survival) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        state.rule.birth,
        [...survival],
        state.rule.stateCount,
      ),
    }));
  },
  selectRulePreset: (rule) => {
    set({ rule });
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
  toggleRuleNeighborhoodMaskOffset: (offset) => {
    if (!isEditableRuleNeighborhoodOffset(offset)) {
      return;
    }

    set((state) => {
      const offsetKey = getRuleNeighborhoodOffsetKey(offset);
      const hasOffset = state.ruleNeighborhoodMask.offsets.some(
        (candidate) => getRuleNeighborhoodOffsetKey(candidate) === offsetKey,
      );

      if (hasOffset && state.ruleNeighborhoodMask.offsets.length === 1) {
        return state;
      }

      const nextMask = createRuleNeighborhoodMask(
        hasOffset
          ? state.ruleNeighborhoodMask.offsets.filter(
              (candidate) =>
                getRuleNeighborhoodOffsetKey(candidate) !== offsetKey,
            )
          : [...state.ruleNeighborhoodMask.offsets, offset],
      );
      const currentNeighborhoodId = getRuleNeighborhoodId(
        state.ruleNeighborhoodMask,
      );
      const nextNeighborhoodId = getRuleNeighborhoodId(nextMask);

      return {
        previousCustomRuleNeighborhoodMask:
          nextNeighborhoodId === 'custom'
            ? createRuleNeighborhoodMask(nextMask.offsets)
            : currentNeighborhoodId === 'custom'
              ? createRuleNeighborhoodMask(
                  state.ruleNeighborhoodMask.offsets,
                )
              : state.previousCustomRuleNeighborhoodMask,
        ruleNeighborhoodMask: nextMask,
      };
    });
  },
});
