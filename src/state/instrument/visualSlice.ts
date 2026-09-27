import {
  DEFAULT_MONO_COLOR,
  MAX_AGE_GRADIENT_STOPS,
  MAX_PHASE_LENGTH_STEPS,
  applyGradientDistributionPreset,
} from '../../constants/visualPresets';
import {
  DEFAULT_GLOW_RADIUS,
  MAX_GLOW_RADIUS,
  MIN_GLOW_RADIUS,
} from '../../constants/visualEffects';
import {
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../../constants/visualLayers';
import {
  cloneCellSizingSettings,
  DEFAULT_CELL_SIZING,
  DEFAULT_CELL_SIZING_ENABLED,
  MAX_CELL_FILL,
  MIN_CELL_FILL,
} from '../../constants/cellSizing';
import { DEFAULT_CELL_SHAPE } from '../../constants/cellShapes';
import { getVisualCompositionRecipe } from '../../constants/visualCompositions';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import { getStartupSessionVisualProfile } from '../../visual/startupVisualProfile';
import type {
  InstrumentSliceCreator,
  VisualSlice,
} from './instrumentTypes';

const startupVisualProfile = getStartupSessionVisualProfile();

export const createVisualSlice: InstrumentSliceCreator<VisualSlice> = (set) => ({
  backgroundColor: startupVisualProfile.backgroundColor,
  cellShape: DEFAULT_CELL_SHAPE,
  cellSizing: cloneCellSizingSettings(DEFAULT_CELL_SIZING),
  cellSizingEnabled: DEFAULT_CELL_SIZING_ENABLED,
  monoColor: startupVisualProfile.monoColor,
  monoColorEnabled: true,
  visualLayers: { ...DEFAULT_VISUAL_LAYERS },
  trailOnset: DEFAULT_TRAIL_ONSET,
  ageGradientStops: startupVisualProfile.ageGradientStops,
  ageLength: startupVisualProfile.ageLength,
  ageLoop: startupVisualProfile.ageLoop,
  trailGradientStops: startupVisualProfile.trailGradientStops,
  trailLength: startupVisualProfile.trailLength,
  trailLoop: startupVisualProfile.trailLoop,
  refractoryGradientStops: startupVisualProfile.refractoryGradientStops,
  glowEnabled: false,
  glowRadius: DEFAULT_GLOW_RADIUS,
  persistenceAmount: 0,
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setCellShape: (cellShape) => {
    set({ cellShape });
  },
  setCellSizingEnabled: (cellSizingEnabled) => {
    set({ cellSizingEnabled });
  },
  setCellSizingMode: (layer, mode) => {
    if (layer === 'refractory' && mode === 'pulse') {
      return;
    }

    set((state) => ({
      cellSizing: {
        ...state.cellSizing,
        [layer]: {
          ...state.cellSizing[layer],
          mode,
        },
      } as VisualSlice['cellSizing'],
    }));
  },
  setCellSizingMinFill: (layer, minFill) => {
    set((state) => ({
      cellSizing: {
        ...state.cellSizing,
        [layer]: {
          ...state.cellSizing[layer],
          minFill: clamp(
            minFill,
            MIN_CELL_FILL,
            state.cellSizing[layer].maxFill,
          ),
        },
      },
    }));
  },
  setCellSizingMaxFill: (layer, maxFill) => {
    set((state) => {
      const nextMaxFill = clamp(maxFill, MIN_CELL_FILL, MAX_CELL_FILL);

      return {
        cellSizing: {
          ...state.cellSizing,
          [layer]: {
            ...state.cellSizing[layer],
            minFill: Math.min(state.cellSizing[layer].minFill, nextMaxFill),
            maxFill: nextMaxFill,
          },
        },
      };
    });
  },
  setMonoColor: (monoColor) => {
    set({ monoColor });
  },
  setMonoColorEnabled: (monoColorEnabled) => {
    set({ monoColorEnabled });
  },
  applyVisualComposition: (compositionId) => {
    const recipe = getVisualCompositionRecipe(compositionId);

    set((state) => ({
      visualLayers: { ...recipe.visualLayers },
      trailOnset: recipe.trailOnset ?? state.trailOnset,
    }));
  },
  setVisualLayers: (visualLayers) => {
    set({ visualLayers: { ...visualLayers } });
  },
  setVisualLayerEnabled: (layer, enabled) => {
    set((state) => ({
      visualLayers: { ...state.visualLayers, [layer]: enabled },
    }));
  },
  toggleVisualLayer: (layer) => {
    set((state) => ({
      visualLayers: {
        ...state.visualLayers,
        [layer]: !state.visualLayers[layer],
      },
    }));
  },
  setTrailOnset: (trailOnset) => {
    set({ trailOnset });
  },
  setAgeLoop: (ageLoop) => {
    set({ ageLoop });
  },
  setAgeLength: (ageLength) => {
    set({ ageLength: clampPhaseLength(ageLength) });
  },
  setTrailLoop: (trailLoop) => {
    set({ trailLoop });
  },
  setTrailLength: (trailLength) => {
    set({ trailLength: clampPhaseLength(trailLength) });
  },
  setGlowEnabled: (glowEnabled) => {
    set({ glowEnabled });
  },
  setGlowRadius: (glowRadius) => {
    set({
      glowRadius: clampGlowRadius(glowRadius),
    });
  },
  setPersistenceAmount: (persistenceAmount) => {
    set({ persistenceAmount: clamp(persistenceAmount, 0, 1) });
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
                  : clamp(Math.round(nextStop.position), 0, 100),
            }
          : stop,
      ),
    }));
  },
  updateAgeGradientStops: (updater) => {
    set((state) => {
      const ageGradientStops = updater(state.ageGradientStops);

      return ageGradientStops === state.ageGradientStops
        ? state
        : { ageGradientStops: [...ageGradientStops] };
    });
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
        ageGradientStops: state.ageGradientStops.filter(
          (_, stopIndex) => stopIndex !== index,
        ),
      };
    });
  },
  applyAgeGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      ageGradientStops: applyGradientDistributionPreset(
        state.ageGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, age: true },
    }));
  },
  updateTrailGradientStop: (index, nextStop) => {
    set((state) => ({
      trailGradientStops: state.trailGradientStops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position:
                nextStop.position === undefined
                  ? stop.position
                  : clamp(Math.round(nextStop.position), 0, 100),
            }
          : stop,
      ),
    }));
  },
  updateTrailGradientStops: (updater) => {
    set((state) => {
      const trailGradientStops = updater(state.trailGradientStops);

      return trailGradientStops === state.trailGradientStops
        ? state
        : { trailGradientStops: [...trailGradientStops] };
    });
  },
  addTrailGradientStop: () => {
    set((state) => {
      if (state.trailGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop =
        state.trailGradientStops[state.trailGradientStops.length - 1];

      return {
        trailGradientStops: [
          ...state.trailGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeTrailGradientStop: (index) => {
    set((state) => {
      if (state.trailGradientStops.length <= 2) {
        return state;
      }

      return {
        trailGradientStops: state.trailGradientStops.filter(
          (_, stopIndex) => stopIndex !== index,
        ),
      };
    });
  },
  applyTrailGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      trailGradientStops: applyGradientDistributionPreset(
        state.trailGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, trails: true },
    }));
  },
  updateRefractoryGradientStop: (index, nextStop) => {
    set((state) => ({
      refractoryGradientStops: state.refractoryGradientStops.map(
        (stop, stopIndex) => stopIndex === index
          ? {
              ...stop,
              ...nextStop,
              position: nextStop.position === undefined
                ? stop.position
                : clamp(Math.round(nextStop.position), 0, 100),
            }
          : stop,
      ),
    }));
  },
  updateRefractoryGradientStops: (updater) => {
    set((state) => {
      const refractoryGradientStops = updater(
        state.refractoryGradientStops,
      );

      return refractoryGradientStops === state.refractoryGradientStops
        ? state
        : { refractoryGradientStops: [...refractoryGradientStops] };
    });
  },
  addRefractoryGradientStop: () => {
    set((state) => {
      if (state.refractoryGradientStops.length >= MAX_AGE_GRADIENT_STOPS) {
        return state;
      }

      const lastStop = state.refractoryGradientStops.at(-1);

      return {
        refractoryGradientStops: [
          ...state.refractoryGradientStops,
          {
            color: lastStop?.color ?? DEFAULT_MONO_COLOR,
            position: 100,
          },
        ],
      };
    });
  },
  removeRefractoryGradientStop: (index) => {
    set((state) => state.refractoryGradientStops.length <= 2
      ? state
      : {
          refractoryGradientStops: state.refractoryGradientStops.filter(
            (_, stopIndex) => stopIndex !== index,
          ),
        });
  },
  applyRefractoryGradientDistributionPreset: (distributionPresetId) => {
    set((state) => ({
      refractoryGradientStops: applyGradientDistributionPreset(
        state.refractoryGradientStops,
        distributionPresetId,
      ),
      visualLayers: { ...state.visualLayers, refractory: true },
    }));
  },
});

function clampPhaseLength(length: number) {
  return clampInteger(length, 1, MAX_PHASE_LENGTH_STEPS);
}

function clampGlowRadius(radius: number) {
  return clampInteger(radius, MIN_GLOW_RADIUS, MAX_GLOW_RADIUS);
}
