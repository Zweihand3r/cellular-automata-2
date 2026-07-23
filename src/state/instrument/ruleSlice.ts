import { DEFAULT_MOORE8_RULE } from '../../constants/rulePresets';
import {
  createCustomMoore8Rule,
  toggleRuleCount,
} from '../../simulation/rules/moore8Rule';
import { DEFAULT_RULE_NEIGHBORHOOD } from '../../simulation/rules/ruleNeighborhood';
import type {
  InstrumentSliceCreator,
  RuleSlice,
} from './instrumentTypes';

export const createRuleSlice: InstrumentSliceCreator<RuleSlice> = (set) => ({
  rule: DEFAULT_MOORE8_RULE,
  ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
  toggleBirthCount: (count) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        toggleRuleCount(state.rule.birth, count),
        state.rule.survival,
      ),
    }));
  },
  toggleSurvivalCount: (count) => {
    set((state) => ({
      rule: createCustomMoore8Rule(
        state.rule.birth,
        toggleRuleCount(state.rule.survival, count),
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
