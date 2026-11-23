import { useEffect } from 'react';
import { MAX_BRUSH_SIZE_CELLS } from '../constants/defaults';
import {
  getVisualCompositionRecipe,
  type VisualCompositionId,
} from '../constants/visualCompositions';
import type { BrushShape } from '../simulation/brush/brushTypes';
import type { VolumeNeighborhoodId } from '../state/volume/volumeTypes';
import {
  getAdjacentRuleNeighborhood,
  getRuleNeighborhoodId,
  type StandardRuleNeighborhoodId,
} from '../simulation/rules/ruleNeighborhood';
import { isVolumeSeedStochastic } from '../simulation/volume/seeding/volumeSeedPatterns';
import { useCanvasExportStore } from '../state/useCanvasExportStore';
import { useInstrumentModeStore } from '../state/useInstrumentModeStore';
import {
  activateFixedBrushPatternWithRulePolicy,
  reseedCanvasWithPatternRulePolicy,
} from '../state/patternSeedActions';
import { useInstrumentStore } from '../state/useInstrumentStore';
import { useVolumeInstrumentStore } from '../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../state/useVolumeRandomizerStore';
import {
  useRandomizerStore,
} from '../state/useRandomizerStore';
import { clamp } from '../utilities/numberUtils';

const MIN_SPEED_STEPS_PER_SECOND = 1;
const MAX_SPEED_STEPS_PER_SECOND = 60;
const VISUAL_COMPOSITION_SHORTCUTS: Partial<
  Record<number, VisualCompositionId>
> = {
  1: 'base-only',
  2: 'age',
  3: 'age-trails',
  4: 'trails',
};
const REFRACTORY_LAYER_SHORTCUT = 5;
const ACTION_SHORTCUTS: Record<string, () => void> = {
  b: () => useInstrumentStore.getState().toggleCanvasTool('brush'),
  c: () => useInstrumentStore.getState().clearCanvas(),
  r: () => useRandomizerStore.getState().randomizeInstrument(),
  t: reseedCanvasWithPatternRulePolicy,
};
const RULE_NEIGHBORHOOD_SHORTCUTS: Record<number, StandardRuleNeighborhoodId> = {
  1: 'von-neumann4',
  2: 'moore8',
  3: 'von-neumann12',
  4: 'moore24',
};
const BRUSH_SHAPE_SHORTCUTS: Record<number, BrushShape> = {
  1: 'square',
  2: 'diamond',
  3: 'circle',
  4: 'custom',
  5: 'pattern',
};
const VOLUME_NEIGHBORHOOD_SHORTCUTS: Record<
  number,
  VolumeNeighborhoodId
> = {
  1: 'von-neumann-6',
  2: 'moore-26',
};

export function useInstrumentShortcuts() {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || isTextEntryTarget(event.target)) {
        return;
      }

      if (isRecordingShortcut(event)) {
        event.preventDefault();
        useCanvasExportStore.getState().toggleRecording();
        return;
      }

      if (useInstrumentModeStore.getState().instrumentMode === '3d') {
        handleVolumeShortcut(event);
        return;
      }

      if (event.code === 'Space' && !event.altKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        useInstrumentStore.getState().togglePlaying();
        return;
      }

      if (event.metaKey || event.ctrlKey) {
        return;
      }

      if (event.shiftKey) {
        const state = useInstrumentStore.getState();
        const key = event.key.toLowerCase();

        if (!event.altKey && (key === 'q' || key === 'e')) {
          event.preventDefault();
          setRuleNeighborhoodFromShortcut(
            getAdjacentRuleNeighborhood(
              getRuleNeighborhoodId(state.ruleNeighborhoodMask),
              key === 'q' ? -1 : 1,
            ),
          );
          return;
        }

        const digit = getDigitShortcut(event);

        if (digit !== null && !event.altKey) {
          if (state.activeCanvasTool === 'brush' && state.displayMode === 'flat') {
            const brushShape = BRUSH_SHAPE_SHORTCUTS[digit];

            if (!brushShape) {
              return;
            }

            event.preventDefault();

            if (brushShape === 'custom') {
              state.useCustomBrush();
              return;
            }

            if (brushShape === 'pattern') {
              activateFixedBrushPatternWithRulePolicy();
              return;
            }

            state.setBrushShape(brushShape);
            return;
          }

          const ruleNeighborhood = RULE_NEIGHBORHOOD_SHORTCUTS[digit];

          if (!ruleNeighborhood) {
            return;
          }

          event.preventDefault();
          setRuleNeighborhoodFromShortcut(ruleNeighborhood);
        }
        return;
      }

      if (event.altKey) {
        return;
      }

      const shortcutAction = ACTION_SHORTCUTS[event.key.toLowerCase()];
      const state = useInstrumentStore.getState();

      if (state.displayMode === 'spatial' && !state.seedDesignerPreviewActive) {
        const key = event.key.toLowerCase();
        if (key === 'f' || key === 'v') {
          event.preventDefault();
          if (key === 'f') {
            state.setCameraMode(state.cameraNavigation.mode === 'fly' ? 'orbit' : 'fly');
          } else {
            state.resetSceneCamera();
          }
          return;
        }
      }

      if (shortcutAction) {
        if (state.displayMode !== 'flat' && event.key.toLowerCase() === 'b') {
          return;
        }

        event.preventDefault();
        shortcutAction();
        return;
      }

      const digit = getDigitShortcut(event);
      const composition = digit === null
        ? undefined
        : VISUAL_COMPOSITION_SHORTCUTS[digit];

      if (composition) {
        event.preventDefault();
        const recipe = getVisualCompositionRecipe(composition);

        state.setVisualLayers({
          ...recipe.visualLayers,
          refractory: state.visualLayers.refractory,
        });

        if (recipe.trailOnset !== undefined) {
          state.setTrailOnset(recipe.trailOnset);
        }
      } else if (digit === REFRACTORY_LAYER_SHORTCUT) {
        event.preventDefault();
        state.toggleVisualLayer('refractory');
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        useInstrumentModeStore.getState().instrumentMode !== '2d' ||
        !(event.target instanceof Element) ||
        !event.target.closest('.automata-canvas')
      ) {
        return;
      }

      const direction = event.deltaY < 0 ? 1 : -1;
      const state = useInstrumentStore.getState();

      if (state.displayMode !== 'flat') {
        return;
      }

      if (event.shiftKey) {
        event.preventDefault();
        state.setSpeed(clamp(
          state.speed + direction,
          MIN_SPEED_STEPS_PER_SECOND,
          MAX_SPEED_STEPS_PER_SECOND,
        ));
        return;
      }

      if (state.activeCanvasTool === 'brush') {
        event.preventDefault();

        if (state.brushShape === 'pattern') {
          return;
        }

        state.setBrushSize(clamp(state.brushSize + direction, 1, MAX_BRUSH_SIZE_CELLS));
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);
}

function handleVolumeShortcut(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  const state = useVolumeInstrumentStore.getState();

  if (event.shiftKey) {
    const digit = getDigitShortcut(event);
    const neighborhoodId = digit === null
      ? undefined
      : VOLUME_NEIGHBORHOOD_SHORTCUTS[digit];

    if (neighborhoodId) {
      event.preventDefault();
      state.setNeighborhoodId(neighborhoodId);
    }
    return;
  }

  if (event.code === 'Space') {
    event.preventDefault();
    state.togglePlaying();
    return;
  }

  if (event.code === 'Period') {
    if (!state.isPlaying) {
      event.preventDefault();
      state.stepOnce();
    }
    return;
  }

  if (event.code === 'BracketLeft' || event.code === 'BracketRight') {
    event.preventDefault();
    state.setSpeed(clamp(
      state.speed + (event.code === 'BracketRight' ? 1 : -1),
      MIN_SPEED_STEPS_PER_SECOND,
      MAX_SPEED_STEPS_PER_SECOND,
    ));
    return;
  }

  const digit = getDigitShortcut(event);

  if (digit !== null) {
    const composition = VISUAL_COMPOSITION_SHORTCUTS[digit];

    if (composition) {
      event.preventDefault();
      const recipe = getVisualCompositionRecipe(composition);
      state.setVisualLayers({
        ...recipe.visualLayers,
        refractory: state.visualLayers.refractory,
      });
      if (recipe.trailOnset !== undefined) {
        state.setTrailOnset(recipe.trailOnset);
      }
    } else if (digit === REFRACTORY_LAYER_SHORTCUT) {
      event.preventDefault();
      state.toggleVisualLayer('refractory');
    }
    return;
  }

  const key = event.key.toLowerCase();

  if (key === 'c') {
    event.preventDefault();
    state.clearVolume();
  } else if (key === 't') {
    event.preventDefault();

    if (isVolumeSeedStochastic(
      state.seedPatternId,
      state.seedAgeStampMode,
    )) {
      state.reseedVolume();
    } else {
      state.applySeed();
    }
  } else if (key === 'r') {
    event.preventDefault();
    useVolumeRandomizerStore.getState().randomizeInstrument();
  } else if (key === 'v') {
    event.preventDefault();
    state.resetCamera();
  } else if (key === 'f') {
    event.preventDefault();
    state.toggleCameraMode();
  }
}

/** Shift+R records in both instruments; plain R stays Randomize. */
function isRecordingShortcut(event: KeyboardEvent) {
  return event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
    && event.key.toLowerCase() === 'r';
}

function setRuleNeighborhoodFromShortcut(
  ruleNeighborhood: StandardRuleNeighborhoodId,
) {
  useInstrumentStore.getState().applyRuleNeighborhoodPreset(ruleNeighborhood);
}

function getDigitShortcut(event: KeyboardEvent) {
  if (event.code.startsWith('Digit')) {
    return parseDigit(event.code.slice('Digit'.length));
  }

  if (event.code.startsWith('Numpad')) {
    return parseDigit(event.code.slice('Numpad'.length));
  }

  return null;
}

function parseDigit(value: string) {
  return /^[0-9]$/.test(value) ? Number(value) : null;
}

function isTextEntryTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const textEntryTarget = target.closest('input, textarea, [contenteditable="true"]');

  if (textEntryTarget instanceof HTMLTextAreaElement) {
    return true;
  }

  if (textEntryTarget instanceof HTMLInputElement) {
    return isTextInputType(textEntryTarget.type);
  }

  return textEntryTarget !== null;
}

function isTextInputType(type: string) {
  return [
    '',
    'date',
    'datetime-local',
    'email',
    'month',
    'number',
    'password',
    'search',
    'tel',
    'text',
    'time',
    'url',
    'week',
  ].includes(type);
}
