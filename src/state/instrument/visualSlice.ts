import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_MONO_COLOR,
  DEFAULT_REFRACTORY_GRADIENT_STOPS,
  MAX_AGE_GRADIENT_STOPS,
  MAX_EXPERIMENTAL_GLOW_RADIUS,
  MAX_PHASE_LENGTH_STEPS,
  applyGradientTimingPreset,
} from '../../constants/visualPresets';
import {
  DEFAULT_TRAIL_ONSET,
  DEFAULT_VISUAL_LAYERS,
} from '../../constants/visualLayers';
import { getVisualCompositionRecipe } from '../../constants/visualCompositions';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import { createRandomAgeGradient } from '../../visual/ageGradientRandomizer';
import { createRandomTrailGradient } from '../../visual/trailGradientRandomizer';
import { legacyShadingModeToVisualLayers } from '../../visual/visualLayerCompatibility';
import type {
  InstrumentSliceCreator,
  VisualSlice,
} from './instrumentTypes';

const initialAgeVisual = createRandomAgeGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});
const initialTrailVisual = createRandomTrailGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});

export const createVisualSlice: InstrumentSliceCreator<VisualSlice> = (set) => ({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  monoColor: DEFAULT_MONO_COLOR,
  visualLayers: { ...DEFAULT_VISUAL_LAYERS },
  trailOnset: DEFAULT_TRAIL_ONSET,
  ageGradientStops: initialAgeVisual.ageGradientStops,
  ageLength: initialAgeVisual.ageLength,
  ageLoop: initialAgeVisual.ageLoop,
  trailGradientStops: initialTrailVisual.trailGradientStops,
  trailLength: initialTrailVisual.trailLength,
  trailLoop: initialTrailVisual.trailLoop,
  refractoryGradientStops: DEFAULT_REFRACTORY_GRADIENT_STOPS.map(
    (stop) => ({ ...stop }),
  ),
  experimentalGlowEnabled: false,
  experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  persistenceAmount: 0,
  setBackgroundColor: (backgroundColor) => {
    set({ backgroundColor });
  },
  setMonoColor: (monoColor) => {
    set({ monoColor });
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
  applyLegacyShadingMode: (shadingMode) => {
    set({ visualLayers: legacyShadingModeToVisualLayers(shadingMode) });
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
  setExperimentalGlowEnabled: (experimentalGlowEnabled) => {
    set({ experimentalGlowEnabled });
  },
  setExperimentalGlowRadius: (experimentalGlowRadius) => {
    set({
      experimentalGlowRadius: clampExperimentalGlowRadius(
        experimentalGlowRadius,
      ),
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
  applyAgeGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      ageGradientStops: applyGradientTimingPreset(
        state.ageGradientStops,
        timingPresetId,
      ),
      visualLayers: { ...state.visualLayers, age: true },
    }));
  },
  selectAgeGradientPreset: (preset) => {
    set((state) => ({
      backgroundColor: preset.backgroundColor,
      ageGradientStops: preset.stops.map((stop) => ({ ...stop })),
      ageLength: preset.ageLength,
      ageLoop: preset.ageLoop,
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
  applyTrailGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      trailGradientStops: applyGradientTimingPreset(
        state.trailGradientStops,
        timingPresetId,
      ),
      visualLayers: { ...state.visualLayers, trails: true },
    }));
  },
  selectTrailGradientPreset: (preset) => {
    set((state) => ({
      backgroundColor: preset.backgroundColor,
      monoColor: preset.monoColor,
      trailGradientStops: preset.stops.map((stop) => ({ ...stop })),
      trailLength: preset.trailLength,
      trailLoop: preset.trailLoop,
      visualLayers: { ...state.visualLayers, trails: true },
    }));
  },
  selectRefractoryGradientPreset: (preset) => {
    set((state) => ({
      backgroundColor: preset.backgroundColor,
      monoColor: preset.aliveColor,
      refractoryGradientStops: preset.stops.map((stop) => ({ ...stop })),
      visualLayers: { ...state.visualLayers, refractory: true },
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
  applyRefractoryGradientDistributionPreset: (timingPresetId) => {
    set((state) => ({
      refractoryGradientStops: applyGradientTimingPreset(
        state.refractoryGradientStops,
        timingPresetId,
      ),
      visualLayers: { ...state.visualLayers, refractory: true },
    }));
  },
});

function clampPhaseLength(length: number) {
  return clampInteger(length, 1, MAX_PHASE_LENGTH_STEPS);
}

function clampExperimentalGlowRadius(radius: number) {
  return clampInteger(radius, 1, MAX_EXPERIMENTAL_GLOW_RADIUS);
}
