import { create } from 'zustand';
import {
  DEFAULT_CELL_SIZE,
  DEFAULT_IS_PLAYING,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
} from '../constants/defaults';
import { DEFAULT_RULE } from '../constants/rulePresets';
import type { GridMetrics } from '../simulation/engine/AutomataEngine';
import {
  createCustomRule,
  type LifeLikeRule,
  type NeighborCount,
  toggleRuleCount,
} from '../simulation/rules/lifeLikeRule';

const initialGridMetrics: GridMetrics = {
  columns: 0,
  rows: 0,
  cellSize: DEFAULT_CELL_SIZE,
};

export type InstrumentState = {
  isPlaying: boolean;
  speed: number;
  resetToken: number;
  cellSize: number;
  wrapGrid: boolean;
  rule: LifeLikeRule;
  gridMetrics: GridMetrics;
};

export type InstrumentActions = {
  togglePlaying: () => void;
  randomize: () => void;
  setSpeed: (speed: number) => void;
  setCellSize: (cellSize: number) => void;
  setWrapGrid: (wrapGrid: boolean) => void;
  setGridMetrics: (gridMetrics: GridMetrics) => void;
  toggleBirthCount: (count: NeighborCount) => void;
  toggleSurvivalCount: (count: NeighborCount) => void;
  selectRulePreset: (rule: LifeLikeRule) => void;
};

export type InstrumentStore = InstrumentState & InstrumentActions;

export const useInstrumentStore = create<InstrumentStore>((set) => ({
  isPlaying: DEFAULT_IS_PLAYING,
  speed: DEFAULT_SPEED_STEPS_PER_SECOND,
  resetToken: 0,
  cellSize: DEFAULT_CELL_SIZE,
  wrapGrid: DEFAULT_WRAP_GRID,
  rule: DEFAULT_RULE,
  gridMetrics: initialGridMetrics,
  togglePlaying: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  randomize: () => {
    set((state) => ({ resetToken: state.resetToken + 1 }));
  },
  setSpeed: (speed) => {
    set({ speed });
  },
  setCellSize: (cellSize) => {
    set({ cellSize });
  },
  setWrapGrid: (wrapGrid) => {
    set({ wrapGrid });
  },
  setGridMetrics: (nextGridMetrics) => {
    set((state) => {
      const { gridMetrics } = state;

      if (
        gridMetrics.columns === nextGridMetrics.columns &&
        gridMetrics.rows === nextGridMetrics.rows &&
        gridMetrics.cellSize === nextGridMetrics.cellSize
      ) {
        return state;
      }

      return { gridMetrics: nextGridMetrics };
    });
  },
  toggleBirthCount: (count) => {
    set((state) => ({
      rule: createCustomRule(toggleRuleCount(state.rule.birth, count), state.rule.survival),
    }));
  },
  toggleSurvivalCount: (count) => {
    set((state) => ({
      rule: createCustomRule(state.rule.birth, toggleRuleCount(state.rule.survival, count)),
    }));
  },
  selectRulePreset: (rule) => {
    set({ rule });
  },
}));
