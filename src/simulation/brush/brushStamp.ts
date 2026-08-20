import { getRefractoryStateCount } from '../rules/ruleStateCount';
import { clampInteger } from '../../utilities/numberUtils';
import type { BrushStampMode, BrushStampPayload } from './brushTypes';

export type BrushStampSettings = {
  ageStep: number;
  decayLoop: boolean;
  decayStep: number;
  mode: BrushStampMode;
  refractoryState: number;
};

export function createBrushStampPayload({
  ageLength,
  decayLength,
  settings,
  stateCount,
}: {
  ageLength: number;
  decayLength: number;
  settings: BrushStampSettings;
  stateCount: number;
}): BrushStampPayload | null {
  const safeAgeLength = Math.max(1, Math.floor(ageLength));
  const safeDecayLength = Math.max(1, Math.floor(decayLength));

  if (settings.mode === 'alive') {
    return {
      mode: settings.mode,
      phase: clampInteger(settings.ageStep, 0, safeAgeLength) / safeAgeLength,
    };
  }

  if (settings.mode === 'decay') {
    return {
      mode: settings.mode,
      phase: clampInteger(settings.decayStep, 0, safeDecayLength) / safeDecayLength,
    };
  }

  const refractoryStateCount = getRefractoryStateCount(stateCount);

  if (refractoryStateCount <= 0) {
    return null;
  }

  const refractoryState = clampInteger(
    settings.refractoryState,
    1,
    refractoryStateCount,
  );
  const elapsedDecaySteps = refractoryStateCount - refractoryState + 1;
  const phase = settings.decayLoop
    ? (elapsedDecaySteps % safeDecayLength) / safeDecayLength
    : Math.min(elapsedDecaySteps / safeDecayLength, 1);

  return {
    mode: settings.mode,
    phase,
    refractoryState,
  };
}
