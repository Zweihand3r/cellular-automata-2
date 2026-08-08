import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import {
  createCustomMoore8Rule,
} from '../../simulation/rules/moore8Rule';
import { DEFAULT_RULE_NEIGHBORHOOD } from '../../simulation/rules/ruleNeighborhood';
import type {
  InstrumentSliceCreator,
  RuleSlice,
} from './instrumentTypes';

export const createRuleSlice: InstrumentSliceCreator<RuleSlice> = (set) => ({
  rule: DEFAULT_MOORE8_RULE,
  ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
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
  setRuleNeighborhood: (ruleNeighborhood) => {
    set({ ruleNeighborhood });
  },
});
