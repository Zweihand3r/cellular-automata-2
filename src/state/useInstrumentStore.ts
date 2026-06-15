import { create } from 'zustand';
import {
  DEFAULT_CELL_SIZE,
  DEFAULT_IS_PLAYING,
  DEFAULT_SPEED_STEPS_PER_SECOND,
  DEFAULT_WRAP_GRID,
} from '../constants/defaults';
import { DEFAULT_RULE, RULE_PRESETS } from '../constants/rulePresets';
import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_MONO_COLOR,
  DEFAULT_SHADING_MODE,
  MAX_AGE_GRADIENT_STOPS,
  type AgeGradientArchetypeId,
  type AgeGradientPreset,
  type AgeGradientStop,
  type DecayGradientArchetypeId,
  type DecayGradientPreset,
  type ShadingMode,
} from '../constants/visualPresets';
import { DEFAULT_PRIMARY_COLOR } from '../constants/themePresets';
import type { GridMetrics } from '../simulation/engine/AutomataEngine';
import {
  createCustomRule,
  type LifeLikeRule,
  type NeighborCount,
  toggleRuleCount,
} from '../simulation/rules/lifeLikeRule';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../visual/ageGradientRandomizer';
import {
  createRandomDecayGradient,
  createRandomDecayGradientStopColors,
} from '../visual/decayGradientRandomizer';

const initialGridMetrics: GridMetrics = {
  columns: 0,
  rows: 0,
  cellSize: DEFAULT_CELL_SIZE,
};

const initialAgeVisual = createRandomAgeGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});
const initialDecayVisual = createRandomDecayGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});

export type InstrumentState = {
  isPlaying: boolean;
  speed: number;
  resetToken: number;
  clearToken: number;
  cellSize: number;
  wrapGrid: boolean;
  rule: LifeLikeRule;
  gridMetrics: GridMetrics;
  backgroundColor: string;
  monoColor: string;
  decayAliveColor: string;
  shadingMode: ShadingMode;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  trailAmount: number;
  primaryColor: string;
};

export type InstrumentActions = {
  togglePlaying: () => void;
  randomize: () => void;
  randomizeInstrument: () => void;
  clearCanvas: () => void;
  setSpeed: (speed: number) => void;
  setCellSize: (cellSize: number) => void;
  setWrapGrid: (wrapGrid: boolean) => void;
  setGridMetrics: (gridMetrics: GridMetrics) => void;
  toggleBirthCount: (count: NeighborCount) => void;
  toggleSurvivalCount: (count: NeighborCount) => void;
  selectRulePreset: (rule: LifeLikeRule) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setMonoColor: (monoColor: string) => void;
  setDecayAliveColor: (decayAliveColor: string) => void;
  setShadingMode: (shadingMode: ShadingMode) => void;
  setAgeLoop: (ageLoop: boolean) => void;
  setAgeLength: (ageLength: number) => void;
  setDecayLoop: (decayLoop: boolean) => void;
  setDecayLength: (decayLength: number) => void;
  setTrailAmount: (trailAmount: number) => void;
  updateAgeGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addAgeGradientStop: () => void;
  removeAgeGradientStop: (index: number) => void;
  selectAgeGradientPreset: (preset: AgeGradientPreset) => void;
  randomizeAgeGradient: (archetype?: AgeGradientArchetypeId) => void;
  randomizeAgeGradientStopColors: () => void;
  updateDecayGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  addDecayGradientStop: () => void;
  removeDecayGradientStop: (index: number) => void;
  selectDecayGradientPreset: (preset: DecayGradientPreset) => void;
  randomizeDecayGradient: (archetype?: DecayGradientArchetypeId) => void;
  randomizeDecayGradientStopColors: () => void;
  setPrimaryColor: (primaryColor: string) => void;
};

export type InstrumentStore = InstrumentState & InstrumentActions;

export const useInstrumentStore = create<InstrumentStore>((set, get) => ({
  isPlaying: DEFAULT_IS_PLAYING,
  speed: DEFAULT_SPEED_STEPS_PER_SECOND,
  resetToken: 0,
  clearToken: 0,
  cellSize: DEFAULT_CELL_SIZE,
  wrapGrid: DEFAULT_WRAP_GRID,
  rule: DEFAULT_RULE,
  gridMetrics: initialGridMetrics,
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  monoColor: DEFAULT_MONO_COLOR,
  decayAliveColor: initialDecayVisual.decayAliveColor,
  shadingMode: DEFAULT_SHADING_MODE,
  ageGradientStops: initialAgeVisual.ageGradientStops,
  ageLength: initialAgeVisual.ageLength,
  ageLoop: initialAgeVisual.ageLoop,
  decayGradientStops: initialDecayVisual.decayGradientStops,
  decayLength: initialDecayVisual.decayLength,
  decayLoop: initialDecayVisual.decayLoop,
  trailAmount: 0,
  primaryColor: DEFAULT_PRIMARY_COLOR,
  togglePlaying: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  randomize: () => {
    set((state) => ({ resetToken: state.resetToken + 1 }));
  },
  randomizeInstrument: () => {
    const backgroundColor = createRandomBackgroundColor();
    const rule = pickRandomRulePreset();

    if (Math.random() < 0.5) {
      const visual = createRandomDecayGradient({ backgroundColor });

      set((state) => ({
        resetToken: state.resetToken + 1,
        rule,
        backgroundColor,
        decayAliveColor: visual.decayAliveColor,
        decayGradientStops: visual.decayGradientStops,
        decayLength: visual.decayLength,
        decayLoop: visual.decayLoop,
        shadingMode: 'decay',
      }));
      return;
    }

    const visual = createRandomAgeGradient({ backgroundColor });

    set((state) => ({
      resetToken: state.resetToken + 1,
      rule,
      backgroundColor,
      ageGradientStops: visual.ageGradientStops,
      ageLength: visual.ageLength,
      ageLoop: visual.ageLoop,
      shadingMode: 'age',
    }));
  },
  clearCanvas: () => {
    set((state) => ({ clearToken: state.clearToken + 1 }));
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
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setMonoColor: (monoColor) => {
    set({ monoColor });
  },
  setDecayAliveColor: (decayAliveColor) => {
    set({ decayAliveColor });
  },
  setShadingMode: (shadingMode) => {
    set({ shadingMode });
  },
  setAgeLoop: (ageLoop) => {
    set({ ageLoop });
  },
  setAgeLength: (ageLength) => {
    set({ ageLength: Math.max(1, Math.floor(ageLength)) });
  },
  setDecayLoop: (decayLoop) => {
    set({ decayLoop });
  },
  setDecayLength: (decayLength) => {
    set({ decayLength: Math.max(1, Math.floor(decayLength)) });
  },
  setTrailAmount: (trailAmount) => {
    set({ trailAmount: Math.min(1, Math.max(0, trailAmount)) });
  },
  updateAgeGradientStop: (index, nextStop) => {
    set((state) => ({
      ageGradientStops: state.ageGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : Math.min(100, Math.max(0, Math.round(nextStop.position))),
            }
          : stop,
      ),
    }));
  },
  addAgeGradientStop: () => {
    set((state) => {
      if (state.ageGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.ageGradientStops[state.ageGradientStops.length - 1];

      return {
        ageGradientStops: [
          ...state.ageGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeAgeGradientStop: (index) => {
    set((state) => {
      if (state.ageGradientStops.length <= 2) {
        return state;
      }

      return {
        ageGradientStops: state.ageGradientStops.filter((_, stopIndex) => stopIndex !== index),
      };
    });
  },
  selectAgeGradientPreset: (preset) => {
    set({
      backgroundColor: preset.backgroundColor,
      ageGradientStops: preset.stops.map((stop) => ({ ...stop })),
      ageLength: preset.ageLength,
      ageLoop: preset.ageLoop,
      shadingMode: 'age',
    });
  },
  randomizeAgeGradient: (archetype) => {
    const visual = createRandomAgeGradient({
      archetype,
      backgroundColor: get().backgroundColor,
    });

    set({
      ageGradientStops: visual.ageGradientStops,
      ageLength: visual.ageLength,
      ageLoop: visual.ageLoop,
      shadingMode: 'age',
    });
  },
  randomizeAgeGradientStopColors: () => {
    set((state) => ({
      ageGradientStops: createRandomAgeGradientStopColors({
        backgroundColor: state.backgroundColor,
        stops: state.ageGradientStops,
      }),
      shadingMode: 'age',
    }));
  },
  updateDecayGradientStop: (index, nextStop) => {
    set((state) => ({
      decayGradientStops: state.decayGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : Math.min(100, Math.max(0, Math.round(nextStop.position))),
            }
          : stop,
      ),
    }));
  },
  addDecayGradientStop: () => {
    set((state) => {
      if (state.decayGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.decayGradientStops[state.decayGradientStops.length - 1];

      return {
        decayGradientStops: [
          ...state.decayGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeDecayGradientStop: (index) => {
    set((state) => {
      if (state.decayGradientStops.length <= 2) {
        return state;
      }

      return {
        decayGradientStops: state.decayGradientStops.filter((_, stopIndex) => stopIndex !== index),
      };
    });
  },
  selectDecayGradientPreset: (preset) => {
    set({
      backgroundColor: preset.backgroundColor,
      decayAliveColor: preset.aliveColor,
      decayGradientStops: preset.stops.map((stop) => ({ ...stop })),
      decayLength: preset.decayLength,
      decayLoop: preset.decayLoop,
      shadingMode: 'decay',
    });
  },
  randomizeDecayGradient: (archetype) => {
    const visual = createRandomDecayGradient({
      archetype,
      backgroundColor: get().backgroundColor,
    });

    set({
      decayAliveColor: visual.decayAliveColor,
      decayGradientStops: visual.decayGradientStops,
      decayLength: visual.decayLength,
      decayLoop: visual.decayLoop,
      shadingMode: 'decay',
    });
  },
  randomizeDecayGradientStopColors: () => {
    set((state) => ({
      decayGradientStops: createRandomDecayGradientStopColors({
        backgroundColor: state.backgroundColor,
        stops: state.decayGradientStops,
      }),
      shadingMode: 'decay',
    }));
  },
  setPrimaryColor: (primaryColor) => {
    set({ primaryColor });
  },
}));

function pickRandomRulePreset() {
  return RULE_PRESETS[Math.floor(Math.random() * RULE_PRESETS.length)] ?? DEFAULT_RULE;
}
