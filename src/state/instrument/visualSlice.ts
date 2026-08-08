import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  DEFAULT_MONO_COLOR,
  DEFAULT_REFRACTORY_ALIVE_COLOR,
  DEFAULT_REFRACTORY_GRADIENT_STOPS,
  DEFAULT_SHADING_MODE,
  MAX_AGE_GRADIENT_STOPS,
  MAX_EXPERIMENTAL_GLOW_RADIUS,
  MAX_PHASE_LENGTH_STEPS,
  applyGradientTimingPreset,
} from '../../constants/visualPresets';
import { clamp, clampInteger } from '../../utilities/numberUtils';
import { createRandomAgeGradient } from '../../visual/ageGradientRandomizer';
import { createRandomDecayGradient } from '../../visual/decayGradientRandomizer';
import type {
  InstrumentSliceCreator,
  VisualSlice,
} from './instrumentTypes';

const initialAgeVisual = createRandomAgeGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});
const initialDecayVisual = createRandomDecayGradient({
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
});

export const createVisualSlice: InstrumentSliceCreator<VisualSlice> = (set) => ({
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
  refractoryAliveColor: DEFAULT_REFRACTORY_ALIVE_COLOR,
  refractoryGradientStops: DEFAULT_REFRACTORY_GRADIENT_STOPS.map(
    (stop) => ({ ...stop }),
  ),
  experimentalGlowEnabled: false,
  experimentalGlowRadius: DEFAULT_EXPERIMENTAL_GLOW_RADIUS,
  trailAmount: 0,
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
    set({ ageLength: clampPhaseLength(ageLength) });
  },
  setDecayLoop: (decayLoop) => {
    set({ decayLoop });
  },
  setDecayLength: (decayLength) => {
    set({ decayLength: clampPhaseLength(decayLength) });
  },
  setRefractoryAliveColor: (refractoryAliveColor) => {
    set({ refractoryAliveColor });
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
  setTrailAmount: (trailAmount) => {
    set({ trailAmount: clamp(trailAmount, 0, 1) });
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
      shadingMode: 'age',
    }));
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
                  : clamp(Math.round(nextStop.position), 0, 100),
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

      const lastStop =
        state.decayGradientStops[state.decayGradientStops.length - 1];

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
        decayGradientStops: state.decayGradientStops.filter(
          (_, stopIndex) => stopIndex !== index,
        ),
      };
    });
  },
  applyDecayGradientTimingPreset: (timingPresetId) => {
    set((state) => ({
      decayGradientStops: applyGradientTimingPreset(
        state.decayGradientStops,
        timingPresetId,
      ),
      shadingMode: 'decay',
    }));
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
  selectRefractoryGradientPreset: (preset) => {
    set({
      backgroundColor: preset.backgroundColor,
      refractoryAliveColor: preset.aliveColor,
      refractoryGradientStops: preset.stops.map((stop) => ({ ...stop })),
      shadingMode: 'refractory',
    });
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
    }));
  },
});

function clampPhaseLength(length: number) {
  return clampInteger(length, 1, MAX_PHASE_LENGTH_STEPS);
}

function clampExperimentalGlowRadius(radius: number) {
  return clampInteger(radius, 1, MAX_EXPERIMENTAL_GLOW_RADIUS);
}
